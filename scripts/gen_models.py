import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.55, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def ensure_uv_and_vcol(obj, base_col=(1.0, 1.0, 1.0)):
    """Add clean cubic UVs and subtle vertical AO vertex colors."""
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
            ao = 0.78 + 0.22 * h
            loop[col_layer] = (base_col[0] * ao, base_col[1] * ao, base_col[2] * ao, 1.0)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def add_mesh_box(name, size, loc, rot=(0, 0, 0), bevel=0.03, mat=None, parent=None):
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


def add_mesh_cyl(name, radius_bottom, radius_top, depth, segs, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=radius_bottom,
        radius2=radius_top,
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


def add_mesh_sphere(name, radius, loc, scale=(1, 1, 1), segs=18, rings=12, mat=None, parent=None):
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


def smooth_all():
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            for p in obj.data.polygons:
                p.use_smooth = True


def ground_root(root_obj):
    """Shift root_obj in Z so lowest vertex of its hierarchy sits at Z = 0."""
    bpy.context.view_layer.update()
    min_z = float("inf")

    def visit(o):
        nonlocal min_z
        if o.type == "MESH":
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                if w.z < min_z:
                    min_z = w.z
        for c in o.children:
            visit(c)

    visit(root_obj)
    if min_z != float("inf"):
        root_obj.location.z -= min_z
        bpy.context.view_layer.update()


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_lights=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_vertex_color="ACTIVE",
    )
    print("Exported:", path)


