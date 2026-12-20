import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def ensure_uv_and_vcol(obj, base_col=(1.0, 1.0, 1.0)):
    if obj.type != "MESH":
        return
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    col_layer = bm.loops.layers.color.verify()

    zs = [v.co.z for v in bm.verts]
    min_z = min(zs) if zs else 0.0
    max_z = max(zs) if zs else 1.0
    span_z = max(max_z - min_z, 0.01)

    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x * 0.5 + 0.5, co.y * 0.5 + 0.5)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y * 0.5 + 0.5, co.z * 0.5 + 0.5)
            else:
                loop[uv_layer].uv = (co.x * 0.5 + 0.5, co.z * 0.5 + 0.5)
            h = (co.z - min_z) / span_z
            ao = 0.82 + 0.18 * h
            loop[col_layer] = (base_col[0] * ao, base_col[1] * ao, base_col[2] * ao, 1.0)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def add_mesh_box(name, size, loc, rot=(0, 0, 0), bevel=0.025, mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(
            bm,
            geom=bm.edges[:],
            offset=min(bevel, min(size) * 0.35),
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if parent:
        obj.parent = parent
    return obj


def add_mesh_cyl(name, r_bot, r_top, depth, segs, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r_bot,
        radius2=r_top,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if parent:
        obj.parent = parent
    return obj


def add_mesh_sphere(name, radius, loc, scale=(1, 1, 1), segs=16, rings=12, mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if parent:
        obj.parent = parent
    return obj


def make_empty(name, loc=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    return obj


def build_king(mats):
    """Friendly storybook King grounded at Z=0, facing -Y (exports to +Z in Three.js)."""
    root = make_empty("Castle_king")

    # Boots
    for side, sx in (("L", -0.13), ("R", 0.13)):
        add_mesh_cyl(f"King_Boot_{side}", 0.08, 0.07, 0.16, 10, (sx, 0, 0.08), mat=mats["dark_wood"], parent=root)

    # Royal blue & gold robe body
    add_mesh_cyl("King_Robe", 0.34, 0.22, 0.78, 16, (0, 0, 0.50), mat=mats["royal_blue"], parent=root)
    # Gold central tabard stripe & belt
    add_mesh_box("King_Tabard", (0.14, 0.04, 0.68), (0, -0.25, 0.50), bevel=0.01, mat=mats["gold"], parent=root)
    add_mesh_cyl("King_Belt", 0.28, 0.28, 0.09, 16, (0, 0, 0.58), mat=mats["gold"], parent=root)

    # Plush crimson cape draped on back (+Y -> -Z)
    add_mesh_cyl("King_Cape", 0.38, 0.25, 0.72, 12, (0, 0.10, 0.50), mat=mats["crimson"], parent=root)
    # White ermine collar
    add_mesh_cyl("King_Collar", 0.25, 0.26, 0.12, 16, (0, 0, 0.89), mat=mats["white_fur"], parent=root)

    # Arms
    add_mesh_cyl("King_Arm_L", 0.07, 0.06, 0.36, 10, (-0.30, -0.04, 0.72), rot=(0.25, 0.35, 0), mat=mats["royal_blue"], parent=root)
    add_mesh_sphere("King_Hand_L", 0.07, (-0.38, -0.10, 0.56), mat=mats["skin"], parent=root)

    add_mesh_cyl("King_Arm_R", 0.07, 0.06, 0.36, 10, (0.30, -0.08, 0.76), rot=(-0.35, -0.30, 0), mat=mats["royal_blue"], parent=root)
    add_mesh_sphere("King_Hand_R", 0.07, (0.37, -0.18, 0.66), mat=mats["skin"], parent=root)

    # Golden Scepter in right hand
    add_mesh_cyl("King_Scepter_Rod", 0.022, 0.022, 0.72, 8, (0.40, -0.20, 0.72), rot=(0.15, 0, 0), mat=mats["gold"], parent=root)
    add_mesh_sphere("King_Scepter_Orb", 0.075, (0.40, -0.26, 1.09), mat=mats["ruby_glow"], parent=root)

    # Head & cheerful face (facing -Y)
    add_mesh_sphere("King_Head", 0.23, (0, 0, 1.12), mat=mats["skin"], parent=root)
    # Friendly beard & mustache
    add_mesh_sphere("King_Beard", 0.19, (0, -0.10, 0.99), scale=(0.95, 0.78, 0.85), mat=mats["beard"], parent=root)
    add_mesh_sphere("King_Moustache_L", 0.065, (-0.07, -0.21, 1.05), scale=(1.3, 0.6, 0.7), mat=mats["beard"], parent=root)
    add_mesh_sphere("King_Moustache_R", 0.065, (0.07, -0.21, 1.05), scale=(1.3, 0.6, 0.7), mat=mats["beard"], parent=root)
    # Eyes & rosy cheeks
    add_mesh_sphere("King_Eye_L", 0.032, (-0.08, -0.21, 1.15), mat=mats["eye"], parent=root)
    add_mesh_sphere("King_Eye_R", 0.032, (0.08, -0.21, 1.15), mat=mats["eye"], parent=root)
    add_mesh_sphere("King_Cheek_L", 0.036, (-0.13, -0.19, 1.10), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)
    add_mesh_sphere("King_Cheek_R", 0.036, (0.13, -0.19, 1.10), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)

    # Grand Golden Crown with 5 points & ruby gem
    add_mesh_cyl("King_Crown_Band", 0.21, 0.23, 0.13, 16, (0, 0, 1.34), mat=mats["gold"], parent=root)
    add_mesh_sphere("King_Crown_Velvet", 0.17, (0, 0, 1.38), scale=(1, 1, 0.65), mat=mats["crimson"], parent=root)
    for i in range(6):
        ang = (i / 6.0) * math.pi * 2.0
        px = math.cos(ang) * 0.19
        py = math.sin(ang) * 0.19
        add_mesh_cyl(f"King_Crown_Spike_{i}", 0.045, 0.008, 0.14, 6, (px, py, 1.44), mat=mats["gold"], parent=root)
        add_mesh_sphere(f"King_Crown_Tip_{i}", 0.024, (px, py, 1.52), mat=mats["gold"], parent=root)
    add_mesh_sphere("King_Crown_Ruby", 0.045, (0, -0.22, 1.35), mat=mats["ruby_glow"], parent=root)

    return root


def build_queen(mats):
    """Friendly storybook Queen grounded at Z=0, facing -Y (exports to +Z in Three.js)."""
    root = make_empty("Castle_queen")

    # Flowing royal magenta/purple ballgown
    add_mesh_cyl("Queen_Skirt", 0.44, 0.20, 0.72, 18, (0, 0, 0.36), mat=mats["royal_magenta"], parent=root)
    add_mesh_cyl("Queen_Skirt_Trim", 0.45, 0.43, 0.08, 18, (0, 0, 0.04), mat=mats["gold"], parent=root)
    # Bodice & gold sash
    add_mesh_cyl("Queen_Bodice", 0.19, 0.21, 0.32, 14, (0, 0, 0.80), mat=mats["royal_purple"], parent=root)
    add_mesh_cyl("Queen_WaistGold", 0.21, 0.21, 0.07, 16, (0, 0, 0.69), mat=mats["gold"], parent=root)
    # Regal golden collar
    add_mesh_cyl("Queen_Collar", 0.20, 0.23, 0.08, 14, (0, 0.03, 0.94), mat=mats["gold"], parent=root)

    # Arms & puffed sleeves
    add_mesh_sphere("Queen_Sleeve_L", 0.10, (-0.25, 0, 0.86), mat=mats["royal_magenta"], parent=root)
    add_mesh_sphere("Queen_Sleeve_R", 0.10, (0.25, 0, 0.86), mat=mats["royal_magenta"], parent=root)
    add_mesh_cyl("Queen_Arm_L", 0.055, 0.048, 0.32, 10, (-0.29, -0.06, 0.70), rot=(0.25, 0.30, 0), mat=mats["royal_purple"], parent=root)
    add_mesh_sphere("Queen_Hand_L", 0.062, (-0.34, -0.14, 0.56), mat=mats["skin"], parent=root)

    add_mesh_cyl("Queen_Arm_R", 0.055, 0.048, 0.32, 10, (0.29, -0.10, 0.74), rot=(-0.38, -0.25, 0), mat=mats["royal_purple"], parent=root)
    add_mesh_sphere("Queen_Hand_R", 0.062, (0.34, -0.22, 0.68), mat=mats["skin"], parent=root)

    # Sparkly Royal Wand in right hand
    add_mesh_cyl("Queen_Wand", 0.018, 0.015, 0.52, 8, (0.36, -0.24, 0.82), rot=(-0.18, 0, 0), mat=mats["gold"], parent=root)
    add_mesh_sphere("Queen_WandStar", 0.065, (0.36, -0.29, 1.09), mat=mats["sapphire_glow"], parent=root)

    # Head & flowing warm golden-brown hair
    add_mesh_sphere("Queen_Head", 0.21, (0, 0, 1.11), mat=mats["skin"], parent=root)
    add_mesh_sphere("Queen_HairTop", 0.225, (0, 0.03, 1.15), scale=(1.04, 1.02, 0.96), mat=mats["hair_gold"], parent=root)
    add_mesh_cyl("Queen_HairBack", 0.24, 0.19, 0.44, 12, (0, 0.14, 0.92), mat=mats["hair_gold"], parent=root)

    # Eyes & rosy cheeks
    add_mesh_sphere("Queen_Eye_L", 0.030, (-0.075, -0.19, 1.13), mat=mats["eye"], parent=root)
    add_mesh_sphere("Queen_Eye_R", 0.030, (0.075, -0.19, 1.13), mat=mats["eye"], parent=root)
    add_mesh_sphere("Queen_Cheek_L", 0.035, (-0.12, -0.17, 1.08), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)
    add_mesh_sphere("Queen_Cheek_R", 0.035, (0.12, -0.17, 1.08), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)

    # Sparkling Golden Tiara / Crown with Sapphire gem
    add_mesh_cyl("Queen_Crown_Band", 0.17, 0.19, 0.10, 16, (0, 0, 1.33), mat=mats["gold"], parent=root)
    for i in range(5):
        ang = -math.pi * 0.85 + (i / 4.0) * math.pi * 0.70
        px = math.cos(ang) * 0.17
        py = math.sin(ang) * 0.17
        h = 0.16 if i == 2 else 0.11
        add_mesh_cyl(f"Queen_Tiara_Peak_{i}", 0.035, 0.008, h, 6, (px, py, 1.37 + h * 0.45), mat=mats["gold"], parent=root)
    add_mesh_sphere("Queen_Crown_Sapphire", 0.048, (0, -0.19, 1.40), mat=mats["sapphire_glow"], parent=root)

    return root


def build_castle_throne(mats):
    """Grand ornate gold & crimson royal throne grounded at Z=0, facing -Y (+Z in Three.js)."""
    root = make_empty("Castle_throne")
    add_mesh_box("Throne_Base", (0.96, 0.86, 0.22), (0, 0, 0.11), bevel=0.03, mat=mats["gold"], parent=root)
    add_mesh_box("Throne_Seat", (0.82, 0.74, 0.22), (0, -0.02, 0.34), bevel=0.04, mat=mats["crimson"], parent=root)
    add_mesh_box("Throne_BackFrame", (0.94, 0.16, 1.45), (0, 0.34, 0.92), bevel=0.03, mat=mats["gold"], parent=root)
    add_mesh_box("Throne_BackCushion", (0.74, 0.12, 1.15), (0, 0.29, 0.92), bevel=0.04, mat=mats["crimson"], parent=root)
    add_mesh_sphere("Throne_TopOrb", 0.13, (0, 0.34, 1.72), mat=mats["gold"], parent=root)
    add_mesh_sphere("Throne_TopGem", 0.065, (0, 0.24, 1.72), mat=mats["sapphire_glow"], parent=root)
    for side, sx in (("L", -0.44), ("R", 0.44)):
        add_mesh_box(f"Throne_Arm_{side}", (0.14, 0.72, 0.32), (sx, -0.02, 0.48), bevel=0.03, mat=mats["gold"], parent=root)
        add_mesh_sphere(f"Throne_ArmOrb_{side}", 0.08, (sx, -0.36, 0.64), mat=mats["gold"], parent=root)
    return root


def build_castle_crown_prop(mats):
    """Gleaming silver crown resting on a plush royal velvet pillow pedestal (for 'silver crown')."""
    root = make_empty("Castle_crown")
    # Pedestal & velvet cushion
    add_mesh_cyl("CrownProp_Pedestal", 0.44, 0.38, 0.48, 16, (0, 0, 0.24), mat=mats["marble"], parent=root)
    add_mesh_cyl("CrownProp_Trim", 0.46, 0.46, 0.06, 16, (0, 0, 0.03), mat=mats["gold"], parent=root)
    add_mesh_box("CrownProp_Cushion", (0.68, 0.68, 0.18), (0, 0, 0.56), bevel=0.07, mat=mats["royal_purple"], parent=root)
    # Large unmistakable gleaming silver crown
    add_mesh_cyl("CrownProp_Band", 0.34, 0.38, 0.22, 20, (0, 0, 0.76), mat=mats["silver"], parent=root)
    add_mesh_cyl("CrownProp_InnerRing", 0.30, 0.32, 0.24, 20, (0, 0, 0.76), mat=mats["silver"], parent=root)
    for i in range(8):
        ang = (i / 8.0) * math.pi * 2.0
        px = math.cos(ang) * 0.34
        py = math.sin(ang) * 0.34
        add_mesh_cyl(f"CrownProp_Spike_{i}", 0.08, 0.015, 0.26, 6, (px, py, 0.96), mat=mats["silver"], parent=root)
        add_mesh_sphere(f"CrownProp_Pearl_{i}", 0.042, (px, py, 1.11), mat=mats["silver"], parent=root)
    # Sparkling gems around band
    for i in range(4):
        ang = (i / 4.0) * math.pi * 2.0
        gx = math.cos(ang) * 0.38
        gy = math.sin(ang) * 0.38
        add_mesh_sphere(f"CrownProp_Gem_{i}", 0.05, (gx, gy, 0.76), mat=mats["silver"], parent=root)
    return root


def build_decor_chandelier(mats):
    """Grand Crystal Chandelier Archway (Castle Upgrade 1)."""
    root = make_empty("Decor_castle_chandelier")
    # Twin golden marble columns supporting an ornate crystal chandelier overhead
    for side, sx in (("L", -1.45), ("R", 1.45)):
        add_mesh_cyl(f"Chand_Base_{side}", 0.26, 0.22, 0.24, 12, (sx, 0, 0.12), mat=mats["gold"], parent=root)
        add_mesh_cyl(f"Chand_Pillar_{side}", 0.14, 0.12, 2.35, 12, (sx, 0, 1.40), mat=mats["marble"], parent=root)
        add_mesh_cyl(f"Chand_Cap_{side}", 0.18, 0.24, 0.20, 12, (sx, 0, 2.62), mat=mats["gold"], parent=root)
    add_mesh_box("Chand_Beam", (3.1, 0.14, 0.14), (0, 0, 2.72), bevel=0.02, mat=mats["gold"], parent=root)
    # Hanging crystal chandelier in the center
    add_mesh_cyl("Chand_Chain", 0.03, 0.03, 0.35, 8, (0, 0, 2.52), mat=mats["gold"], parent=root)
    add_mesh_cyl("Chand_Ring", 0.56, 0.56, 0.08, 20, (0, 0, 2.30), mat=mats["gold"], parent=root)
    add_mesh_sphere("Chand_Core", 0.22, (0, 0, 2.24), mat=mats["crystal_glow"], parent=root)
    for i in range(8):
        ang = (i / 8.0) * math.pi * 2.0
        cx = math.cos(ang) * 0.52
        cy = math.sin(ang) * 0.52
        add_mesh_cyl(f"Chand_Candle_{i}", 0.03, 0.03, 0.18, 8, (cx, cy, 2.40), mat=mats["white_fur"], parent=root)
        add_mesh_sphere(f"Chand_Flame_{i}", 0.055, (cx, cy, 2.52), mat=mats["gold_glow"], parent=root)
        add_mesh_cyl(f"Chand_Drop_{i}", 0.04, 0.005, 0.22, 6, (cx * 0.85, cy * 0.85, 2.12), mat=mats["crystal_glow"], parent=root)
    return root


def build_decor_royal_fountain(mats):
    """Sparkling Royal Golden & Turquoise Fountain (Castle Upgrade 2)."""
    root = make_empty("Decor_castle_fountain")
    add_mesh_cyl("RFount_BasinOuter", 1.10, 1.18, 0.36, 20, (0, 0, 0.18), mat=mats["marble"], parent=root)
    add_mesh_cyl("RFount_Trim", 1.20, 1.20, 0.08, 20, (0, 0, 0.36), mat=mats["gold"], parent=root)
    add_mesh_cyl("RFount_Water1", 1.02, 1.02, 0.06, 20, (0, 0, 0.32), mat=mats["water_glow"], parent=root)
    add_mesh_cyl("RFount_Stem1", 0.24, 0.18, 0.65, 14, (0, 0, 0.64), mat=mats["gold"], parent=root)
    add_mesh_cyl("RFount_Bowl2", 0.52, 0.64, 0.18, 18, (0, 0, 0.98), mat=mats["marble"], parent=root)
    add_mesh_cyl("RFount_Water2", 0.54, 0.54, 0.05, 18, (0, 0, 1.06), mat=mats["water_glow"], parent=root)
    add_mesh_cyl("RFount_Stem2", 0.12, 0.09, 0.45, 12, (0, 0, 1.28), mat=mats["gold"], parent=root)
    add_mesh_sphere("RFount_TopCrystal", 0.18, (0, 0, 1.62), mat=mats["crystal_glow"], parent=root)
    return root


def build_decor_rainbow_banners(mats):
    """Grand Rainbow Royal Banner Standards (Castle Upgrade 3)."""
    root = make_empty("Decor_castle_banners")
    banner_mats = [mats["crimson"], mats["gold_glow"], mats["emerald"], mats["sapphire_glow"], mats["royal_magenta"]]
    for i, bmat in enumerate(banner_mats):
        bx = (i - 2) * 0.52
        add_mesh_cyl(f"RBan_Base_{i}", 0.14, 0.10, 0.14, 10, (bx, 0, 0.07), mat=mats["gold"], parent=root)
        add_mesh_cyl(f"RBan_Pole_{i}", 0.032, 0.028, 2.25, 8, (bx, 0, 1.20), mat=mats["gold"], parent=root)
        add_mesh_sphere(f"RBan_Finial_{i}", 0.075, (bx, 0, 2.38), mat=mats["gold"], parent=root)
        add_mesh_box(f"RBan_Bar_{i}", (0.42, 0.04, 0.04), (bx, -0.04, 2.18), bevel=0.01, mat=mats["gold"], parent=root)
        add_mesh_box(f"RBan_Cloth_{i}", (0.36, 0.04, 1.35), (bx, -0.05, 1.48), bevel=0.01, mat=bmat, parent=root)
    return root


def build_decor_golden_statues(mats):
    """Gleaming Golden Royal Crown Statue on Marble Pedestal (Castle Upgrade 4)."""
    root = make_empty("Decor_castle_statues")
    add_mesh_box("GStat_Plinth", (0.86, 0.86, 0.20), (0, 0, 0.10), bevel=0.03, mat=mats["marble"], parent=root)
    add_mesh_box("GStat_Pedestal", (0.64, 0.64, 0.74), (0, 0, 0.56), bevel=0.03, mat=mats["marble"], parent=root)
    add_mesh_box("GStat_GoldCap", (0.74, 0.74, 0.10), (0, 0, 0.96), bevel=0.02, mat=mats["gold"], parent=root)
    # Stylized golden winged crest / royal owl-lion guardian sculpture
    add_mesh_cyl("GStat_Body", 0.24, 0.20, 0.54, 14, (0, 0, 1.28), mat=mats["gold"], parent=root)
    add_mesh_sphere("GStat_Head", 0.18, (0, -0.02, 1.66), mat=mats["gold"], parent=root)
    add_mesh_box("GStat_Wing_L", (0.34, 0.08, 0.42), (-0.28, 0.06, 1.42), rot=(0, 0.35, -0.2), bevel=0.02, mat=mats["gold"], parent=root)
    add_mesh_box("GStat_Wing_R", (0.34, 0.08, 0.42), (0.28, 0.06, 1.42), rot=(0, -0.35, 0.2), bevel=0.02, mat=mats["gold"], parent=root)
    add_mesh_sphere("GStat_CrownGem", 0.075, (0, -0.02, 1.88), mat=mats["ruby_glow"], parent=root)
    return root


def build_market_stall_castle(mats):
    """5th Market Stall for Castle Decor with royal purple & gold striped canopy."""
    root = make_empty("Market_stall_castle")
    wood_main = make_mat("CastleStall_WoodMain", (0.60, 0.38, 0.22), roughness=0.68)
    wood_dark = make_mat("CastleStall_WoodDark", (0.35, 0.20, 0.11), roughness=0.72)
    mat_a = make_mat("CastleStall_StripeA", (0.48, 0.16, 0.72), roughness=0.62)
    mat_b = make_mat("CastleStall_StripeB", (0.98, 0.78, 0.22), roughness=0.45, metallic=0.25)
    mat_cloth = make_mat("CastleStall_Cloth", (0.82, 0.16, 0.36), roughness=0.72)

    add_mesh_box("CS_Base", (2.42, 1.24, 0.14), (0, 0, 0.07), bevel=0.02, mat=wood_dark, parent=root)
    add_mesh_box("CS_CounterBody", (2.26, 1.06, 0.72), (0, 0.04, 0.48), bevel=0.02, mat=wood_main, parent=root)
    for px in (-0.72, 0.0, 0.72):
        add_mesh_box(f"CS_Panel_{px:.1f}", (0.60, 0.06, 0.56), (px, -0.50, 0.48), bevel=0.015, mat=wood_dark, parent=root)
    add_mesh_box("CS_CounterTop", (2.52, 1.32, 0.10), (0, -0.04, 0.89), bevel=0.025, mat=wood_dark, parent=root)
    add_mesh_box("CS_ClothTop", (1.15, 1.34, 0.025), (0, -0.05, 0.945), bevel=0.008, mat=mat_cloth, parent=root)
    add_mesh_box("CS_ClothFront", (1.15, 0.03, 0.34), (0, -0.70, 0.78), bevel=0.008, mat=mat_cloth, parent=root)

    for i, (px, py) in enumerate([(-1.12, -0.52), (1.12, -0.52), (-1.12, 0.54), (1.12, 0.54)]):
        h = 2.18 if py < 0 else 2.46
        add_mesh_box(f"CS_Post_{i}", (0.11, 0.11, h), (px, py, h / 2.0), bevel=0.02, mat=wood_dark, parent=root)

    add_mesh_box("CS_BackRail", (2.34, 0.08, 0.10), (0, 0.54, 2.38), bevel=0.015, mat=wood_dark, parent=root)
    add_mesh_box("CS_FrontRail", (2.34, 0.08, 0.10), (0, -0.52, 2.12), bevel=0.015, mat=wood_dark, parent=root)
    add_mesh_box("CS_BackShelf", (2.14, 0.30, 0.06), (0, 0.44, 1.42), bevel=0.015, mat=wood_main, parent=root)

    num_stripes = 7
    total_w = 2.74
    stripe_w = total_w / num_stripes
    for i in range(num_stripes):
        sx = -total_w / 2.0 + (i + 0.5) * stripe_w
        smat = mat_a if i % 2 == 0 else mat_b
        add_mesh_box(f"CS_Stripe_{i}", (stripe_w - 0.005, 1.66, 0.08), (sx, -0.02, 2.38), rot=(0.24, 0, 0), bevel=0.012, mat=smat, parent=root)
        add_mesh_box(f"CS_Valance_{i}", (stripe_w - 0.015, 0.06, 0.22), (sx, -0.82, 2.08), bevel=0.018, mat=smat, parent=root)
        add_mesh_cyl(f"CS_Scallop_{i}", stripe_w * 0.44, stripe_w * 0.44, 0.055, 12, (sx, -0.82, 1.98), rot=(math.pi / 2, 0, 0), mat=smat, parent=root)

    for side, px in (("L", -1.12), ("R", 1.12)):
        add_mesh_sphere(f"CS_Finial_{side}", 0.09, (px, -0.52, 2.25), mat=mats["gold"], parent=root)

    return root


def main():
    clear_scene()
    mats = {
        "gold": make_mat("Royal_Gold", (0.98, 0.78, 0.20), roughness=0.26, metallic=0.72),
        "silver": make_mat("Royal_Silver", (0.86, 0.90, 0.96), roughness=0.22, metallic=0.80),
        "marble": make_mat("Royal_Marble", (0.96, 0.94, 0.90), roughness=0.35),
        "crimson": make_mat("Royal_Crimson", (0.84, 0.14, 0.26), roughness=0.62),
        "royal_blue": make_mat("Royal_Blue", (0.16, 0.36, 0.86), roughness=0.58),
        "royal_purple": make_mat("Royal_Purple", (0.48, 0.16, 0.78), roughness=0.56),
        "royal_magenta": make_mat("Royal_Magenta", (0.88, 0.20, 0.62), roughness=0.55),
        "emerald": make_mat("Royal_Emerald", (0.14, 0.76, 0.44), roughness=0.52),
        "white_fur": make_mat("White_Fur", (0.98, 0.96, 0.94), roughness=0.82),
        "dark_wood": make_mat("Dark_Wood", (0.30, 0.18, 0.10), roughness=0.72),
        "skin": make_mat("Royal_Skin", (0.98, 0.82, 0.68), roughness=0.58),
        "beard": make_mat("Royal_Beard", (0.92, 0.90, 0.88), roughness=0.75),
        "hair_gold": make_mat("Royal_Hair", (0.86, 0.62, 0.22), roughness=0.55),
        "eye": make_mat("Royal_Eye", (0.10, 0.08, 0.14), roughness=0.20),
        "blush": make_mat("Royal_Blush", (0.98, 0.52, 0.58), roughness=0.65),
        "ruby_glow": make_mat("Ruby_Glow", (0.98, 0.16, 0.32), roughness=0.2, emission=(1.0, 0.2, 0.35), emission_strength=1.4),
        "sapphire_glow": make_mat("Sapphire_Glow", (0.20, 0.62, 1.0), roughness=0.2, emission=(0.25, 0.68, 1.0), emission_strength=1.4),
        "crystal_glow": make_mat("Crystal_Glow", (0.78, 0.95, 1.0), roughness=0.12, emission=(0.75, 0.95, 1.0), emission_strength=1.6),
        "gold_glow": make_mat("Gold_Glow", (1.0, 0.88, 0.38), roughness=0.2, emission=(1.0, 0.85, 0.3), emission_strength=1.6),
        "water_glow": make_mat("Water_Glow", (0.22, 0.86, 0.98), roughness=0.15, emission=(0.2, 0.8, 0.98), emission_strength=0.9),
    }

    build_king(mats)
    build_queen(mats)
    build_castle_throne(mats)
    build_castle_crown_prop(mats)
    build_decor_chandelier(mats)
    build_decor_royal_fountain(mats)
    build_decor_rainbow_banners(mats)
    build_decor_golden_statues(mats)
    build_market_stall_castle(mats)

    out_path = os.path.join(OUT_DIR, "castle_pack.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_lights=False,
        export_cameras=False,
        export_vertex_color="ACTIVE",
        export_image_format="WEBP",
        export_image_quality=85,
    )
    print(f"Exported {out_path}")


if __name__ == "__main__":
    main()
