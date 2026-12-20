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
            ao = 0.80 + 0.20 * h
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


def build_school_pack():
    clear_scene()

    # Shared storybook school materials
    m_wood = make_mat("SchWood", (0.64, 0.40, 0.22), 0.55)
    m_wood_dark = make_mat("SchWoodDark", (0.38, 0.22, 0.12), 0.52)
    m_wood_light = make_mat("SchWoodLight", (0.82, 0.64, 0.42), 0.58)
    m_metal = make_mat("SchMetal", (0.45, 0.48, 0.55), 0.32, 0.72)
    m_dark_metal = make_mat("SchDarkMetal", (0.18, 0.20, 0.26), 0.35, 0.65)
    m_gold = make_mat("SchGold", (0.98, 0.78, 0.22), 0.22, 0.80, (0.98, 0.78, 0.22), 0.18)
    m_gold_glow = make_mat("SchGoldGlow", (1.0, 0.88, 0.32), 0.2, 0.3, (1.0, 0.84, 0.28), 1.6)
    m_cream = make_mat("SchCream", (0.97, 0.95, 0.89), 0.62)
    m_white = make_mat("SchWhite", (0.98, 0.98, 1.0), 0.42)
    m_slate = make_mat("SchSlate", (0.16, 0.18, 0.24), 0.45)
    m_board = make_mat("SchChalkboard", (0.10, 0.30, 0.20), 0.78)
    m_screen = make_mat("SchScreen", (0.28, 0.70, 0.98), 0.18, 0.1, (0.25, 0.68, 0.98), 0.95)
    m_yellow = make_mat("SchYellow", (0.98, 0.80, 0.16), 0.45)
    m_pink = make_mat("SchPink", (0.96, 0.52, 0.64), 0.58)
    m_blue = make_mat("SchBlue", (0.24, 0.54, 0.92), 0.50)
    m_teal = make_mat("SchTeal", (0.18, 0.66, 0.64), 0.55)
    m_red = make_mat("SchRed", (0.88, 0.26, 0.28), 0.45)
    m_purple = make_mat("SchPurple", (0.56, 0.32, 0.88), 0.55)
    m_mint = make_mat("SchMint", (0.30, 0.84, 0.62), 0.52)
    m_leaf = make_mat("SchLeaf", (0.22, 0.66, 0.32), 0.60)
    m_pot = make_mat("SchPot", (0.82, 0.42, 0.28), 0.58)
    m_skin = make_mat("SchSkin", (0.97, 0.78, 0.64), 0.62)
    m_hair = make_mat("SchHair", (0.30, 0.18, 0.12), 0.55)
    m_lens = make_mat("SchLens", (1.0, 0.96, 0.78), 0.12, 0.0, (1.0, 0.94, 0.68), 2.2)
    m_fairy_pink = make_mat("FairyPink", (1.0, 0.50, 0.82), 0.2, 0.0, (1.0, 0.45, 0.80), 1.8)
    m_fairy_cyan = make_mat("FairyCyan", (0.40, 0.92, 1.0), 0.2, 0.0, (0.35, 0.88, 1.0), 1.8)
    m_fairy_mint = make_mat("FairyMint", (0.42, 1.0, 0.72), 0.2, 0.0, (0.35, 0.95, 0.68), 1.8)

    idx = 0

    def next_root(name):
        nonlocal idx
        r = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(r)
        r.location = Vector(((idx % 6) * 4.5, (idx // 6) * 4.5, 0))
        idx += 1
        return r

    # 1. SCHOOL CLOCK (School_clock) - Big round classroom wall clock on display stand
    r = next_root("School_clock")
    add_mesh_box("ClkStandBase", (0.68, 0.42, 0.10), (0, 0, 0.05), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_cyl("ClkPost", 0.06, 0.05, 0.85, 12, (0, 0.06, 0.50), mat=m_wood, parent=r)
    add_mesh_cyl("ClkRim", 0.48, 0.48, 0.12, 28, (0, 0.02, 1.18), (math.pi / 2, 0, 0), mat=m_blue, parent=r)
    add_mesh_cyl("ClkFace", 0.41, 0.41, 0.14, 28, (0, 0.0, 1.18), (math.pi / 2, 0, 0), mat=m_white, parent=r)
    # 12/3/6/9 ticks
    for a in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
        tx = math.sin(a) * 0.32
        tz = 1.18 + math.cos(a) * 0.32
        add_mesh_box("ClkTick", (0.04, 0.03, 0.08), (tx, -0.08, tz), (0, a, 0), bevel=0.005, mat=m_slate, parent=r)
    add_mesh_box("ClkHandH", (0.04, 0.03, 0.22), (0, -0.09, 1.26), bevel=0.005, mat=m_slate, parent=r)
    add_mesh_box("ClkHandM", (0.26, 0.03, 0.035), (0.11, -0.095, 1.18), bevel=0.005, mat=m_red, parent=r)
    add_mesh_sphere("ClkPin", 0.04, (0, -0.10, 1.18), mat=m_gold, parent=r)
    ground_root(r)

    # 2. COMPUTER (School_computer) - Monitor + Tower on compact computer table
    r = next_root("School_computer")
    add_mesh_box("CmpTable", (1.25, 0.72, 0.08), (0, 0, 0.68), bevel=0.02, mat=m_wood_light, parent=r)
    for lx in (-0.54, 0.54):
        for ly in (-0.28, 0.28):
            add_mesh_cyl("CmpLeg", 0.035, 0.035, 0.66, 10, (lx, ly, 0.33), mat=m_metal, parent=r)
    # Monitor
    add_mesh_box("CmpStand", (0.28, 0.22, 0.04), (-0.12, 0.04, 0.74), bevel=0.01, mat=m_slate, parent=r)
    add_mesh_box("CmpNeck", (0.08, 0.06, 0.20), (-0.12, 0.08, 0.85), bevel=0.01, mat=m_slate, parent=r)
    add_mesh_box("CmpFrame", (0.76, 0.07, 0.52), (-0.12, 0.05, 1.14), bevel=0.02, mat=m_slate, parent=r)
    add_mesh_box("CmpScreen", (0.68, 0.02, 0.44), (-0.12, 0.01, 1.14), bevel=0.005, mat=m_screen, parent=r)
    # Desktop tower beside monitor
    add_mesh_box("CmpTower", (0.24, 0.44, 0.52), (0.44, 0.02, 0.98), bevel=0.02, mat=m_dark_metal, parent=r)
    add_mesh_box("CmpBtn", (0.06, 0.02, 0.06), (0.44, -0.20, 1.12), bevel=0.005, mat=m_fairy_cyan, parent=r)
    ground_root(r)

    # 3. KEYBOARD (School_keyboard) - Chunky stylized keyboard on display stand
    r = next_root("School_keyboard")
    add_mesh_box("KbPedestal", (1.28, 0.68, 0.52), (0, 0, 0.26), bevel=0.03, mat=m_wood, parent=r)
    add_mesh_box("KbMat", (1.16, 0.56, 0.03), (0, 0, 0.535), bevel=0.01, mat=m_teal, parent=r)
    add_mesh_box("KbBody", (1.02, 0.40, 0.08), (0, 0.02, 0.59), (0.18, 0, 0), bevel=0.02, mat=m_slate, parent=r)
    # Keycap rows
    for row in range(3):
        for col in range(8):
            kx = -0.385 + col * 0.11
            ky = 0.12 - row * 0.095
            kz = 0.645 + (1 - row) * 0.016
            kmat = m_yellow if (row == 0 and col == 0) else (m_blue if (row == 2 and col == 7) else m_white)
            add_mesh_box("KbKey", (0.082, 0.072, 0.04), (kx, ky, kz), (0.18, 0, 0), bevel=0.008, mat=kmat, parent=r)
    add_mesh_box("KbSpace", (0.46, 0.072, 0.04), (0, -0.14, 0.605), (0.18, 0, 0), bevel=0.008, mat=m_cream, parent=r)
    ground_root(r)

    # 4. MOUSE (School_mouse) - Computer mouse on a bright mousepad & stand
    r = next_root("School_mouse")
    add_mesh_box("MsStand", (0.86, 0.86, 0.52), (0, 0, 0.26), bevel=0.03, mat=m_wood, parent=r)
    add_mesh_box("MsPad", (0.74, 0.72, 0.03), (0, 0, 0.535), bevel=0.015, mat=m_purple, parent=r)
    add_mesh_sphere("MsBody", 0.22, (0, 0.02, 0.62), (0.82, 1.25, 0.62), mat=m_white, parent=r)
    add_mesh_box("MsBtnL", (0.13, 0.18, 0.06), (-0.08, -0.12, 0.72), (-0.12, 0, 0), bevel=0.02, mat=m_teal, parent=r)
    add_mesh_box("MsBtnR", (0.13, 0.18, 0.06), (0.08, -0.12, 0.72), (-0.12, 0, 0), bevel=0.02, mat=m_teal, parent=r)
    add_mesh_cyl("MsWheel", 0.032, 0.032, 0.06, 12, (0, -0.13, 0.75), (0, math.pi / 2, 0), mat=m_yellow, parent=r)
    add_mesh_cyl("MsCord", 0.018, 0.018, 0.24, 8, (0, -0.34, 0.58), (math.pi / 2, 0, 0), mat=m_slate, parent=r)
    ground_root(r)

    # 5. DESK (School_desk) - Classic school student desk + notebook
    r = next_root("School_desk")
    add_mesh_box("DskTop", (1.36, 0.82, 0.09), (0, 0, 0.78), bevel=0.025, mat=m_wood_light, parent=r)
    add_mesh_box("DskCubby", (1.16, 0.64, 0.18), (0, 0.02, 0.64), bevel=0.02, mat=m_wood, parent=r)
    for lx in (-0.58, 0.58):
        for ly in (-0.32, 0.32):
            add_mesh_cyl("DskLeg", 0.036, 0.032, 0.74, 10, (lx, ly, 0.37), mat=m_metal, parent=r)
    # Notebook on desk
    add_mesh_box("DskBook", (0.38, 0.28, 0.04), (-0.22, -0.05, 0.845), (0, 0, 0.18), bevel=0.008, mat=m_blue, parent=r)
    add_mesh_box("DskPages", (0.34, 0.24, 0.045), (-0.22, -0.05, 0.848), (0, 0, 0.18), bevel=0.005, mat=m_white, parent=r)
    # Chair tucked slightly behind
    add_mesh_box("DskSeat", (0.56, 0.50, 0.07), (0, 0.56, 0.45), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_box("DskBack", (0.54, 0.07, 0.42), (0, 0.78, 0.72), bevel=0.02, mat=m_wood, parent=r)
    for lx in (-0.23, 0.23):
        for ly in (0.36, 0.76):
            add_mesh_cyl("DskChLeg", 0.026, 0.026, 0.44, 8, (lx, ly, 0.22), mat=m_metal, parent=r)
    ground_root(r)

    # 6. TEACHER (School_teacher) - Friendly storybook teacher with glasses, book & pointer
    r = next_root("School_teacher")
    add_mesh_cyl("TchShoeL", 0.09, 0.07, 0.16, 10, (-0.12, -0.02, 0.08), mat=m_wood_dark, parent=r)
    add_mesh_cyl("TchShoeR", 0.09, 0.07, 0.16, 10, (0.12, -0.02, 0.08), mat=m_wood_dark, parent=r)
    add_mesh_cyl("TchLegs", 0.26, 0.22, 0.48, 16, (0, 0, 0.40), mat=m_slate, parent=r)
    add_mesh_cyl("TchCoat", 0.30, 0.22, 0.56, 16, (0, 0, 0.88), mat=m_teal, parent=r)
    add_mesh_box("TchCollar", (0.24, 0.18, 0.12), (0, -0.10, 1.12), bevel=0.02, mat=m_white, parent=r)
    add_mesh_sphere("TchHead", 0.23, (0, 0, 1.38), mat=m_skin, parent=r)
    add_mesh_sphere("TchHair", 0.24, (0, 0.05, 1.41), (1.06, 0.96, 1.02), mat=m_hair, parent=r)
    add_mesh_sphere("TchBun", 0.12, (0, 0.22, 1.54), mat=m_hair, parent=r)
    # Glasses
    add_mesh_cyl("TchGlassL", 0.075, 0.075, 0.03, 14, (-0.09, -0.22, 1.40), (math.pi / 2, 0, 0), mat=m_gold, parent=r)
    add_mesh_cyl("TchGlassR", 0.075, 0.075, 0.03, 14, (0.09, -0.22, 1.40), (math.pi / 2, 0, 0), mat=m_gold, parent=r)
    add_mesh_sphere("TchEyeL", 0.036, (-0.09, -0.23, 1.40), mat=m_slate, parent=r)
    add_mesh_sphere("TchEyeR", 0.036, (0.09, -0.23, 1.40), mat=m_slate, parent=r)
    # Arms + Book + Pointer stick
    add_mesh_cyl("TchArmL", 0.065, 0.055, 0.38, 10, (-0.28, -0.06, 0.94), (0.4, 0.35, 0), mat=m_teal, parent=r)
    add_mesh_box("TchBook", (0.28, 0.22, 0.07), (-0.32, -0.22, 0.84), (0.3, 0, 0.2), bevel=0.015, mat=m_red, parent=r)
    add_mesh_cyl("TchArmR", 0.065, 0.055, 0.38, 10, (0.28, -0.10, 0.98), (-0.7, -0.3, 0), mat=m_teal, parent=r)
    add_mesh_cyl("TchPointer", 0.016, 0.010, 0.68, 8, (0.36, -0.34, 1.15), (-1.1, 0, -0.2), mat=m_wood_light, parent=r)
    ground_root(r)

    # 7. RULER / RUBBER (School_ruler) - Yellow wooden ruler + rubber eraser paired together
    r = next_root("School_ruler")
    add_mesh_box("RulBase", (1.24, 0.64, 0.42), (0, 0, 0.21), bevel=0.03, mat=m_wood, parent=r)
    # Big yellow ruler angled upright on display
    add_mesh_box("RulBody", (1.08, 0.06, 0.26), (0, 0.04, 0.66), (-0.22, 0, 0.06), bevel=0.012, mat=m_yellow, parent=r)
    for i in range(9):
        rx = -0.44 + i * 0.11
        h = 0.11 if i % 2 == 0 else 0.07
        add_mesh_box("RulMark", (0.018, 0.07, h), (rx, 0.02, 0.74 - h * 0.5), (-0.22, 0, 0.06), bevel=0.002, mat=m_slate, parent=r)
    # Pink & blue rubber beside it
    add_mesh_box("RubPink", (0.26, 0.16, 0.12), (0.32, -0.16, 0.49), (0, 0, -0.25), bevel=0.02, mat=m_pink, parent=r)
    add_mesh_box("RubBlue", (0.14, 0.16, 0.12), (0.48, -0.20, 0.49), (0, 0, -0.25), bevel=0.02, mat=m_blue, parent=r)
    ground_root(r)

    # 8. ERASER (School_eraser) - Giant classic pink/blue school eraser + chalkboard sponge
    r = next_root("School_eraser")
    add_mesh_box("EraPedestal", (0.96, 0.66, 0.44), (0, 0, 0.22), bevel=0.03, mat=m_wood_light, parent=r)
    add_mesh_box("EraPink", (0.50, 0.28, 0.18), (-0.12, -0.02, 0.56), (0.14, 0.12, 0.15), bevel=0.035, mat=m_pink, parent=r)
    add_mesh_box("EraBlue", (0.24, 0.28, 0.18), (0.22, 0.03, 0.52), (0.14, 0.12, 0.15), bevel=0.035, mat=m_blue, parent=r)
    add_mesh_box("EraSleeve", (0.22, 0.295, 0.195), (0.02, 0.0, 0.545), (0.14, 0.12, 0.15), bevel=0.01, mat=m_white, parent=r)
    ground_root(r)

    # 9. PENCIL (School_pencil) - Giant hexagonal yellow pencil standing proudly in a cup
    r = next_root("School_pencil")
    add_mesh_cyl("PenCup", 0.24, 0.28, 0.46, 16, (0, 0, 0.23), mat=m_teal, parent=r)
    # Tilted giant pencil
    add_mesh_cyl("PenShaft", 0.095, 0.095, 0.88, 6, (0.04, 0, 0.78), (0.12, 0.16, 0), mat=m_yellow, parent=r)
    add_mesh_cyl("PenFerrule", 0.098, 0.098, 0.12, 14, (0.11, -0.05, 1.24), (0.12, 0.16, 0), mat=m_metal, parent=r)
    add_mesh_cyl("PenEraser", 0.092, 0.088, 0.14, 14, (0.13, -0.065, 1.36), (0.12, 0.16, 0), mat=m_pink, parent=r)
    # Sharpened tip on a second resting pencil in front
    add_mesh_cyl("PenWoodCone", 0.085, 0.025, 0.22, 12, (-0.28, -0.22, 0.12), (0, math.pi / 2, 0.35), mat=m_wood_light, parent=r)
    add_mesh_cyl("PenLead", 0.025, 0.004, 0.08, 10, (-0.42, -0.27, 0.12), (0, math.pi / 2, 0.35), mat=m_slate, parent=r)
    add_mesh_cyl("PenShaft2", 0.085, 0.085, 0.52, 6, (0.04, -0.10, 0.12), (0, math.pi / 2, 0.35), mat=m_yellow, parent=r)
    ground_root(r)

    # 10. BOARD (School_board) - Big green classroom chalkboard on wooden frame
    r = next_root("School_board")
    add_mesh_box("BrdLegL", (0.10, 0.58, 0.10), (-1.15, 0, 0.05), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("BrdLegR", (0.10, 0.58, 0.10), (1.15, 0, 0.05), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("BrdPostL", (0.10, 0.10, 1.95), (-1.15, 0, 1.02), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("BrdPostR", (0.10, 0.10, 1.95), (1.15, 0, 1.02), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("BrdFrame", (2.34, 0.12, 1.32), (0, 0, 1.36), bevel=0.03, mat=m_wood, parent=r)
    add_mesh_box("BrdSlate", (2.12, 0.06, 1.12), (0, -0.05, 1.36), bevel=0.01, mat=m_board, parent=r)
    add_mesh_box("BrdTray", (2.16, 0.18, 0.07), (0, -0.12, 0.72), bevel=0.015, mat=m_wood_light, parent=r)
    # Chalk sticks & felt duster on tray
    add_mesh_cyl("BrdChalk1", 0.018, 0.018, 0.14, 8, (-0.55, -0.15, 0.77), (0, math.pi / 2, 0.1), mat=m_white, parent=r)
    add_mesh_cyl("BrdChalk2", 0.018, 0.018, 0.12, 8, (-0.34, -0.15, 0.77), (0, math.pi / 2, -0.2), mat=m_yellow, parent=r)
    add_mesh_box("BrdDuster", (0.22, 0.09, 0.08), (0.55, -0.15, 0.79), bevel=0.015, mat=m_wood_dark, parent=r)
    # Simple chalk star/ABC marks on board
    add_mesh_box("BrdMark1", (0.36, 0.02, 0.04), (-0.55, -0.085, 1.56), bevel=0.005, mat=m_white, parent=r)
    add_mesh_box("BrdMark2", (0.52, 0.02, 0.04), (-0.47, -0.085, 1.40), bevel=0.005, mat=m_cream, parent=r)
    add_mesh_sphere("BrdStar", 0.10, (0.56, -0.085, 1.48), (1.0, 0.25, 1.0), mat=m_yellow, parent=r)
    ground_root(r)

    # 11. BOOKCASE (School_bookcase) - Tall classroom bookcase with colorful books & globe
    r = next_root("School_bookcase")
    add_mesh_box("BcBack", (1.42, 0.08, 1.98), (0, 0.20, 0.99), bevel=0.02, mat=m_wood_dark, parent=r)
    add_mesh_box("BcSideL", (0.10, 0.48, 1.98), (-0.66, 0, 0.99), bevel=0.02, mat=m_wood, parent=r)
    add_mesh_box("BcSideR", (0.10, 0.48, 1.98), (0.66, 0, 0.99), bevel=0.02, mat=m_wood, parent=r)
    for sz in (0.08, 0.68, 1.28, 1.94):
        add_mesh_box("BcShelf", (1.36, 0.46, 0.08), (0, 0, sz), bevel=0.015, mat=m_wood, parent=r)
    book_mats = [m_red, m_blue, m_yellow, m_mint, m_purple, m_pink, m_teal]
    for s_idx, sz in enumerate((0.28, 0.88, 1.48)):
        for b in range(7):
            bx = -0.48 + b * 0.155
            bh = 0.28 + ((b + s_idx) % 3) * 0.06
            add_mesh_box("BcBook", (0.11, 0.30, bh), (bx, -0.02, sz + bh * 0.5 - 0.14), bevel=0.01, mat=book_mats[(b + s_idx * 2) % len(book_mats)], parent=r)
    # Little school globe on top
    add_mesh_cyl("BcGlobeBase", 0.12, 0.06, 0.10, 12, (0.32, 0, 2.03), mat=m_gold, parent=r)
    add_mesh_sphere("BcGlobe", 0.19, (0.32, 0, 2.24), mat=m_blue, parent=r)
    ground_root(r)

    # 12. CLASSROOM (School_classroom) - Charming miniature classroom diorama model
    r = next_root("School_classroom")
    add_mesh_box("ClrFloor", (1.44, 1.18, 0.10), (0, 0, 0.05), bevel=0.02, mat=m_wood_light, parent=r)
    add_mesh_box("ClrBackWall", (1.44, 0.09, 0.88), (0, 0.55, 0.52), bevel=0.02, mat=m_cream, parent=r)
    add_mesh_box("ClrSideWall", (0.09, 1.18, 0.88), (-0.68, 0, 0.52), bevel=0.02, mat=m_cream, parent=r)
    add_mesh_box("ClrMiniBoard", (0.78, 0.04, 0.40), (0.08, 0.49, 0.62), bevel=0.01, mat=m_board, parent=r)
    add_mesh_box("ClrMiniWin", (0.05, 0.48, 0.38), (-0.62, 0.02, 0.62), bevel=0.01, mat=m_screen, parent=r)
    # 4 mini student desks + 1 teacher desk
    add_mesh_box("ClrTchDesk", (0.42, 0.22, 0.22), (0.12, 0.26, 0.21), bevel=0.015, mat=m_wood_dark, parent=r)
    for dx in (-0.28, 0.28):
        for dy in (-0.08, -0.38):
            add_mesh_box("ClrDesk", (0.34, 0.20, 0.18), (dx, dy, 0.19), bevel=0.015, mat=m_wood, parent=r)
            add_mesh_box("ClrSeat", (0.20, 0.12, 0.14), (dx, dy - 0.13, 0.16), bevel=0.01, mat=m_teal, parent=r)
    ground_root(r)

    # =====================================================================
    # SCHOOL DECORATIONS FOR THE SHOP (6 items)
    # =====================================================================

    # 13. Star Garland (Decor_star_garland)
    r = next_root("Decor_star_garland")
    add_mesh_cyl("SgPostL", 0.06, 0.05, 2.0, 10, (-1.1, 0, 1.0), mat=m_wood, parent=r)
    add_mesh_cyl("SgPostR", 0.06, 0.05, 2.0, 10, (1.1, 0, 1.0), mat=m_wood, parent=r)
    add_mesh_cyl("SgBaseL", 0.18, 0.14, 0.08, 12, (-1.1, 0, 0.04), mat=m_wood_dark, parent=r)
    add_mesh_cyl("SgBaseR", 0.18, 0.14, 0.08, 12, (1.1, 0, 0.04), mat=m_wood_dark, parent=r)
    for i in range(7):
        t = i / 6.0
        sx = -0.96 + t * 1.92
        sz = 1.88 - math.sin(t * math.pi) * 0.34
        add_mesh_sphere("SgStar", 0.11, (sx, 0, sz), (1.0, 0.45, 1.0), segs=10, rings=6, mat=m_gold_glow, parent=r)
    ground_root(r)

    # 14. Potted School Plant (Decor_school_plant)
    r = next_root("Decor_school_plant")
    add_mesh_cyl("PlPot", 0.24, 0.32, 0.48, 16, (0, 0, 0.24), mat=m_pot, parent=r)
    add_mesh_cyl("PlRim", 0.34, 0.34, 0.07, 16, (0, 0, 0.48), mat=m_pot, parent=r)
    for i in range(7):
        a = (i / 7.0) * math.pi * 2
        lx = math.cos(a) * 0.24
        ly = math.sin(a) * 0.24
        add_mesh_sphere("PlLeaf", 0.20, (lx, ly, 0.78 + (i % 2) * 0.16), (1.2, 0.65, 1.45), mat=m_leaf, parent=r)
    add_mesh_sphere("PlTop", 0.18, (0, 0, 1.06), (0.9, 0.9, 1.3), mat=m_mint, parent=r)
    ground_root(r)

    # 15. Golden Trophy Pedestal (Decor_trophy_case)
    r = next_root("Decor_trophy_case")
    add_mesh_box("TrPed", (0.56, 0.56, 0.72), (0, 0, 0.36), bevel=0.03, mat=m_wood_dark, parent=r)
    add_mesh_cyl("TrBase", 0.18, 0.14, 0.12, 16, (0, 0, 0.78), mat=m_slate, parent=r)
    add_mesh_cyl("TrStem", 0.05, 0.06, 0.22, 12, (0, 0, 0.95), mat=m_gold, parent=r)
    add_mesh_cyl("TrCup", 0.12, 0.22, 0.34, 18, (0, 0, 1.22), mat=m_gold_glow, parent=r)
    add_mesh_sphere("TrHandleL", 0.09, (-0.22, 0, 1.24), (0.6, 0.4, 1.1), mat=m_gold, parent=r)
    add_mesh_sphere("TrHandleR", 0.09, (0.22, 0, 1.24), (0.6, 0.4, 1.1), mat=m_gold, parent=r)
    ground_root(r)

    # 16. Colorful Poster Easel (Decor_poster_easel)
    r = next_root("Decor_poster_easel")
    add_mesh_cyl("PsLegL", 0.035, 0.035, 1.55, 8, (-0.36, 0.06, 0.76), (0.14, 0.12, 0), mat=m_wood, parent=r)
    add_mesh_cyl("PsLegR", 0.035, 0.035, 1.55, 8, (0.36, 0.06, 0.76), (0.14, -0.12, 0), mat=m_wood, parent=r)
    add_mesh_cyl("PsLegB", 0.035, 0.035, 1.48, 8, (0, 0.38, 0.72), (-0.34, 0, 0), mat=m_wood, parent=r)
    add_mesh_box("PsFrame", (0.96, 0.06, 0.88), (0, -0.02, 1.08), (0.14, 0, 0), bevel=0.02, mat=m_gold, parent=r)
    add_mesh_box("PsCanvas", (0.86, 0.04, 0.78), (0, -0.04, 1.08), (0.14, 0, 0), bevel=0.008, mat=m_purple, parent=r)
    add_mesh_sphere("PsSun", 0.14, (-0.22, -0.07, 1.22), (1.0, 0.3, 1.0), mat=m_gold_glow, parent=r)
    add_mesh_sphere("PsPlanet", 0.12, (0.18, -0.07, 1.02), (1.0, 0.3, 1.0), mat=m_fairy_cyan, parent=r)
    add_mesh_sphere("PsMoon", 0.09, (0.20, -0.07, 1.28), (1.0, 0.3, 1.0), mat=m_fairy_pink, parent=r)
    ground_root(r)

    # 17. Fairy Lights Arch (Decor_fairy_lights)
    r = next_root("Decor_fairy_lights")
    add_mesh_cyl("FlPostL", 0.055, 0.05, 1.95, 10, (-0.95, 0, 0.975), mat=m_wood_dark, parent=r)
    add_mesh_cyl("FlPostR", 0.055, 0.05, 1.95, 10, (0.95, 0, 0.975), mat=m_wood_dark, parent=r)
    fairy_mats = [m_gold_glow, m_fairy_pink, m_fairy_cyan, m_fairy_mint]
    for i in range(9):
        t = i / 8.0
        fx = -0.88 + t * 1.76
        fz = 1.92 + math.sin(t * math.pi) * 0.32
        add_mesh_sphere("FlBulb", 0.085, (fx, 0, fz), mat=fairy_mats[i % len(fairy_mats)], parent=r)
    ground_root(r)

    # 18. Cozy Reading Beanbag (Decor_beanbag)
    r = next_root("Decor_beanbag")
    add_mesh_sphere("BbBase", 0.56, (0, 0, 0.34), (1.12, 1.08, 0.64), mat=m_purple, parent=r)
    add_mesh_sphere("BbBack", 0.42, (0, 0.24, 0.62), (0.96, 0.72, 0.92), mat=m_purple, parent=r)
    add_mesh_box("BbPillow", (0.34, 0.16, 0.28), (0, 0.06, 0.58), (0.32, 0, 0.18), bevel=0.04, mat=m_yellow, parent=r)
    add_mesh_box("BbBook", (0.26, 0.20, 0.05), (0.58, -0.22, 0.04), (0, 0, -0.35), bevel=0.01, mat=m_mint, parent=r)
    ground_root(r)

    # 19. WITCH FLASHLIGHT (Witch_flashlight) - Held in witch's left hand pointing forward (-Y -> +Z in Three.js)
    r = next_root("Witch_flashlight")
    add_mesh_cyl("FlHandle", 0.045, 0.045, 0.26, 12, (0, 0, 0), (math.pi / 2, 0, 0), mat=m_yellow, parent=r)
    add_mesh_cyl("FlHead", 0.048, 0.082, 0.11, 14, (0, -0.17, 0), (math.pi / 2, 0, 0), mat=m_purple, parent=r)
    add_mesh_cyl("FlRim", 0.084, 0.084, 0.025, 14, (0, -0.23, 0), (math.pi / 2, 0, 0), mat=m_gold, parent=r)
    add_mesh_cyl("FlLens", 0.072, 0.072, 0.015, 14, (0, -0.242, 0), (math.pi / 2, 0, 0), mat=m_lens, parent=r)
    # Keep flashlight centered at origin (don't ground_root) so it attaches cleanly to the witch's hand!

    smooth_all()
    path = os.path.join(OUT_DIR, "school_pack.glb")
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


if __name__ == "__main__":
    build_school_pack()