# =====================================================================
# 1. YOUNG WITCH CHARACTER (witch.glb)
# =====================================================================
def build_witch():
    clear_scene()
    root = bpy.data.objects.new("WitchRoot", None)
    bpy.context.collection.objects.link(root)

    m_dress = make_mat("DressPurple", (0.36, 0.16, 0.62), 0.58)
    m_cape = make_mat("CapeIndigo", (0.24, 0.10, 0.45), 0.62)
    m_gold = make_mat("GoldTrim", (0.95, 0.74, 0.18), 0.25, 0.75)
    m_skin = make_mat("Skin", (0.98, 0.80, 0.68), 0.65)
    m_hair = make_mat("HairChestnut", (0.42, 0.19, 0.11), 0.55)
    m_boot = make_mat("BootDark", (0.16, 0.12, 0.20), 0.45)
    m_eye = make_mat("EyeDark", (0.08, 0.06, 0.12), 0.15)
    m_eye_hi = make_mat("EyeWhite", (0.98, 0.98, 1.0), 0.1)
    m_cheek = make_mat("CheekPink", (0.96, 0.52, 0.56), 0.7)
    m_wand = make_mat("WandWood", (0.45, 0.24, 0.12), 0.5)
    m_star = make_mat("WandStar", (1.0, 0.86, 0.22), 0.2, 0.3, (1.0, 0.82, 0.2), 1.8)

    # Boots
    add_mesh_cyl("BootL", 0.10, 0.08, 0.20, 12, (-0.13, 0.02, 0.10), mat=m_boot, parent=root)
    add_mesh_cyl("BootR", 0.10, 0.08, 0.20, 12, (0.13, 0.02, 0.10), mat=m_boot, parent=root)

    # Dress cone + gold hem
    add_mesh_cyl("Dress", 0.38, 0.16, 0.72, 20, (0, 0, 0.54), mat=m_dress, parent=root)
    add_mesh_cyl("DressHem", 0.39, 0.37, 0.06, 20, (0, 0, 0.20), mat=m_gold, parent=root)
    # Waist sash
    add_mesh_cyl("Belt", 0.23, 0.22, 0.08, 18, (0, 0, 0.76), mat=m_gold, parent=root)
    # Cozy shoulder cape
    add_mesh_cyl("Cape", 0.33, 0.18, 0.34, 18, (0, -0.04, 0.82), (0.14, 0, 0), mat=m_cape, parent=root)

    # Head
    add_mesh_sphere("Head", 0.24, (0, 0, 1.13), (1.0, 0.96, 1.0), mat=m_skin, parent=root)
    # Hair puffs + back bob
    add_mesh_sphere("HairBack", 0.25, (0, -0.06, 1.12), (1.06, 0.95, 1.05), mat=m_hair, parent=root)
    add_mesh_sphere("HairSideL", 0.12, (-0.21, 0.02, 1.08), (0.85, 0.9, 1.2), mat=m_hair, parent=root)
    add_mesh_sphere("HairSideR", 0.12, (0.21, 0.02, 1.08), (0.85, 0.9, 1.2), mat=m_hair, parent=root)
    add_mesh_sphere("Bangs", 0.16, (0, 0.14, 1.22), (1.25, 0.6, 0.55), mat=m_hair, parent=root)

    # Cute expressive face (+Y is forward in Blender, exported as -Z or +Z depending on orientation; we face +Y -> -Z in glTF, let's check!)
    # Note: glTF maps Blender +Y -> -Z, -Y -> +Z. Putting face on -Y makes character face +Z in Three.js!
    # Wait: let's put face on -Y so in Three.js the witch faces +Z natively!
    for obj in list(root.children):
        if obj.name in ("HairBack", "Bangs", "Cape"):
            obj.location.y = -obj.location.y
            obj.rotation_euler.x = -obj.rotation_euler.x

    # Face on -Y
    add_mesh_sphere("EyeL", 0.042, (-0.085, -0.21, 1.14), mat=m_eye, parent=root)
    add_mesh_sphere("EyeR", 0.042, (0.085, -0.21, 1.14), mat=m_eye, parent=root)
    add_mesh_sphere("EyeHiL", 0.016, (-0.073, -0.245, 1.155), mat=m_eye_hi, parent=root)
    add_mesh_sphere("EyeHiR", 0.016, (0.097, -0.245, 1.155), mat=m_eye_hi, parent=root)
    add_mesh_sphere("CheekL", 0.036, (-0.14, -0.195, 1.08), (1.1, 0.5, 0.8), mat=m_cheek, parent=root)
    add_mesh_sphere("CheekR", 0.036, (0.14, -0.195, 1.08), (1.1, 0.5, 0.8), mat=m_cheek, parent=root)

    # Witch Hat (wide brim + curved pointed cone + gold band & buckle)
    hat_pivot = bpy.data.objects.new("HatPivot", None)
    bpy.context.collection.objects.link(hat_pivot)
    hat_pivot.location = Vector((0, 0.01, 1.31))
    hat_pivot.rotation_euler = Euler((0.12, 0, 0))
    hat_pivot.parent = root

    add_mesh_cyl("HatBrim", 0.44, 0.43, 0.045, 24, (0, 0, 0), mat=m_cape, parent=hat_pivot)
    add_mesh_cyl("HatBand", 0.24, 0.22, 0.09, 20, (0, 0, 0.06), mat=m_gold, parent=hat_pivot)
    add_mesh_cyl("HatConeBase", 0.23, 0.11, 0.34, 20, (0, 0.02, 0.25), (0.12, 0, 0), mat=m_dress, parent=hat_pivot)
    add_mesh_cyl("HatConeTip", 0.11, 0.015, 0.28, 16, (0, 0.10, 0.50), (0.48, 0, 0), mat=m_dress, parent=hat_pivot)

    # Left Arm
    add_mesh_cyl("ArmL", 0.065, 0.055, 0.34, 12, (-0.27, -0.02, 0.78), (0.2, 0.45, 0), mat=m_dress, parent=root)
    add_mesh_sphere("HandL", 0.055, (-0.34, -0.06, 0.63), mat=m_skin, parent=root)

    # Right Arm + Magic Wand (articulated pivot at shoulder!)
    wand_arm = bpy.data.objects.new("WandArmPivot", None)
    bpy.context.collection.objects.link(wand_arm)
    wand_arm.location = Vector((0.23, 0.0, 0.88))
    wand_arm.parent = root

    add_mesh_cyl("ArmR", 0.065, 0.055, 0.34, 12, (0.06, -0.10, -0.10), (-0.75, -0.32, 0), mat=m_dress, parent=wand_arm)
    add_mesh_sphere("HandR", 0.058, (0.12, -0.22, -0.18), mat=m_skin, parent=wand_arm)
    add_mesh_cyl("WandStick", 0.018, 0.014, 0.46, 10, (0.13, -0.39, -0.12), (-1.25, 0, 0), mat=m_wand, parent=wand_arm)
    # Glowing star tip (octahedron-ish star)
    add_mesh_sphere("WandStarCore", 0.075, (0.13, -0.58, -0.05), (1.0, 0.45, 1.0), segs=10, rings=6, mat=m_star, parent=wand_arm)
    add_mesh_box("WandStarSpike1", (0.14, 0.04, 0.04), (0.13, -0.58, -0.05), (0, 0.78, 0), 0.008, mat=m_star, parent=wand_arm)
    add_mesh_box("WandStarSpike2", (0.04, 0.04, 0.14), (0.13, -0.58, -0.05), (0, 0.78, 0), 0.008, mat=m_star, parent=wand_arm)

    smooth_all()
    ground_root(root)
    export_glb("witch.glb")


