import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.52, metallic=0.0, emission=None, emission_strength=0.0):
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


def add_mesh_box(name, size, loc, rot=(0, 0, 0), bevel=0.022, mat=None, parent=None):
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


def add_mesh_torus(name, major_r, minor_r, maj_seg, min_seg, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    for i in range(maj_seg):
        a = (i / maj_seg) * math.pi * 2.0
        ca, sa = math.cos(a), math.sin(a)
        for j in range(min_seg):
            b = (j / min_seg) * math.pi * 2.0
            r = major_r + minor_r * math.cos(b)
            x = r * ca
            y = r * sa
            z = minor_r * math.sin(b)
            bm.verts.new((x, y, z))
    bm.verts.ensure_lookup_table()
    for i in range(maj_seg):
        ni = (i + 1) % maj_seg
        for j in range(min_seg):
            nj = (j + 1) % min_seg
            v1 = bm.verts[i * min_seg + j]
            v2 = bm.verts[ni * min_seg + j]
            v3 = bm.verts[ni * min_seg + nj]
            v4 = bm.verts[i * min_seg + nj]
            bm.faces.new((v1, v2, v3, v4))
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


def make_empty(name, loc=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    return obj


def add_face(prefix, root, mats, head_z, head_r=0.20, glasses=False, mustache_mat=None):
    """Add friendly eyes, rosy cheeks, optional round glasses & mustache facing -Y (+Z in Three.js)."""
    ey = -head_r * 0.90
    add_mesh_sphere(f"{prefix}_EyeL", head_r * 0.145, (-head_r * 0.36, ey, head_z + head_r * 0.10), mat=mats["eye"], parent=root)
    add_mesh_sphere(f"{prefix}_EyeR", head_r * 0.145, (head_r * 0.36, ey, head_z + head_r * 0.10), mat=mats["eye"], parent=root)
    add_mesh_sphere(f"{prefix}_CheekL", head_r * 0.16, (-head_r * 0.56, ey + 0.02, head_z - head_r * 0.12), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)
    add_mesh_sphere(f"{prefix}_CheekR", head_r * 0.16, (head_r * 0.56, ey + 0.02, head_z - head_r * 0.12), scale=(1.1, 0.5, 0.8), mat=mats["blush"], parent=root)
    # Warm little smile
    add_mesh_box(f"{prefix}_Smile", (head_r * 0.42, 0.025, head_r * 0.11), (0, ey - 0.005, head_z - head_r * 0.34), bevel=0.008, mat=mats["smile"], parent=root)

    if glasses:
        gy = ey - 0.022
        gz = head_z + head_r * 0.10
        add_mesh_torus(f"{prefix}_GlassL", head_r * 0.25, 0.011, 14, 6, (-head_r * 0.36, gy, gz), rot=(math.pi / 2, 0, 0), mat=mats["gold"], parent=root)
        add_mesh_torus(f"{prefix}_GlassR", head_r * 0.25, 0.011, 14, 6, (head_r * 0.36, gy, gz), rot=(math.pi / 2, 0, 0), mat=mats["gold"], parent=root)
        add_mesh_box(f"{prefix}_GlassBridge", (head_r * 0.26, 0.014, 0.014), (0, gy, gz), bevel=0.003, mat=mats["gold"], parent=root)

    if mustache_mat is not None:
        my = ey - 0.015
        mz = head_z - head_r * 0.22
        add_mesh_sphere(f"{prefix}_MustL", head_r * 0.26, (-head_r * 0.28, my, mz), scale=(1.35, 0.65, 0.72), mat=mustache_mat, parent=root)
        add_mesh_sphere(f"{prefix}_MustR", head_r * 0.26, (head_r * 0.28, my, mz), scale=(1.35, 0.65, 0.72), mat=mustache_mat, parent=root)


# --- 10 DISTINCT FAMILY MEMBERS ---

def build_mum(mats):
    root = make_empty("Xmas_mum")
    # Boots
    for s, sx in (("L", -0.11), ("R", 0.11)):
        add_mesh_cyl(f"Mum_Boot_{s}", 0.068, 0.06, 0.16, 10, (sx, 0, 0.08), mat=mats["dark_brown"], parent=root)
    # Cozy crimson holiday dress
    add_mesh_cyl("Mum_Skirt", 0.34, 0.18, 0.56, 16, (0, 0, 0.42), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Mum_Hem", 0.35, 0.34, 0.06, 16, (0, 0, 0.17), mat=mats["cream"], parent=root)
    add_mesh_cyl("Mum_Torso", 0.18, 0.20, 0.32, 14, (0, 0, 0.80), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Mum_Collar", 0.18, 0.21, 0.07, 14, (0, 0, 0.96), mat=mats["cream"], parent=root)
    # Gold heart necklace
    add_mesh_sphere("Mum_Necklace", 0.042, (0, -0.19, 0.90), mat=mats["gold"], parent=root)
    # Arms & cocoa mug
    add_mesh_cyl("Mum_ArmL", 0.055, 0.05, 0.32, 10, (-0.25, -0.05, 0.74), rot=(0.25, 0.32, 0), mat=mats["xmas_red"], parent=root)
    add_mesh_sphere("Mum_HandL", 0.06, (-0.31, -0.12, 0.60), mat=mats["skin"], parent=root)
    add_mesh_cyl("Mum_ArmR", 0.055, 0.05, 0.32, 10, (0.24, -0.12, 0.76), rot=(-0.55, -0.22, 0), mat=mats["xmas_red"], parent=root)
    add_mesh_sphere("Mum_HandR", 0.06, (0.26, -0.24, 0.68), mat=mats["skin"], parent=root)
    add_mesh_cyl("Mum_Mug", 0.055, 0.06, 0.11, 10, (0.26, -0.27, 0.72), mat=mats["cream"], parent=root)
    add_mesh_cyl("Mum_Cocoa", 0.048, 0.048, 0.02, 10, (0.26, -0.27, 0.77), mat=mats["dark_brown"], parent=root)
    # Head & wavy auburn hair
    add_mesh_sphere("Mum_Head", 0.20, (0, 0, 1.13), mat=mats["skin"], parent=root)
    add_mesh_sphere("Mum_HairTop", 0.215, (0, 0.03, 1.16), scale=(1.06, 1.04, 0.98), mat=mats["hair_auburn"], parent=root)
    add_mesh_cyl("Mum_HairBack", 0.22, 0.18, 0.38, 12, (0, 0.13, 0.96), mat=mats["hair_auburn"], parent=root)
    add_face("Mum", root, mats, 1.13, 0.20)
    return root


def build_dad(mats):
    root = make_empty("Xmas_dad")
    # Shoes & trousers
    for s, sx in (("L", -0.13), ("R", 0.13)):
        add_mesh_box(f"Dad_Shoe_{s}", (0.13, 0.22, 0.10), (sx, -0.03, 0.05), bevel=0.02, mat=mats["dark_brown"], parent=root)
        add_mesh_cyl(f"Dad_Leg_{s}", 0.095, 0.088, 0.48, 10, (sx, 0, 0.32), mat=mats["navy"], parent=root)
    # Forest green cozy sweater & red scarf
    add_mesh_cyl("Dad_Torso", 0.26, 0.25, 0.54, 14, (0, 0, 0.78), mat=mats["xmas_green"], parent=root)
    add_mesh_cyl("Dad_Belt", 0.265, 0.265, 0.06, 14, (0, 0, 0.54), mat=mats["dark_brown"], parent=root)
    add_mesh_torus("Dad_Scarf", 0.20, 0.055, 16, 8, (0, 0, 1.03), mat=mats["xmas_red"], parent=root)
    add_mesh_box("Dad_ScarfTail", (0.09, 0.05, 0.26), (0.10, -0.23, 0.90), bevel=0.015, mat=mats["xmas_red"], parent=root)
    # Arms
    add_mesh_cyl("Dad_ArmL", 0.075, 0.068, 0.38, 10, (-0.31, -0.04, 0.80), rot=(0.2, 0.28, 0), mat=mats["xmas_green"], parent=root)
    add_mesh_sphere("Dad_HandL", 0.07, (-0.37, -0.10, 0.62), mat=mats["skin"], parent=root)
    add_mesh_cyl("Dad_ArmR", 0.075, 0.068, 0.38, 10, (0.31, -0.08, 0.82), rot=(-0.35, -0.25, 0), mat=mats["xmas_green"], parent=root)
    add_mesh_sphere("Dad_HandR", 0.07, (0.36, -0.18, 0.70), mat=mats["skin"], parent=root)
    # Head & short dark brown hair + neat mustache
    add_mesh_sphere("Dad_Head", 0.22, (0, 0, 1.24), mat=mats["skin"], parent=root)
    add_mesh_sphere("Dad_Hair", 0.225, (0, 0.03, 1.30), scale=(1.02, 1.02, 0.82), mat=mats["hair_dark"], parent=root)
    add_face("Dad", root, mats, 1.24, 0.22, mustache_mat=mats["hair_dark"])
    return root


def build_baby(mats):
    """Adorable baby sitting inside a cozy wooden rocking cradle so an 8-year-old instantly recognizes 'baby'."""
    root = make_empty("Xmas_baby")
    # Rocking wooden crib/cradle base grounded at Z=0
    for s, sy in (("F", -0.24), ("B", 0.24)):
        add_mesh_box(f"Baby_Rocker_{s}", (0.72, 0.06, 0.08), (0, sy, 0.04), bevel=0.015, mat=mats["warm_wood"], parent=root)
    add_mesh_box("Baby_CribFloor", (0.64, 0.46, 0.07), (0, 0, 0.14), bevel=0.015, mat=mats["warm_wood"], parent=root)
    # Crib side rails & slats
    add_mesh_box("Baby_CribBack", (0.66, 0.05, 0.32), (0, 0.22, 0.30), bevel=0.012, mat=mats["warm_wood"], parent=root)
    add_mesh_box("Baby_CribL", (0.05, 0.48, 0.36), (-0.31, 0, 0.32), bevel=0.012, mat=mats["warm_wood"], parent=root)
    add_mesh_box("Baby_CribR", (0.05, 0.48, 0.36), (0.31, 0, 0.32), bevel=0.012, mat=mats["warm_wood"], parent=root)
    add_mesh_box("Baby_CribFrontRail", (0.66, 0.045, 0.06), (0, -0.22, 0.40), bevel=0.01, mat=mats["warm_wood"], parent=root)
    for bx in (-0.22, -0.11, 0.0, 0.11, 0.22):
        add_mesh_cyl(f"Baby_Slat_{bx:.2f}", 0.016, 0.016, 0.24, 8, (bx, -0.22, 0.28), mat=mats["warm_wood"], parent=root)
    # Soft pastel blanket inside crib
    add_mesh_box("Baby_Blanket", (0.56, 0.38, 0.14), (0, 0.0, 0.24), bevel=0.04, mat=mats["baby_blue"], parent=root)
    # Cute baby body in yellow onesie sitting up
    add_mesh_sphere("Baby_Body", 0.18, (0, 0.02, 0.40), scale=(1.0, 0.9, 1.05), mat=mats["pastel_yellow"], parent=root)
    add_mesh_sphere("Baby_ArmL", 0.065, (-0.18, -0.06, 0.44), scale=(1.2, 0.85, 0.85), mat=mats["pastel_yellow"], parent=root)
    add_mesh_sphere("Baby_ArmR", 0.065, (0.18, -0.06, 0.44), scale=(1.2, 0.85, 0.85), mat=mats["pastel_yellow"], parent=root)
    # Big cute baby head + tiny curl on top + pacifier
    add_mesh_sphere("Baby_Head", 0.19, (0, 0.0, 0.64), mat=mats["skin"], parent=root)
    add_mesh_sphere("Baby_Curl", 0.055, (0, -0.02, 0.84), scale=(1.1, 0.8, 1.1), mat=mats["hair_blonde"], parent=root)
    add_face("Baby", root, mats, 0.64, 0.19)
    # Pink pacifier
    add_mesh_sphere("Baby_Pacifier", 0.048, (0, -0.20, 0.58), scale=(1.1, 0.65, 1.0), mat=mats["pink"], parent=root)
    return root


def build_grandma(mats):
    root = make_empty("Xmas_grandma")
    for s, sx in (("L", -0.10), ("R", 0.10)):
        add_mesh_cyl(f"Gma_Shoe_{s}", 0.065, 0.058, 0.12, 10, (sx, 0, 0.06), mat=mats["dark_brown"], parent=root)
    # Cozy plum skirt & knitted lavender cardigan
    add_mesh_cyl("Gma_Skirt", 0.34, 0.20, 0.52, 16, (0, 0, 0.36), mat=mats["plum"], parent=root)
    add_mesh_cyl("Gma_Cardigan", 0.22, 0.21, 0.34, 14, (0, 0, 0.75), mat=mats["lavender"], parent=root)
    add_mesh_box("Gma_Apron", (0.24, 0.03, 0.34), (0, -0.24, 0.44), bevel=0.01, mat=mats["cream"], parent=root)
    # Arms holding a tray of Christmas cookies!
    add_mesh_cyl("Gma_ArmL", 0.055, 0.05, 0.28, 10, (-0.24, -0.10, 0.72), rot=(-0.45, 0.22, 0), mat=mats["lavender"], parent=root)
    add_mesh_cyl("Gma_ArmR", 0.055, 0.05, 0.28, 10, (0.24, -0.10, 0.72), rot=(-0.45, -0.22, 0), mat=mats["lavender"], parent=root)
    add_mesh_cyl("Gma_CookiePlate", 0.17, 0.15, 0.025, 14, (0, -0.32, 0.64), mat=mats["cream"], parent=root)
    for cx, cy in ((-0.06, -0.30), (0.06, -0.31), (0.0, -0.37)):
        add_mesh_cyl(f"Gma_Cookie_{cx:.2f}", 0.042, 0.042, 0.02, 10, (cx, cy, 0.665), mat=mats["gingerbread"], parent=root)
    # Head, silver-white bun hair, & golden round glasses
    add_mesh_sphere("Gma_Head", 0.195, (0, 0, 1.07), mat=mats["skin"], parent=root)
    add_mesh_sphere("Gma_Hair", 0.21, (0, 0.02, 1.10), scale=(1.04, 1.02, 0.96), mat=mats["hair_silver"], parent=root)
    add_mesh_sphere("Gma_Bun", 0.105, (0, 0.14, 1.24), mat=mats["hair_silver"], parent=root)
    add_face("Gma", root, mats, 1.07, 0.195, glasses=True)
    return root


def build_granddad(mats):
    root = make_empty("Xmas_granddad")
    for s, sx in (("L", -0.12), ("R", 0.12)):
        add_mesh_box(f"Gda_Shoe_{s}", (0.12, 0.20, 0.09), (sx, -0.02, 0.045), bevel=0.02, mat=mats["dark_brown"], parent=root)
        add_mesh_cyl(f"Gda_Leg_{s}", 0.088, 0.082, 0.44, 10, (sx, 0, 0.30), mat=mats["charcoal"], parent=root)
    # Cozy burgundy cardigan vest & festive bow tie
    add_mesh_cyl("Gda_Torso", 0.25, 0.23, 0.48, 14, (0, 0, 0.72), mat=mats["burgundy"], parent=root)
    add_mesh_box("Gda_ShirtV", (0.10, 0.04, 0.22), (0, -0.22, 0.84), bevel=0.008, mat=mats["cream"], parent=root)
    add_mesh_box("Gda_Bowtie", (0.12, 0.04, 0.055), (0, -0.24, 0.93), bevel=0.01, mat=mats["xmas_green"], parent=root)
    # Arms + wooden walking cane in right hand
    add_mesh_cyl("Gda_ArmL", 0.068, 0.06, 0.34, 10, (-0.28, -0.04, 0.74), rot=(0.2, 0.28, 0), mat=mats["burgundy"], parent=root)
    add_mesh_sphere("Gda_HandL", 0.062, (-0.34, -0.10, 0.58), mat=mats["skin"], parent=root)
    add_mesh_cyl("Gda_ArmR", 0.068, 0.06, 0.34, 10, (0.28, -0.08, 0.74), rot=(-0.28, -0.24, 0), mat=mats["burgundy"], parent=root)
    add_mesh_sphere("Gda_HandR", 0.062, (0.34, -0.18, 0.62), mat=mats["skin"], parent=root)
    add_mesh_cyl("Gda_CaneShaft", 0.022, 0.024, 0.66, 8, (0.36, -0.20, 0.33), mat=mats["warm_wood"], parent=root)
    add_mesh_torus("Gda_CaneHook", 0.06, 0.022, 12, 6, (0.36, -0.16, 0.66), rot=(0, math.pi / 2, 0), mat=mats["warm_wood"], parent=root)
    # Head, white hair, bushy white mustache, & golden glasses
    add_mesh_sphere("Gda_Head", 0.21, (0, 0, 1.14), mat=mats["skin"], parent=root)
    add_mesh_sphere("Gda_HairSide", 0.215, (0, 0.05, 1.15), scale=(1.05, 0.98, 0.72), mat=mats["hair_silver"], parent=root)
    add_face("Gda", root, mats, 1.14, 0.21, glasses=True, mustache_mat=mats["hair_silver"])
    return root


def build_brother(mats):
    """Playful boy (shorter than Dad) in festive blue/red sweater holding a toy red ball."""
    root = make_empty("Xmas_brother")
    for s, sx in (("L", -0.10), ("R", 0.10)):
        add_mesh_box(f"Bro_Shoe_{s}", (0.10, 0.17, 0.08), (sx, -0.02, 0.04), bevel=0.018, mat=mats["xmas_red"], parent=root)
        add_mesh_cyl(f"Bro_Leg_{s}", 0.075, 0.07, 0.34, 10, (sx, 0, 0.24), mat=mats["denim"], parent=root)
    add_mesh_cyl("Bro_Torso", 0.20, 0.19, 0.40, 14, (0, 0, 0.58), mat=mats["royal_blue"], parent=root)
    add_mesh_cyl("Bro_Stripe", 0.205, 0.205, 0.08, 14, (0, 0, 0.58), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Bro_ArmL", 0.055, 0.05, 0.28, 10, (-0.23, -0.04, 0.60), rot=(0.25, 0.3, 0), mat=mats["royal_blue"], parent=root)
    add_mesh_sphere("Bro_HandL", 0.055, (-0.28, -0.10, 0.48), mat=mats["skin"], parent=root)
    add_mesh_cyl("Bro_ArmR", 0.055, 0.05, 0.28, 10, (0.23, -0.10, 0.62), rot=(-0.45, -0.25, 0), mat=mats["royal_blue"], parent=root)
    add_mesh_sphere("Bro_HandR", 0.055, (0.26, -0.22, 0.54), mat=mats["skin"], parent=root)
    # Festive toy star ball in right hand
    add_mesh_sphere("Bro_Ball", 0.11, (0.28, -0.26, 0.64), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Bro_BallStripe", 0.112, 0.112, 0.03, 12, (0.28, -0.26, 0.64), mat=mats["gold"], parent=root)
    # Head & spiky sandy-brown hair
    add_mesh_sphere("Bro_Head", 0.195, (0, 0, 0.94), mat=mats["skin"], parent=root)
    add_mesh_sphere("Bro_Hair", 0.202, (0, 0.02, 0.99), scale=(1.03, 1.02, 0.85), mat=mats["hair_brown"], parent=root)
    add_mesh_cyl("Bro_Spike1", 0.06, 0.01, 0.12, 6, (-0.05, -0.08, 1.15), rot=(0.3, -0.2, 0), mat=mats["hair_brown"], parent=root)
    add_mesh_cyl("Bro_Spike2", 0.06, 0.01, 0.13, 6, (0.04, -0.06, 1.16), rot=(0.25, 0.2, 0), mat=mats["hair_brown"], parent=root)
    add_face("Bro", root, mats, 0.94, 0.195)
    return root


def build_sister(mats):
    """Cheerful girl (shorter than Mum) with twin pigtails, red bows, pink party dress, & teddy bear."""
    root = make_empty("Xmas_sister")
    for s, sx in (("L", -0.09), ("R", 0.09)):
        add_mesh_cyl(f"Sis_Shoe_{s}", 0.058, 0.05, 0.10, 10, (sx, 0, 0.05), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Sis_Skirt", 0.30, 0.15, 0.42, 16, (0, 0, 0.30), mat=mats["pink"], parent=root)
    add_mesh_cyl("Sis_Ribbon", 0.17, 0.17, 0.06, 14, (0, 0, 0.50), mat=mats["gold"], parent=root)
    add_mesh_cyl("Sis_Torso", 0.15, 0.16, 0.26, 14, (0, 0, 0.62), mat=mats["pink"], parent=root)
    add_mesh_cyl("Sis_ArmL", 0.048, 0.044, 0.25, 10, (-0.20, -0.04, 0.60), rot=(0.25, 0.3, 0), mat=mats["pink"], parent=root)
    add_mesh_sphere("Sis_HandL", 0.05, (-0.25, -0.10, 0.48), mat=mats["skin"], parent=root)
    add_mesh_cyl("Sis_ArmR", 0.048, 0.044, 0.25, 10, (0.20, -0.10, 0.60), rot=(-0.45, -0.22, 0), mat=mats["pink"], parent=root)
    # Cute little teddy bear held in right arm
    add_mesh_sphere("Sis_TeddyBody", 0.085, (0.22, -0.20, 0.54), mat=mats["gingerbread"], parent=root)
    add_mesh_sphere("Sis_TeddyHead", 0.07, (0.22, -0.20, 0.66), mat=mats["gingerbread"], parent=root)
    add_mesh_sphere("Sis_TeddyEarL", 0.025, (0.17, -0.20, 0.72), mat=mats["gingerbread"], parent=root)
    add_mesh_sphere("Sis_TeddyEarR", 0.025, (0.27, -0.20, 0.72), mat=mats["gingerbread"], parent=root)
    # Head + twin pigtails + red bows
    add_mesh_sphere("Sis_Head", 0.19, (0, 0, 0.91), mat=mats["skin"], parent=root)
    add_mesh_sphere("Sis_HairTop", 0.20, (0, 0.02, 0.95), scale=(1.04, 1.02, 0.95), mat=mats["hair_blonde"], parent=root)
    for s, sx in (("L", -0.23), ("R", 0.23)):
        add_mesh_sphere(f"Sis_Pigtail_{s}", 0.10, (sx, 0.04, 0.90), scale=(0.85, 0.85, 1.35), mat=mats["hair_blonde"], parent=root)
        add_mesh_box(f"Sis_Bow_{s}", (0.09, 0.04, 0.05), (sx * 0.86, 0.02, 1.02), bevel=0.01, mat=mats["xmas_red"], parent=root)
    add_face("Sis", root, mats, 0.91, 0.19)
    return root


def build_cousin(mats):
    """Fun kid cousin in a bright teal holiday hoodie, striped winter beanie with pom-pom, holding a giant candy cane!"""
    root = make_empty("Xmas_cousin")
    for s, sx in (("L", -0.10), ("R", 0.10)):
        add_mesh_box(f"Cous_Shoe_{s}", (0.10, 0.17, 0.08), (sx, -0.02, 0.04), bevel=0.018, mat=mats["charcoal"], parent=root)
        add_mesh_cyl(f"Cous_Leg_{s}", 0.075, 0.07, 0.36, 10, (sx, 0, 0.26), mat=mats["charcoal"], parent=root)
    add_mesh_cyl("Cous_Hoodie", 0.21, 0.20, 0.42, 14, (0, 0, 0.62), mat=mats["teal"], parent=root)
    add_mesh_sphere("Cous_StarEmblem", 0.065, (0, -0.20, 0.66), scale=(1.0, 0.4, 1.0), mat=mats["gold"], parent=root)
    add_mesh_cyl("Cous_ArmL", 0.058, 0.052, 0.30, 10, (-0.24, -0.04, 0.64), rot=(0.22, 0.30, 0), mat=mats["teal"], parent=root)
    add_mesh_sphere("Cous_HandL", 0.056, (-0.29, -0.10, 0.50), mat=mats["skin"], parent=root)
    add_mesh_cyl("Cous_ArmR", 0.058, 0.052, 0.30, 10, (0.24, -0.10, 0.66), rot=(-0.40, -0.24, 0), mat=mats["teal"], parent=root)
    add_mesh_sphere("Cous_HandR", 0.056, (0.28, -0.20, 0.58), mat=mats["skin"], parent=root)
    # Festive red & white candy cane in right hand
    add_mesh_cyl("Cous_CaneStick", 0.026, 0.026, 0.52, 8, (0.31, -0.22, 0.68), mat=mats["xmas_red"], parent=root)
    add_mesh_torus("Cous_CaneHook", 0.065, 0.026, 12, 6, (0.31, -0.17, 0.94), rot=(0, math.pi / 2, 0), mat=mats["cream"], parent=root)
    # Head + festive red-and-gold pom-pom beanie
    add_mesh_sphere("Cous_Head", 0.195, (0, 0, 0.99), mat=mats["skin"], parent=root)
    add_mesh_sphere("Cous_Beanie", 0.21, (0, 0.01, 1.08), scale=(1.02, 1.02, 0.78), mat=mats["xmas_red"], parent=root)
    add_mesh_torus("Cous_BeanieBrim", 0.195, 0.042, 16, 8, (0, 0.0, 1.06), mat=mats["cream"], parent=root)
    add_mesh_sphere("Cous_PomPom", 0.075, (0, 0.02, 1.27), mat=mats["gold"], parent=root)
    add_face("Cous", root, mats, 0.99, 0.195)
    return root


def build_uncle(mats):
    """Jolly uncle with a festive Santa hat, warm mustard vest, red bow-tie, and golden jingle bell!"""
    root = make_empty("Xmas_uncle")
    for s, sx in (("L", -0.13), ("R", 0.13)):
        add_mesh_box(f"Unc_Shoe_{s}", (0.13, 0.21, 0.09), (sx, -0.02, 0.045), bevel=0.02, mat=mats["dark_brown"], parent=root)
        add_mesh_cyl(f"Unc_Leg_{s}", 0.095, 0.088, 0.46, 10, (sx, 0, 0.31), mat=mats["dark_brown"], parent=root)
    # Cheerful broad torso in golden-ochre holiday vest
    add_mesh_cyl("Unc_Torso", 0.29, 0.26, 0.52, 14, (0, 0, 0.76), mat=mats["mustard"], parent=root)
    add_mesh_box("Unc_Bowtie", (0.13, 0.04, 0.06), (0, -0.26, 0.98), bevel=0.012, mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Unc_ArmL", 0.075, 0.068, 0.36, 10, (-0.33, -0.04, 0.78), rot=(0.2, 0.3, 0), mat=mats["cream"], parent=root)
    add_mesh_sphere("Unc_HandL", 0.068, (-0.39, -0.10, 0.62), mat=mats["skin"], parent=root)
    add_mesh_cyl("Unc_ArmR", 0.075, 0.068, 0.36, 10, (0.33, -0.10, 0.80), rot=(-0.42, -0.26, 0), mat=mats["cream"], parent=root)
    add_mesh_sphere("Unc_HandR", 0.068, (0.38, -0.22, 0.70), mat=mats["skin"], parent=root)
    # Golden holiday bell in right hand
    add_mesh_cyl("Unc_Bell", 0.095, 0.04, 0.15, 12, (0.38, -0.25, 0.76), mat=mats["gold"], parent=root)
    # Head + festive red Santa hat
    add_mesh_sphere("Unc_Head", 0.215, (0, 0, 1.21), mat=mats["skin"], parent=root)
    add_mesh_torus("Unc_HatTrim", 0.21, 0.05, 16, 8, (0, 0, 1.32), mat=mats["cream"], parent=root)
    add_mesh_cyl("Unc_HatCone", 0.20, 0.02, 0.36, 14, (0.04, 0.04, 1.50), rot=(0.22, 0.18, 0), mat=mats["xmas_red"], parent=root)
    add_mesh_sphere("Unc_HatPom", 0.065, (0.10, 0.10, 1.67), mat=mats["cream"], parent=root)
    add_face("Unc", root, mats, 1.21, 0.215, mustache_mat=mats["hair_brown"])
    return root


def build_aunt(mats):
    """Stylish friendly aunt in an emerald-green holiday party dress, cream shawl, bobbed hair, & golden earrings!"""
    root = make_empty("Xmas_aunt")
    for s, sx in (("L", -0.10), ("R", 0.10)):
        add_mesh_cyl(f"Aunt_Shoe_{s}", 0.062, 0.052, 0.14, 10, (sx, 0, 0.07), mat=mats["gold"], parent=root)
    # Emerald holiday gown & cream shoulder shawl
    add_mesh_cyl("Aunt_Skirt", 0.36, 0.18, 0.56, 16, (0, 0, 0.42), mat=mats["xmas_green"], parent=root)
    add_mesh_cyl("Aunt_Sash", 0.20, 0.20, 0.07, 14, (0, 0, 0.69), mat=mats["gold"], parent=root)
    add_mesh_cyl("Aunt_Torso", 0.18, 0.20, 0.30, 14, (0, 0, 0.82), mat=mats["xmas_green"], parent=root)
    add_mesh_torus("Aunt_Shawl", 0.22, 0.055, 16, 8, (0, 0.01, 0.94), mat=mats["cream"], parent=root)
    # Arms & festive red handbag
    add_mesh_cyl("Aunt_ArmL", 0.054, 0.048, 0.32, 10, (-0.25, -0.04, 0.74), rot=(0.22, 0.3, 0), mat=mats["xmas_green"], parent=root)
    add_mesh_sphere("Aunt_HandL", 0.058, (-0.31, -0.10, 0.60), mat=mats["skin"], parent=root)
    add_mesh_box("Aunt_Bag", (0.16, 0.08, 0.14), (-0.33, -0.11, 0.48), bevel=0.018, mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Aunt_ArmR", 0.054, 0.048, 0.32, 10, (0.25, -0.08, 0.76), rot=(-0.38, -0.24, 0), mat=mats["xmas_green"], parent=root)
    add_mesh_sphere("Aunt_HandR", 0.058, (0.30, -0.18, 0.68), mat=mats["skin"], parent=root)
    # Head, sleek dark bob hair, & golden earrings
    add_mesh_sphere("Aunt_Head", 0.20, (0, 0, 1.13), mat=mats["skin"], parent=root)
    add_mesh_sphere("Aunt_HairTop", 0.215, (0, 0.02, 1.16), scale=(1.08, 1.04, 0.98), mat=mats["hair_dark"], parent=root)
    add_mesh_cyl("Aunt_HairBobL", 0.08, 0.09, 0.22, 10, (-0.17, 0.02, 1.06), mat=mats["hair_dark"], parent=root)
    add_mesh_cyl("Aunt_HairBobR", 0.08, 0.09, 0.22, 10, (0.17, 0.02, 1.06), mat=mats["hair_dark"], parent=root)
    add_mesh_sphere("Aunt_EarL", 0.032, (-0.21, -0.04, 1.06), mat=mats["gold"], parent=root)
    add_mesh_sphere("Aunt_EarR", 0.032, (0.21, -0.04, 1.06), mat=mats["gold"], parent=root)
    add_face("Aunt", root, mats, 1.13, 0.20)
    return root


# --- FESTIVE CHRISTMAS PROPS ---

def build_christmas_tree(mats):
    """Grand decorated Christmas tree with glowing ornaments, golden garland, & glowing star topper."""
    root = make_empty("Xmas_tree")
    # Decorative red tree skirt & wooden trunk
    add_mesh_cyl("Tree_Skirt", 1.15, 0.85, 0.06, 20, (0, 0, 0.03), mat=mats["xmas_red"], parent=root)
    add_mesh_cyl("Tree_Trunk", 0.24, 0.20, 0.62, 12, (0, 0, 0.34), mat=mats["dark_brown"], parent=root)

    # 4 lush evergreen tiers
    tiers = [
        (1.22, 0.35, 1.05, 1.05),
        (0.98, 0.26, 0.95, 1.72),
        (0.74, 0.18, 0.85, 2.34),
        (0.48, 0.03, 0.78, 2.92),
    ]
    ornament_mats = [mats["glow_red"], mats["glow_gold"], mats["glow_blue"], mats["glow_pink"]]
    for idx, (rb, rt, h, zc) in enumerate(tiers):
        add_mesh_cyl(f"Tree_Tier_{idx}", rb, rt, h, 14, (0, 0, zc), mat=mats["pine"], parent=root)
        # Ring of glowing ornaments around each tier
        count = 8 - idx
        rad = rb * 0.82
        oz = zc - h * 0.25
        for k in range(count):
            ang = (k / count) * math.pi * 2.0 + idx * 0.45
            ox = math.cos(ang) * rad
            oy = math.sin(ang) * rad
            omat = ornament_mats[(k + idx) % len(ornament_mats)]
            add_mesh_sphere(f"Tree_Orn_{idx}_{k}", 0.085, (ox, oy, oz), mat=omat, parent=root)

    # Glowing golden star topper
    add_mesh_sphere("Tree_StarCore", 0.20, (0, 0, 3.44), scale=(1.0, 0.42, 1.0), mat=mats["star_glow"], parent=root)
    add_mesh_cyl("Tree_StarSpikeV", 0.09, 0.01, 0.48, 4, (0, 0, 3.44), mat=mats["star_glow"], parent=root)
    add_mesh_cyl("Tree_StarSpikeH", 0.09, 0.01, 0.48, 4, (0, 0, 3.44), rot=(0, math.pi / 2, 0), mat=mats["star_glow"], parent=root)
    return root


def build_fireplace(mats):
    """Cozy stone fireplace with crackling glowing fire, wooden mantel, garland, and 4 colorful stockings!"""
    root = make_empty("Xmas_fireplace")
    # Hearth slab
    add_mesh_box("FP_Hearth", (2.9, 0.95, 0.16), (0, -0.05, 0.08), bevel=0.02, mat=mats["stone_light"], parent=root)
    # Left/right stone pillars & upper chimney breast
    add_mesh_box("FP_PillarL", (0.62, 0.72, 1.55), (-1.02, 0, 0.92), bevel=0.025, mat=mats["brick"], parent=root)
    add_mesh_box("FP_PillarR", (0.62, 0.72, 1.55), (1.02, 0, 0.92), bevel=0.025, mat=mats["brick"], parent=root)
    add_mesh_box("FP_Back", (1.52, 0.22, 1.55), (0, 0.25, 0.92), bevel=0.015, mat=mats["charcoal"], parent=root)
    add_mesh_box("FP_Header", (2.68, 0.74, 0.44), (0, 0, 1.72), bevel=0.025, mat=mats["brick"], parent=root)
    add_mesh_box("FP_Chimney", (1.85, 0.56, 1.10), (0, 0.06, 2.48), bevel=0.025, mat=mats["brick"], parent=root)
    # Wooden mantelpiece
    add_mesh_box("FP_Mantel", (2.96, 0.86, 0.16), (0, -0.04, 1.98), bevel=0.022, mat=mats["warm_wood"], parent=root)
    # Logs & glowing fire flames
    add_mesh_cyl("FP_Log1", 0.09, 0.09, 0.85, 10, (0, -0.02, 0.26), rot=(0, math.pi / 2, 0.2), mat=mats["dark_brown"], parent=root)
    add_mesh_cyl("FP_Log2", 0.08, 0.08, 0.78, 10, (0, 0.02, 0.34), rot=(0, math.pi / 2, -0.25), mat=mats["dark_brown"], parent=root)
    add_mesh_cyl("FP_Flame1", 0.24, 0.02, 0.62, 10, (0, -0.04, 0.62), mat=mats["fire_orange"], parent=root)
    add_mesh_cyl("FP_Flame2", 0.16, 0.02, 0.48, 10, (-0.18, -0.06, 0.54), rot=(0, 0.18, 0), mat=mats["fire_yellow"], parent=root)
    add_mesh_cyl("FP_Flame3", 0.15, 0.02, 0.46, 10, (0.18, -0.06, 0.54), rot=(0, -0.18, 0), mat=mats["fire_yellow"], parent=root)
    # 4 colorful stockings hanging from mantel
    stocking_mats = [mats["xmas_red"], mats["xmas_green"], mats["royal_blue"], mats["xmas_red"]]
    for i, sx in enumerate((-0.84, -0.28, 0.28, 0.84)):
        sm = stocking_mats[i]
        add_mesh_box(f"FP_StockCuff_{i}", (0.19, 0.07, 0.09), (sx, -0.46, 1.84), bevel=0.015, mat=mats["cream"], parent=root)
        add_mesh_box(f"FP_StockLeg_{i}", (0.16, 0.06, 0.26), (sx, -0.46, 1.67), bevel=0.02, mat=sm, parent=root)
        add_mesh_sphere(f"FP_StockToe_{i}", 0.09, (sx + 0.06, -0.46, 1.54), scale=(1.35, 0.7, 0.9), mat=sm, parent=root)
    # Evergreen garland & candles on mantel
    add_mesh_box("FP_Garland", (2.6, 0.16, 0.14), (0, -0.34, 2.09), bevel=0.04, mat=mats["pine"], parent=root)
    for cx in (-1.05, 1.05):
        add_mesh_cyl(f"FP_Candle_{cx:.1f}", 0.055, 0.055, 0.26, 10, (cx, -0.15, 2.19), mat=mats["cream"], parent=root)
        add_mesh_sphere(f"FP_CandleFlame_{cx:.1f}", 0.042, (cx, -0.15, 2.36), scale=(0.8, 0.8, 1.4), mat=mats["star_glow"], parent=root)
    return root


def build_present(name, box_mat, ribbon_mat, scale=1.0):
    root = make_empty(name)
    s = 0.44 * scale
    add_mesh_box(f"{name}_Box", (s, s, s * 0.92), (0, 0, s * 0.46), bevel=0.022, mat=box_mat, parent=root)
    add_mesh_box(f"{name}_Lid", (s * 1.08, s * 1.08, s * 0.18), (0, 0, s * 0.92), bevel=0.018, mat=box_mat, parent=root)
    # Crossed satin ribbons
    add_mesh_box(f"{name}_RibX", (s * 1.10, s * 0.18, s * 1.04), (0, 0, s * 0.52), bevel=0.008, mat=ribbon_mat, parent=root)
    add_mesh_box(f"{name}_RibY", (s * 0.18, s * 1.10, s * 1.04), (0, 0, s * 0.52), bevel=0.008, mat=ribbon_mat, parent=root)
    # Decorative bow loops on top
    add_mesh_torus(f"{name}_BowL", s * 0.17, s * 0.055, 12, 6, (-s * 0.14, 0, s * 1.09), rot=(math.pi / 2, 0.4, 0), mat=ribbon_mat, parent=root)
    add_mesh_torus(f"{name}_BowR", s * 0.17, s * 0.055, 12, 6, (s * 0.14, 0, s * 1.09), rot=(math.pi / 2, -0.4, 0), mat=ribbon_mat, parent=root)
    return root


def build_wreath(mats):
    root = make_empty("Xmas_wreath")
    add_mesh_torus("Wreath_Ring", 0.42, 0.12, 20, 10, (0, 0, 0.54), rot=(math.pi / 2, 0, 0), mat=mats["pine"], parent=root)
    add_mesh_box("Wreath_Bow", (0.26, 0.08, 0.16), (0, -0.10, 0.16), bevel=0.02, mat=mats["xmas_red"], parent=root)
    for i in range(6):
        ang = (i / 6.0) * math.pi * 2.0
        add_mesh_sphere(
            f"Wreath_Berry_{i}",
            0.045,
            (math.cos(ang) * 0.42, -0.11, 0.54 + math.sin(ang) * 0.42),
            mat=mats["glow_red"] if i % 2 == 0 else mats["glow_gold"],
            parent=root,
        )
    return root


def main():
    clear_scene()
    mats = {
        "skin": make_mat("Skin", (0.95, 0.78, 0.65), roughness=0.58),
        "eye": make_mat("Eye", (0.08, 0.07, 0.10), roughness=0.2),
        "blush": make_mat("Blush", (0.94, 0.55, 0.56), roughness=0.65),
        "smile": make_mat("Smile", (0.68, 0.25, 0.28), roughness=0.5),
        "xmas_red": make_mat("XmasRed", (0.78, 0.12, 0.16), roughness=0.48),
        "xmas_green": make_mat("XmasGreen", (0.10, 0.46, 0.24), roughness=0.52),
        "pine": make_mat("Pine", (0.08, 0.36, 0.18), roughness=0.68),
        "gold": make_mat("Gold", (0.92, 0.72, 0.22), roughness=0.26, metallic=0.68),
        "cream": make_mat("Cream", (0.96, 0.93, 0.86), roughness=0.55),
        "dark_brown": make_mat("DarkBrown", (0.28, 0.17, 0.10), roughness=0.62),
        "warm_wood": make_mat("WarmWood", (0.56, 0.34, 0.18), roughness=0.58),
        "navy": make_mat("Navy", (0.14, 0.22, 0.40), roughness=0.62),
        "denim": make_mat("Denim", (0.20, 0.36, 0.62), roughness=0.65),
        "royal_blue": make_mat("RoyalBlue", (0.15, 0.38, 0.78), roughness=0.48),
        "baby_blue": make_mat("BabyBlue", (0.52, 0.80, 0.96), roughness=0.62),
        "pastel_yellow": make_mat("PastelYellow", (0.98, 0.88, 0.44), roughness=0.58),
        "pink": make_mat("Pink", (0.92, 0.42, 0.64), roughness=0.50),
        "plum": make_mat("Plum", (0.38, 0.16, 0.44), roughness=0.56),
        "lavender": make_mat("Lavender", (0.68, 0.54, 0.84), roughness=0.58),
        "burgundy": make_mat("Burgundy", (0.52, 0.12, 0.20), roughness=0.54),
        "charcoal": make_mat("Charcoal", (0.22, 0.23, 0.28), roughness=0.65),
        "teal": make_mat("Teal", (0.10, 0.58, 0.62), roughness=0.50),
        "mustard": make_mat("Mustard", (0.84, 0.60, 0.16), roughness=0.54),
        "gingerbread": make_mat("Gingerbread", (0.64, 0.38, 0.18), roughness=0.62),
        "hair_auburn": make_mat("HairAuburn", (0.54, 0.22, 0.12), roughness=0.55),
        "hair_dark": make_mat("HairDark", (0.16, 0.12, 0.10), roughness=0.55),
        "hair_brown": make_mat("HairBrown", (0.38, 0.24, 0.14), roughness=0.55),
        "hair_blonde": make_mat("HairBlonde", (0.88, 0.72, 0.34), roughness=0.52),
        "hair_silver": make_mat("HairSilver", (0.88, 0.89, 0.93), roughness=0.48),
        "brick": make_mat("Brick", (0.62, 0.28, 0.22), roughness=0.78),
        "stone_light": make_mat("StoneLight", (0.76, 0.72, 0.66), roughness=0.75),
        "fire_orange": make_mat("FireOrange", (1.0, 0.42, 0.08), roughness=0.3, emission=(1.0, 0.45, 0.10), emission_strength=2.2),
        "fire_yellow": make_mat("FireYellow", (1.0, 0.84, 0.24), roughness=0.3, emission=(1.0, 0.85, 0.28), emission_strength=2.6),
        "star_glow": make_mat("StarGlow", (1.0, 0.88, 0.34), roughness=0.2, emission=(1.0, 0.86, 0.32), emission_strength=2.8),
        "glow_red": make_mat("GlowRed", (0.95, 0.18, 0.22), roughness=0.2, emission=(0.95, 0.20, 0.24), emission_strength=1.4),
        "glow_gold": make_mat("GlowGold", (1.0, 0.80, 0.22), roughness=0.2, emission=(1.0, 0.82, 0.26), emission_strength=1.5),
        "glow_blue": make_mat("GlowBlue", (0.24, 0.66, 1.0), roughness=0.2, emission=(0.24, 0.68, 1.0), emission_strength=1.4),
        "glow_pink": make_mat("GlowPink", (1.0, 0.44, 0.78), roughness=0.2, emission=(1.0, 0.44, 0.78), emission_strength=1.3),
    }

    # Build all 10 family members
    build_mum(mats)
    build_dad(mats)
    build_baby(mats)
    build_grandma(mats)
    build_granddad(mats)
    build_brother(mats)
    build_sister(mats)
    build_cousin(mats)
    build_uncle(mats)
    build_aunt(mats)

    # Build festive Christmas party hero props
    build_christmas_tree(mats)
    build_fireplace(mats)
    build_present("Xmas_present_red", mats["xmas_red"], mats["gold"], 1.0)
    build_present("Xmas_present_blue", mats["royal_blue"], mats["cream"], 0.92)
    build_present("Xmas_present_gold", mats["gold"], mats["xmas_red"], 0.86)
    build_wreath(mats)

    out_path = os.path.join(OUT_DIR, "christmas_pack.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_lights=False,
        export_vertex_color="ACTIVE",
        export_image_format="WEBP",
        export_image_quality=85,
    )
    print(f"Exported {out_path}")


if __name__ == "__main__":
    main()