# =====================================================================
# 2. THREE CUTE MONSTER TYPES (monsters.glb)
# =====================================================================
def build_monsters():
    clear_scene()
    m_white = make_mat("EyeW", (0.98, 0.99, 1.0), 0.15)
    m_pupil = make_mat("Pupil", (0.06, 0.06, 0.12), 0.1)
    m_horn = make_mat("HornGold", (0.98, 0.82, 0.32), 0.35)
    m_slime = make_mat("SlimeMint", (0.28, 0.88, 0.64), 0.22, 0.0, (0.18, 0.65, 0.45), 0.25)
    m_fluff = make_mat("FluffLavender", (0.72, 0.48, 0.96), 0.75)
    m_imp = make_mat("ImpCoral", (0.98, 0.46, 0.34), 0.45)
    m_belly = make_mat("BellyCream", (0.99, 0.92, 0.76), 0.6)
    m_smile = make_mat("SmileDark", (0.28, 0.08, 0.16), 0.4)

    # Monster 1: Schleimi (Mint Jelly Blob)
    m1 = bpy.data.objects.new("Monster_Slime", None)
    bpy.context.collection.objects.link(m1)
    add_mesh_sphere("SlimeBody", 0.34, (0, 0, 0.28), (1.05, 1.0, 0.88), mat=m_slime, parent=m1)
    add_mesh_sphere("SlimeTop", 0.14, (0, 0.02, 0.56), (0.9, 0.9, 0.7), mat=m_slime, parent=m1)
    add_mesh_sphere("SlimeEyeL", 0.095, (-0.12, -0.28, 0.34), mat=m_white, parent=m1)
    add_mesh_sphere("SlimeEyeR", 0.095, (0.12, -0.28, 0.34), mat=m_white, parent=m1)
    add_mesh_sphere("SlimePupilL", 0.048, (-0.11, -0.36, 0.35), mat=m_pupil, parent=m1)
    add_mesh_sphere("SlimePupilR", 0.048, (0.11, -0.36, 0.35), mat=m_pupil, parent=m1)
    add_mesh_sphere("SlimeMouth", 0.06, (0, -0.31, 0.22), (1.5, 0.4, 0.6), mat=m_smile, parent=m1)
    ground_root(m1)

    # Monster 2: Flauschi (Lavender Fluffy Puffball with cute horns)
    m2 = bpy.data.objects.new("Monster_Fluff", None)
    bpy.context.collection.objects.link(m2)
    m2.location = Vector((1.5, 0, 0))
    add_mesh_sphere("FluffBody", 0.34, (0, 0, 0.34), (1.05, 0.98, 1.0), mat=m_fluff, parent=m2)
    add_mesh_sphere("FluffBelly", 0.22, (0, -0.18, 0.28), (1.0, 0.65, 0.9), mat=m_belly, parent=m2)
    add_mesh_sphere("FluffFootL", 0.11, (-0.15, -0.05, 0.09), (1.0, 1.3, 0.7), mat=m_fluff, parent=m2)
    add_mesh_sphere("FluffFootR", 0.11, (0.15, -0.05, 0.09), (1.0, 1.3, 0.7), mat=m_fluff, parent=m2)
    add_mesh_cyl("FluffHornL", 0.06, 0.015, 0.20, 10, (-0.18, 0, 0.66), (0, -0.38, 0), mat=m_horn, parent=m2)
    add_mesh_cyl("FluffHornR", 0.06, 0.015, 0.20, 10, (0.18, 0, 0.66), (0, 0.38, 0), mat=m_horn, parent=m2)
    add_mesh_sphere("FluffEyeL", 0.09, (-0.11, -0.30, 0.42), mat=m_white, parent=m2)
    add_mesh_sphere("FluffEyeR", 0.09, (0.11, -0.30, 0.42), mat=m_white, parent=m2)
    add_mesh_sphere("FluffPupilL", 0.045, (-0.10, -0.38, 0.42), mat=m_pupil, parent=m2)
    add_mesh_sphere("FluffPupilR", 0.045, (0.10, -0.38, 0.42), mat=m_pupil, parent=m2)
    ground_root(m2)

    # Monster 3: Funkel-Kobold (Cheeky Coral Star-Imp with big ears)
    m3 = bpy.data.objects.new("Monster_Imp", None)
    bpy.context.collection.objects.link(m3)
    m3.location = Vector((3.0, 0, 0))
    add_mesh_sphere("ImpBody", 0.29, (0, 0, 0.32), (0.96, 0.92, 1.12), mat=m_imp, parent=m3)
    add_mesh_sphere("ImpBelly", 0.19, (0, -0.17, 0.28), (0.95, 0.55, 0.95), mat=m_belly, parent=m3)
    add_mesh_cyl("ImpEarL", 0.08, 0.015, 0.28, 10, (-0.30, 0, 0.46), (0, -1.05, 0), mat=m_imp, parent=m3)
    add_mesh_cyl("ImpEarR", 0.08, 0.015, 0.28, 10, (0.30, 0, 0.46), (0, 1.05, 0), mat=m_imp, parent=m3)
    add_mesh_sphere("ImpEyeC", 0.13, (0, -0.26, 0.42), mat=m_white, parent=m3)
    add_mesh_sphere("ImpPupilC", 0.062, (0, -0.38, 0.42), mat=m_pupil, parent=m3)
    add_mesh_sphere("ImpFootL", 0.10, (-0.13, -0.04, 0.08), (0.9, 1.3, 0.7), mat=m_imp, parent=m3)
    add_mesh_sphere("ImpFootR", 0.10, (0.13, -0.04, 0.08), (0.9, 1.3, 0.7), mat=m_imp, parent=m3)
    ground_root(m3)

    smooth_all()
    export_glb("monsters.glb")


# =====================================================================
# 3. FURNITURE PACK (furniture_pack.glb) — ALL LEVEL 1, 2, 3 + GARDEN ITEMS
# =====================================================================
def build_furniture_pack():
    clear_scene()

    # Shared cozy stylized materials
    m_wood = make_mat("WoodWarm", (0.58, 0.34, 0.18), 0.58)
    m_wood_dark = make_mat("WoodDark", (0.36, 0.20, 0.10), 0.52)
    m_teal = make_mat("FabricTeal", (0.18, 0.56, 0.66), 0.75)
    m_mustard = make_mat("FabricMustard", (0.92, 0.66, 0.20), 0.75)
    m_coral = make_mat("FabricCoral", (0.90, 0.38, 0.36), 0.75)
    m_cream = make_mat("CreamSoft", (0.96, 0.93, 0.85), 0.65)
    m_gold = make_mat("BrassGold", (0.92, 0.72, 0.22), 0.25, 0.78)
    m_mirror = make_mat("MirrorGlass", (0.76, 0.90, 0.98), 0.08, 0.88)
    m_screen = make_mat("TvScreen", (0.20, 0.52, 0.78), 0.15, 0.1, (0.16, 0.44, 0.72), 0.6)
    m_porcelain = make_mat("Porcelain", (0.97, 0.98, 1.0), 0.18)
    m_foam = make_mat("BathFoam", (0.92, 0.98, 1.0), 0.45, 0.0, (0.8, 0.95, 1.0), 0.2)
    m_lamp_glow = make_mat("LampShade", (1.0, 0.90, 0.62), 0.4, 0.0, (1.0, 0.84, 0.45), 1.1)
    m_leaf = make_mat("LeafGreen", (0.22, 0.68, 0.30), 0.65)
    m_flower1 = make_mat("FlowerPink", (0.96, 0.42, 0.64), 0.55)
    m_flower2 = make_mat("FlowerYellow", (0.99, 0.84, 0.22), 0.55)
    m_stone = make_mat("GardenStone", (0.74, 0.75, 0.78), 0.75)
    m_water = make_mat("FountainWater", (0.32, 0.78, 0.96), 0.12, 0.0, (0.2, 0.6, 0.9), 0.35)
    m_phone_red = make_mat("PhoneRed", (0.88, 0.22, 0.24), 0.32)
    m_fridge = make_mat("FridgeMint", (0.74, 0.92, 0.88), 0.28, 0.15)
    m_sky_pic = make_mat("PicSky", (0.45, 0.78, 0.98), 0.5)
    m_dark_metal = make_mat("DarkMetal", (0.20, 0.22, 0.26), 0.35, 0.7)

    idx = 0

    def next_root(name):
        nonlocal idx
        r = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(r)
        r.location = Vector(((idx % 6) * 4.0, (idx // 6) * 4.0, 0))
        idx += 1
        return r

    # 1. SOFA
    r = next_root("Furn_sofa")
    add_mesh_box("SofaBase", (2.2, 0.92, 0.34), (0, 0, 0.26), bevel=0.06, mat=m_teal, parent=r)
    add_mesh_box("SofaBack", (2.2, 0.26, 0.68), (0, 0.35, 0.66), bevel=0.07, mat=m_teal, parent=r)
    add_mesh_box("SofaArmL", (0.26, 0.94, 0.54), (-0.98, 0, 0.46), bevel=0.06, mat=m_teal, parent=r)
    add_mesh_box("SofaArmR", (0.26, 0.94, 0.54), (0.98, 0, 0.46), bevel=0.06, mat=m_teal, parent=r)
    add_mesh_box("SofaCushL", (0.82, 0.76, 0.18), (-0.44, -0.05, 0.49), bevel=0.06, mat=m_cream, parent=r)
    add_mesh_box("SofaCushR", (0.82, 0.76, 0.18), (0.44, -0.05, 0.49), bevel=0.06, mat=m_cream, parent=r)
    add_mesh_box("SofaPillow", (0.38, 0.18, 0.34), (-0.65, 0.16, 0.70), (0.2, 0, -0.3), bevel=0.05, mat=m_mustard, parent=r)
    for lx in (-0.95, 0.95):
        for ly in (-0.34, 0.34):
            add_mesh_cyl("SofaLeg", 0.05, 0.035, 0.14, 8, (lx, ly, 0.07), mat=m_wood_dark, parent=r)
    ground_root(r)

    # 2. CLOCK (Charming Grandfather Clock)
    r = next_root("Furn_clock")
    add_mesh_box("ClockBase", (0.64, 0.46, 0.26), (0, 0, 0.13), bevel=0.03, mat=m_wood_dark, parent=r)
    add_mesh_box("ClockTrunk", (0.48, 0.36, 1.15), (0, 0, 0.83), bevel=0.03, mat=m_wood, parent=r)
    add_mesh_box("ClockHead", (0.62, 0.44, 0.58), (0, 0, 1.66), bevel=0.04, mat=m_wood_dark, parent=r)
    add_mesh_cyl("ClockFace", 0.22, 0.22, 0.05, 20, (0, -0.22, 1.66), (math.pi / 2, 0, 0), mat=m_cream, parent=r)
    add_mesh_box("ClockHandH", (0.035, 0.03, 0.13), (0, -0.25, 1.71), bevel=0.005, mat=m_dark_metal, parent=r)
    add_mesh_box("ClockHandM", (0.14, 0.03, 0.03), (0.06, -0.25, 1.66), bevel=0.005, mat=m_dark_metal, parent=r)
    add_mesh_cyl("ClockPendulum", 0.09, 0.09, 0.04, 16, (0, -0.18, 0.72), (math.pi / 2, 0, 0), mat=m_gold, parent=r)
    ground_root(r)

    # 3. MIRROR (Ornate Standing Mirror)
    r = next_root("Furn_mirror")
    add_mesh_box("MirrorStandL", (0.08, 0.56, 0.08), (-0.42, 0, 0.04), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("MirrorStandR", (0.08, 0.56, 0.08), (0.42, 0, 0.04), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("MirrorPostL", (0.07, 0.07, 1.05), (-0.42, 0, 0.56), bevel=0.015, mat=m_wood_dark, parent=r)
    add_mesh_box("MirrorPostR", (0.07, 0.07, 1.05), (0.42, 0, 0.56), bevel=0.015, mat=m_wood_dark, parent=r)
    add_mesh_box("MirrorFrame", (0.74, 0.10, 1.46), (0, 0, 1.02), (0.08, 0, 0), bevel=0.04, mat=m_gold, parent=r)
    add_mesh_box("MirrorGlass", (0.58, 0.115, 1.30), (0, -0.01, 1.02), (0.08, 0, 0), bevel=0.01, mat=m_mirror, parent=r)
    ground_root(r)

    # 4. MAT / RUG (Cozy Colorful Woven Rug)
    r = next_root("Furn_mat")
    add_mesh_box("RugOuter", (2.1, 1.45, 0.045), (0, 0, 0.022), bevel=0.02, mat=m_coral, parent=r)
    add_mesh_box("RugMid", (1.65, 1.05, 0.052), (0, 0, 0.024), bevel=0.015, mat=m_mustard, parent=r)
    add_mesh_box("RugCenter", (1.10, 0.65, 0.058), (0, 0, 0.026), bevel=0.015, mat=m_cream, parent=r)
    ground_root(r)

    # 5. PHONE (Retro Red Telephone on Side Stand)
    r = next_root("Furn_phone")
    add_mesh_box("PhoneStandTop", (0.64, 0.64, 0.08), (0, 0, 0.68), bevel=0.02, mat=m_wood, parent=r)
    for lx in (-0.24, 0.24):
        for ly in (-0.24, 0.24):
            add_mesh_cyl("PhoneStandLeg", 0.035, 0.045, 0.66, 8, (lx, ly, 0.33), mat=m_wood_dark, parent=r)
    add_mesh_box("PhoneBody", (0.34, 0.30, 0.16), (0, 0, 0.80), bevel=0.04, mat=m_phone_red, parent=r)
    add_mesh_cyl("PhoneDial", 0.09, 0.09, 0.03, 16, (0, -0.14, 0.84), (0.95, 0, 0), mat=m_cream, parent=r)
    add_mesh_cyl("PhoneHandset", 0.055, 0.055, 0.42, 12, (0, 0.02, 0.94), (0, math.pi / 2, 0), mat=m_phone_red, parent=r)
    add_mesh_sphere("PhoneEarL", 0.075, (-0.20, 0.02, 0.92), mat=m_phone_red, parent=r)
    add_mesh_sphere("PhoneEarR", 0.075, (0.20, 0.02, 0.92), mat=m_phone_red, parent=r)
    ground_root(r)

    # 6. ARMCHAIR (Cozy Round Reading Armchair)
    r = next_root("Furn_armchair")
    add_mesh_box("ChairSeat", (0.98, 0.90, 0.34), (0, 0, 0.28), bevel=0.08, mat=m_mustard, parent=r)
    add_mesh_box("ChairBack", (0.98, 0.28, 0.72), (0, 0.34, 0.68), bevel=0.09, mat=m_mustard, parent=r)
    add_mesh_box("ChairArmL", (0.24, 0.90, 0.52), (-0.42, 0, 0.46), bevel=0.07, mat=m_mustard, parent=r)
    add_mesh_box("ChairArmR", (0.24, 0.90, 0.52), (0.42, 0, 0.46), bevel=0.07, mat=m_mustard, parent=r)
    add_mesh_box("ChairCush", (0.64, 0.68, 0.16), (0, -0.04, 0.50), bevel=0.06, mat=m_cream, parent=r)
    for lx in (-0.38, 0.38):
        for ly in (-0.34, 0.34):
            add_mesh_cyl("ChairLeg", 0.045, 0.032, 0.14, 8, (lx, ly, 0.07), mat=m_wood_dark, parent=r)
    ground_root(r)

    # 7. LAMP (Standing Cozy Floor Lamp)
    r = next_root("Furn_lamp")
    add_mesh_cyl("LampBase", 0.28, 0.22, 0.08, 18, (0, 0, 0.04), mat=m_gold, parent=r)
    add_mesh_cyl("LampPole", 0.04, 0.035, 1.38, 12, (0, 0, 0.74), mat=m_gold, parent=r)
    add_mesh_cyl("LampShade", 0.38, 0.22, 0.46, 20, (0, 0, 1.56), mat=m_lamp_glow, parent=r)
    ground_root(r)

    # 8. BATH (Clawfoot Bathtub with Bubbles & Brass Faucet)
    r = next_root("Furn_bath")
    add_mesh_box("BathOuter", (1.85, 0.96, 0.66), (0, 0, 0.42), bevel=0.18, mat=m_porcelain, parent=r)
    add_mesh_box("BathFoam", (1.56, 0.74, 0.14), (0, 0, 0.72), bevel=0.06, mat=m_foam, parent=r)
    add_mesh_sphere("Bubble1", 0.15, (-0.42, 0.08, 0.80), mat=m_foam, parent=r)
    add_mesh_sphere("Bubble2", 0.12, (0.32, -0.10, 0.80), mat=m_foam, parent=r)
    add_mesh_cyl("FaucetPipe", 0.04, 0.04, 0.34, 10, (0.82, 0, 0.84), mat=m_gold, parent=r)
    add_mesh_cyl("FaucetSpout", 0.035, 0.035, 0.22, 10, (0.72, 0, 0.98), (0, math.pi / 2, 0), mat=m_gold, parent=r)
    for lx in (-0.68, 0.68):
        for ly in (-0.32, 0.32):
            add_mesh_sphere("BathFoot", 0.09, (lx, ly, 0.09), mat=m_gold, parent=r)
    ground_root(r)

    # 9. BED (Cozy Wooden Bed with Quilt & Pillows)
    r = next_root("Furn_bed")
    add_mesh_box("BedFrame", (1.65, 2.15, 0.32), (0, 0, 0.26), bevel=0.04, mat=m_wood, parent=r)
    add_mesh_box("BedHeadboard", (1.72, 0.16, 0.96), (0, 1.02, 0.62), bevel=0.05, mat=m_wood_dark, parent=r)
    add_mesh_box("BedMattress", (1.52, 1.98, 0.24), (0, -0.02, 0.50), bevel=0.06, mat=m_cream, parent=r)
    add_mesh_box("BedQuilt", (1.56, 1.40, 0.26), (0, -0.32, 0.52), bevel=0.07, mat=m_coral, parent=r)
    add_mesh_box("BedPillowL", (0.58, 0.38, 0.18), (-0.36, 0.68, 0.68), bevel=0.06, mat=m_cream, parent=r)
    add_mesh_box("BedPillowR", (0.58, 0.38, 0.18), (0.36, 0.68, 0.68), bevel=0.06, mat=m_cream, parent=r)
    for lx in (-0.74, 0.74):
        for ly in (-0.98, 0.98):
            add_mesh_cyl("BedLeg", 0.055, 0.055, 0.14, 8, (lx, ly, 0.07), mat=m_wood_dark, parent=r)
    ground_root(r)

    # 10. PICTURE (Framed Landscape Painting on Easel/Wall Stand)
    r = next_root("Furn_picture")
    add_mesh_box("PicFrame", (1.28, 0.10, 0.94), (0, 0, 1.15), bevel=0.03, mat=m_gold, parent=r)
    add_mesh_box("PicSky", (1.08, 0.11, 0.74), (0, -0.01, 1.15), bevel=0.01, mat=m_sky_pic, parent=r)
    add_mesh_box("PicHill", (1.06, 0.12, 0.28), (0, -0.015, 0.93), bevel=0.01, mat=m_leaf, parent=r)
    add_mesh_sphere("PicSun", 0.12, (0.30, -0.06, 1.32), (1, 0.35, 1), mat=m_flower2, parent=r)
    # Easel legs so it stands cleanly anywhere or against a wall
    add_mesh_box("EaselLegL", (0.07, 0.07, 1.25), (-0.42, 0.08, 0.62), (0.12, 0, 0), bevel=0.01, mat=m_wood, parent=r)
    add_mesh_box("EaselLegR", (0.07, 0.07, 1.25), (0.42, 0.08, 0.62), (0.12, 0, 0), bevel=0.01, mat=m_wood, parent=r)
    add_mesh_box("EaselBack", (0.07, 0.07, 1.18), (0, 0.38, 0.56), (-0.42, 0, 0), bevel=0.01, mat=m_wood_dark, parent=r)
    ground_root(r)

    # 11. TABLE (Warm Wooden Table)
    r = next_root("Furn_table")
    add_mesh_box("TableTop", (1.55, 0.96, 0.10), (0, 0, 0.74), bevel=0.03, mat=m_wood, parent=r)
    for lx in (-0.64, 0.64):
        for ly in (-0.36, 0.36):
            add_mesh_cyl("TableLeg", 0.045, 0.055, 0.72, 10, (lx, ly, 0.36), mat=m_wood_dark, parent=r)
    # Cute fruit bowl centerpiece
    add_mesh_cyl("Bowl", 0.14, 0.22, 0.10, 14, (0, 0, 0.84), mat=m_cream, parent=r)
    add_mesh_sphere("Apple1", 0.07, (-0.06, 0.02, 0.90), mat=m_coral, parent=r)
    add_mesh_sphere("Apple2", 0.07, (0.07, -0.03, 0.90), mat=m_flower2, parent=r)
    ground_root(r)

    # 12. TELEVISION / TV (Stylized TV on Media Console)
    r = next_root("Furn_television")
    add_mesh_box("TvStand", (1.42, 0.54, 0.44), (0, 0, 0.24), bevel=0.03, mat=m_wood, parent=r)
    add_mesh_box("TvBody", (1.16, 0.18, 0.74), (0, 0.02, 0.88), bevel=0.04, mat=m_dark_metal, parent=r)
    add_mesh_box("TvScreen", (1.02, 0.19, 0.60), (0, 0.0, 0.88), bevel=0.01, mat=m_screen, parent=r)
    add_mesh_cyl("TvNeck", 0.08, 0.10, 0.16, 12, (0, 0.02, 0.50), mat=m_dark_metal, parent=r)
    ground_root(r)

    # ---- LEVEL 2 OBJECTS (Kitchen / Hallway) ----
    # 13. CHAIR
    r = next_root("Furn_chair")
    add_mesh_box("ChSeat", (0.56, 0.56, 0.08), (0, 0, 0.46), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_box("ChBack", (0.54, 0.08, 0.56), (0, 0.24, 0.76), bevel=0.02, mat=m_wood, parent=r)
    for lx in (-0.22, 0.22):
        for ly in (-0.22, 0.22):
            add_mesh_cyl("ChLeg", 0.032, 0.036, 0.45, 8, (lx, ly, 0.225), mat=m_wood_dark, parent=r)
    ground_root(r)

    # 14. FRIDGE
    r = next_root("Furn_fridge")
    add_mesh_box("FridgeBody", (0.86, 0.78, 1.76), (0, 0, 0.88), bevel=0.07, mat=m_fridge, parent=r)
    add_mesh_box("FridgeHandle1", (0.06, 0.08, 0.36), (-0.28, -0.41, 1.38), bevel=0.02, mat=m_gold, parent=r)
    add_mesh_box("FridgeHandle2", (0.06, 0.08, 0.44), (-0.28, -0.41, 0.76), bevel=0.02, mat=m_gold, parent=r)
    ground_root(r)

    # 15. BOOKSHELF
    r = next_root("Furn_bookshelf")
    add_mesh_box("ShelfFrame", (1.22, 0.44, 1.65), (0, 0, 0.825), bevel=0.03, mat=m_wood, parent=r)
    for z in (0.44, 0.94, 1.42):
        add_mesh_box("BookRow1", (0.22, 0.32, 0.28), (-0.36, -0.06, z), bevel=0.01, mat=m_coral, parent=r)
        add_mesh_box("BookRow2", (0.20, 0.32, 0.26), (-0.10, -0.06, z - 0.01), bevel=0.01, mat=m_teal, parent=r)
        add_mesh_box("BookRow3", (0.24, 0.32, 0.30), (0.18, -0.06, z + 0.01), bevel=0.01, mat=m_mustard, parent=r)
    ground_root(r)

    # 16. PLANT
    r = next_root("Furn_plant")
    add_mesh_cyl("Pot", 0.22, 0.30, 0.42, 16, (0, 0, 0.21), mat=m_coral, parent=r)
    add_mesh_sphere("Bush1", 0.34, (0, 0, 0.62), (1.0, 1.0, 1.1), mat=m_leaf, parent=r)
    add_mesh_sphere("Bush2", 0.24, (-0.18, 0.10, 0.78), mat=m_leaf, parent=r)
    add_mesh_sphere("Bush3", 0.22, (0.18, -0.08, 0.82), mat=m_leaf, parent=r)
    ground_root(r)

    # 17. WINDOW (Standing framed window prop for apartment wall)
    r = next_root("Furn_window")
    add_mesh_box("WinFrame", (1.42, 0.14, 1.32), (0, 0, 1.35), bevel=0.03, mat=m_cream, parent=r)
    add_mesh_box("WinGlass", (1.22, 0.15, 1.12), (0, 0, 1.35), bevel=0.01, mat=m_sky_pic, parent=r)
    add_mesh_box("WinCrossV", (0.07, 0.17, 1.16), (0, 0, 1.35), bevel=0.01, mat=m_cream, parent=r)
    add_mesh_box("WinCrossH", (1.26, 0.17, 0.07), (0, 0, 1.35), bevel=0.01, mat=m_cream, parent=r)
    add_mesh_box("WinSill", (1.54, 0.28, 0.08), (0, -0.06, 0.68), bevel=0.02, mat=m_wood, parent=r)
    ground_root(r)

    # 18. DOOR
    r = next_root("Furn_door")
    add_mesh_box("DoorFrame", (1.22, 0.18, 2.15), (0, 0, 1.075), bevel=0.03, mat=m_wood_dark, parent=r)
    add_mesh_box("DoorPanel", (1.02, 0.12, 2.02), (0, 0, 1.02), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_sphere("DoorKnob", 0.07, (0.38, -0.10, 1.00), mat=m_gold, parent=r)
    ground_root(r)

    # ---- LEVEL 3 & GARDEN FURNITURE OBJECTS ----
    # 19. TREE
    r = next_root("Furn_tree")
    add_mesh_cyl("TreeTrunk", 0.24, 0.16, 1.25, 12, (0, 0, 0.625), mat=m_wood_dark, parent=r)
    add_mesh_sphere("TreeCanopy1", 0.85, (0, 0, 1.65), (1.05, 1.05, 0.92), mat=m_leaf, parent=r)
    add_mesh_sphere("TreeCanopy2", 0.58, (-0.42, 0.24, 1.48), mat=m_leaf, parent=r)
    add_mesh_sphere("TreeCanopy3", 0.56, (0.44, -0.20, 1.54), mat=m_leaf, parent=r)
    add_mesh_sphere("Blossom1", 0.12, (-0.35, -0.58, 1.55), mat=m_flower1, parent=r)
    add_mesh_sphere("Blossom2", 0.12, (0.38, -0.52, 1.80), mat=m_flower1, parent=r)
    ground_root(r)

    # 20. FLOWER (Blooming Flowerbed)
    r = next_root("Furn_flower")
    add_mesh_box("FlowerBox", (1.30, 0.72, 0.28), (0, 0, 0.14), bevel=0.04, mat=m_wood, parent=r)
    add_mesh_box("FlowerSoil", (1.16, 0.58, 0.08), (0, 0, 0.28), bevel=0.02, mat=m_wood_dark, parent=r)
    for i, fx in enumerate((-0.40, -0.14, 0.14, 0.40)):
        add_mesh_cyl("Stem", 0.025, 0.02, 0.34, 8, (fx, 0, 0.45), mat=m_leaf, parent=r)
        add_mesh_sphere("Bloom", 0.13, (fx, 0, 0.64), (1.0, 1.0, 0.55), mat=(m_flower1 if i % 2 == 0 else m_flower2), parent=r)
    ground_root(r)

    # 21. BENCH (Garden Bench)
    r = next_root("Furn_bench")
    add_mesh_box("BenchSeat", (1.56, 0.52, 0.08), (0, 0, 0.44), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_box("BenchBack", (1.56, 0.08, 0.44), (0, 0.24, 0.76), (0.16, 0, 0), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_box("BenchLegL", (0.10, 0.50, 0.44), (-0.64, 0, 0.22), bevel=0.02, mat=m_dark_metal, parent=r)
    add_mesh_box("BenchLegR", (0.10, 0.50, 0.44), (0.64, 0, 0.22), bevel=0.02, mat=m_dark_metal, parent=r)
    ground_root(r)

    # 22. FOUNTAIN (Garden Stone Fountain)
    r = next_root("Furn_fountain")
    add_mesh_cyl("FountBasin", 0.78, 0.86, 0.36, 20, (0, 0, 0.18), mat=m_stone, parent=r)
    add_mesh_cyl("FountWater1", 0.72, 0.72, 0.08, 20, (0, 0, 0.34), mat=m_water, parent=r)
    add_mesh_cyl("FountPillar", 0.18, 0.14, 0.76, 14, (0, 0, 0.68), mat=m_stone, parent=r)
    add_mesh_cyl("FountTop", 0.44, 0.50, 0.16, 18, (0, 0, 1.08), mat=m_stone, parent=r)
    add_mesh_sphere("FountSplash", 0.22, (0, 0, 1.28), (1.0, 1.0, 1.3), mat=m_water, parent=r)
    ground_root(r)

    # 23. LANTERN (Garden Fairy Lantern Post)
    r = next_root("Furn_lantern")
    add_mesh_cyl("LantBase", 0.22, 0.16, 0.14, 12, (0, 0, 0.07), mat=m_dark_metal, parent=r)
    add_mesh_cyl("LantPost", 0.05, 0.04, 1.48, 10, (0, 0, 0.84), mat=m_dark_metal, parent=r)
    add_mesh_box("LantGlass", (0.28, 0.28, 0.36), (0, 0, 1.72), bevel=0.03, mat=m_lamp_glow, parent=r)
    add_mesh_cyl("LantRoof", 0.26, 0.04, 0.20, 8, (0, 0, 1.98), mat=m_dark_metal, parent=r)
    ground_root(r)

    # 24. FENCE (Cozy White Picket Fence Section)
    r = next_root("Furn_fence")
    for px in (-0.60, -0.30, 0.0, 0.30, 0.60):
        add_mesh_box("Picket", (0.14, 0.06, 0.86), (px, 0, 0.43), bevel=0.02, mat=m_cream, parent=r)
    add_mesh_box("Rail1", (1.42, 0.08, 0.08), (0, 0.04, 0.24), bevel=0.01, mat=m_cream, parent=r)
    add_mesh_box("Rail2", (1.42, 0.08, 0.08), (0, 0.04, 0.66), bevel=0.01, mat=m_cream, parent=r)
    ground_root(r)

    smooth_all()
    export_glb("furniture_pack.glb")


if __name__ == "__main__":
    build_witch()
    build_monsters()
    build_furniture_pack()
    print("ALL GLB MODELS GENERATED SUCCESSFULLY")
