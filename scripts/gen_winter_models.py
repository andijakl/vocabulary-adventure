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
            ao = 0.80 + 0.20 * h
            loop[col_layer] = (base_col[0] * ao, base_col[1] * ao, base_col[2] * ao, 1.0)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def add_box(name, size, loc, rot=(0, 0, 0), bevel=0.02, mat=None, parent=None):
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


def add_cyl(name, r_bot, r_top, depth, segs, loc, rot=(0, 0, 0), mat=None, parent=None):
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


def add_sphere(name, radius, loc, scale=(1, 1, 1), segs=16, rings=12, mat=None, parent=None):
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


def add_torus(name, major_r, minor_r, segs, ring_segs, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    ring_verts = []
    for i in range(segs):
        theta = (i / segs) * math.tau
        ct, st = math.cos(theta), math.sin(theta)
        ring = []
        for j in range(ring_segs):
            phi = (j / ring_segs) * math.tau
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            v = bm.verts.new((r * ct, r * st, minor_r * sp))
            ring.append(v)
        ring_verts.append(ring)
    for i in range(segs):
        ni = (i + 1) % segs
        for j in range(ring_segs):
            nj = (j + 1) % ring_segs
            bm.faces.new((ring_verts[i][j], ring_verts[ni][j], ring_verts[ni][nj], ring_verts[i][nj]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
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


def add_star3d(name, outer_r, inner_r, thickness, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    front = bm.verts.new((0, -thickness, 0))
    back = bm.verts.new((0, thickness, 0))
    ring = []
    for i in range(10):
        ang = math.pi / 2 + (i * math.tau / 10)
        r = outer_r if i % 2 == 0 else inner_r
        ring.append(bm.verts.new((math.cos(ang) * r, 0, math.sin(ang) * r)))
    for i in range(10):
        ni = (i + 1) % 10
        bm.faces.new((front, ring[i], ring[ni]))
        bm.faces.new((back, ring[ni], ring[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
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


def new_empty(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    return e


def build_winter_pack():
    clear_scene()

    # Vibrant storybook nighttime winter palette
    mat_red = make_mat("RedVelvet", (0.86, 0.10, 0.16), roughness=0.45)
    mat_red_bright = make_mat("RedGlow", (0.95, 0.12, 0.18), roughness=0.28, emission=(1.0, 0.18, 0.22), emission_strength=1.4)
    mat_white_fur = make_mat("WhiteFur", (0.96, 0.97, 1.0), roughness=0.65)
    mat_snow = make_mat("SnowBright", (0.92, 0.96, 1.0), roughness=0.42, emission=(0.55, 0.72, 0.95), emission_strength=0.12)
    mat_ice = make_mat("IceCrystal", (0.48, 0.86, 1.0), roughness=0.16, metallic=0.1, emission=(0.35, 0.78, 1.0), emission_strength=0.75)
    mat_gold = make_mat("GoldBright", (0.98, 0.78, 0.22), roughness=0.22, metallic=0.78)
    mat_gold_glow = make_mat("GoldGlow", (1.0, 0.86, 0.34), roughness=0.2, metallic=0.45, emission=(1.0, 0.80, 0.26), emission_strength=1.25)
    mat_black = make_mat("CoalBlack", (0.10, 0.10, 0.13), roughness=0.45)
    mat_skin = make_mat("SkinWarm", (0.96, 0.77, 0.64), roughness=0.55)
    mat_cheek = make_mat("CheekRosy", (0.95, 0.48, 0.52), roughness=0.55)
    mat_green = make_mat("PineGreen", (0.10, 0.44, 0.22), roughness=0.65)
    mat_green_bright = make_mat("EmeraldRibbon", (0.12, 0.68, 0.36), roughness=0.38)
    mat_blue = make_mat("SapphireWrap", (0.14, 0.46, 0.92), roughness=0.36)
    mat_purple = make_mat("RoyalPurple", (0.56, 0.24, 0.86), roughness=0.38)
    mat_wood = make_mat("WarmTimber", (0.42, 0.24, 0.13), roughness=0.68)
    mat_wood_dark = make_mat("DarkWood", (0.26, 0.14, 0.08), roughness=0.65)
    mat_iron = make_mat("LanternIron", (0.14, 0.16, 0.22), roughness=0.38, metallic=0.72)
    mat_lantern_glass = make_mat("LanternGlow", (1.0, 0.86, 0.48), roughness=0.15, emission=(1.0, 0.78, 0.30), emission_strength=2.2)
    mat_carrot = make_mat("CarrotOrange", (0.96, 0.44, 0.08), roughness=0.48)
    mat_brown = make_mat("ReindeerBrown", (0.48, 0.29, 0.16), roughness=0.58)
    mat_tan = make_mat("ReindeerTan", (0.76, 0.60, 0.44), roughness=0.60)
    mat_antler = make_mat("AntlerCream", (0.82, 0.74, 0.58), roughness=0.52)
    mat_stone = make_mat("FrostStone", (0.58, 0.64, 0.74), roughness=0.75)
    mat_robe = make_mat("AngelRobe", (0.98, 0.96, 0.92), roughness=0.42, emission=(0.95, 0.90, 0.75), emission_strength=0.18)
    mat_hair_gold = make_mat("GoldenHair", (0.96, 0.78, 0.32), roughness=0.45)

    bulb_mats = [
        make_mat("BulbYellow", (1.0, 0.88, 0.32), roughness=0.2, emission=(1.0, 0.82, 0.22), emission_strength=1.8),
        make_mat("BulbRed", (1.0, 0.26, 0.34), roughness=0.2, emission=(1.0, 0.20, 0.28), emission_strength=1.8),
        make_mat("BulbCyan", (0.26, 0.86, 1.0), roughness=0.2, emission=(0.22, 0.80, 1.0), emission_strength=1.8),
        make_mat("BulbPink", (1.0, 0.42, 0.82), roughness=0.2, emission=(1.0, 0.36, 0.78), emission_strength=1.8),
    ]

    # ------------------------------------------------------------------
    # 1. Winter_santa (Weihnachtsmann)
    # ------------------------------------------------------------------
    santa = new_empty("Winter_santa")
    # Boots
    add_cyl("SantaBootL", 0.13, 0.12, 0.30, 14, (-0.18, 0, 0.15), mat=mat_black, parent=santa)
    add_cyl("SantaBootR", 0.13, 0.12, 0.30, 14, (0.18, 0, 0.15), mat=mat_black, parent=santa)
    add_sphere("SantaToeL", 0.12, (-0.18, -0.07, 0.08), (1.0, 1.35, 0.75), mat=mat_black, parent=santa)
    add_sphere("SantaToeR", 0.12, (0.18, -0.07, 0.08), (1.0, 1.35, 0.75), mat=mat_black, parent=santa)
    # Coat & fur hem
    add_cyl("SantaCoat", 0.48, 0.34, 0.88, 20, (0, 0, 0.74), mat=mat_red, parent=santa)
    add_torus("SantaCoatTrim", 0.47, 0.07, 20, 10, (0, 0, 0.32), mat=mat_white_fur, parent=santa)
    add_box("SantaFrontTrim", (0.13, 0.10, 0.84), (0, -0.38, 0.74), bevel=0.03, mat=mat_white_fur, parent=santa)
    # Belly & Belt + Gold Buckle
    add_sphere("SantaBelly", 0.42, (0, -0.06, 0.76), (1.02, 1.0, 0.92), mat=mat_red, parent=santa)
    add_torus("SantaBelt", 0.42, 0.055, 20, 10, (0, -0.04, 0.70), mat=mat_black, parent=santa)
    add_box("SantaBuckle", (0.18, 0.08, 0.15), (0, -0.46, 0.70), bevel=0.02, mat=mat_gold, parent=santa)
    # Arms & mittens
    add_cyl("SantaArmL", 0.10, 0.11, 0.56, 12, (-0.45, -0.05, 0.94), rot=(0.25, 0.52, 0), mat=mat_red, parent=santa)
    add_cyl("SantaArmR", 0.10, 0.11, 0.56, 12, (0.45, -0.05, 0.94), rot=(0.25, -0.52, 0), mat=mat_red, parent=santa)
    add_sphere("SantaCuffL", 0.11, (-0.58, -0.11, 0.72), mat=mat_white_fur, parent=santa)
    add_sphere("SantaCuffR", 0.11, (0.58, -0.11, 0.72), mat=mat_white_fur, parent=santa)
    add_sphere("SantaMittenL", 0.10, (-0.63, -0.14, 0.65), mat=mat_green_bright, parent=santa)
    add_sphere("SantaMittenR", 0.10, (0.63, -0.14, 0.65), mat=mat_green_bright, parent=santa)
    # Head, cheeks, eyes, nose, fluffy beard
    add_sphere("SantaHead", 0.28, (0, 0, 1.38), mat=mat_skin, parent=santa)
    add_sphere("SantaEyeL", 0.036, (-0.09, -0.25, 1.43), mat=mat_black, parent=santa)
    add_sphere("SantaEyeR", 0.036, (0.09, -0.25, 1.43), mat=mat_black, parent=santa)
    add_sphere("SantaCheekL", 0.055, (-0.15, -0.22, 1.36), mat=mat_cheek, parent=santa)
    add_sphere("SantaCheekR", 0.055, (0.15, -0.22, 1.36), mat=mat_cheek, parent=santa)
    add_sphere("SantaNose", 0.052, (0, -0.28, 1.38), mat=mat_cheek, parent=santa)
    add_sphere("SantaBeardMain", 0.25, (0, -0.14, 1.18), (1.12, 0.85, 1.15), mat=mat_white_fur, parent=santa)
    add_sphere("SantaMustacheL", 0.09, (-0.09, -0.27, 1.31), (1.3, 0.7, 0.7), mat=mat_white_fur, parent=santa)
    add_sphere("SantaMustacheR", 0.09, (0.09, -0.27, 1.31), (1.3, 0.7, 0.7), mat=mat_white_fur, parent=santa)
    # Santa Hat
    add_torus("SantaHatBrim", 0.27, 0.068, 18, 10, (0, 0, 1.56), mat=mat_white_fur, parent=santa)
    add_cyl("SantaHatCone", 0.26, 0.04, 0.46, 16, (0.04, 0.04, 1.78), rot=(0.22, -0.18, 0), mat=mat_red, parent=santa)
    add_sphere("SantaHatPom", 0.085, (0.13, 0.13, 1.98), mat=mat_white_fur, parent=santa)
    # Toy Sack over shoulder
    add_sphere("SantaSack", 0.28, (0.42, 0.24, 0.96), (0.95, 0.9, 1.25), mat=mat_wood, parent=santa)

    # ------------------------------------------------------------------
    # 2. Winter_angel (Christkind)
    # ------------------------------------------------------------------
    angel = new_empty("Winter_angel")
    # Flowing white & gold robe
    add_cyl("AngelRobe", 0.46, 0.20, 1.12, 20, (0, 0, 0.56), mat=mat_robe, parent=angel)
    add_torus("AngelHemGold", 0.45, 0.045, 20, 10, (0, 0, 0.05), mat=mat_gold_glow, parent=angel)
    add_torus("AngelSash", 0.26, 0.045, 18, 10, (0, 0, 0.88), mat=mat_gold, parent=angel)
    # Arms holding glowing golden star
    add_cyl("AngelArmL", 0.075, 0.085, 0.44, 12, (-0.28, -0.16, 0.96), rot=(0.85, 0.42, 0), mat=mat_robe, parent=angel)
    add_cyl("AngelArmR", 0.075, 0.085, 0.44, 12, (0.28, -0.16, 0.96), rot=(0.85, -0.42, 0), mat=mat_robe, parent=angel)
    add_star3d("AngelHeldStar", 0.19, 0.08, 0.05, (0, -0.38, 0.96), mat=mat_gold_glow, parent=angel)
    # Head, golden curly hair, face
    add_sphere("AngelHead", 0.24, (0, 0, 1.32), mat=mat_skin, parent=angel)
    add_sphere("AngelHairTop", 0.25, (0, 0.04, 1.38), (1.05, 1.05, 0.92), mat=mat_hair_gold, parent=angel)
    for hx in (-0.20, -0.14, 0.14, 0.20):
        add_sphere(f"AngelCurl_{hx:.2f}", 0.085, (hx, 0.04, 1.24), mat=mat_hair_gold, parent=angel)
    add_sphere("AngelEyeL", 0.03, (-0.08, -0.22, 1.35), mat=mat_black, parent=angel)
    add_sphere("AngelEyeR", 0.03, (0.08, -0.22, 1.35), mat=mat_black, parent=angel)
    add_sphere("AngelCheekL", 0.045, (-0.13, -0.19, 1.29), mat=mat_cheek, parent=angel)
    add_sphere("AngelCheekR", 0.045, (0.13, -0.19, 1.29), mat=mat_cheek, parent=angel)
    # Glowing Halo
    add_torus("AngelHalo", 0.22, 0.032, 24, 10, (0, 0.02, 1.68), mat=mat_gold_glow, parent=angel)
    # Sculpted Golden Wings
    for side in (-1, 1):
        add_box(f"AngelWingUpper_{side}", (0.58, 0.06, 0.34), (side * 0.40, 0.24, 1.12), rot=(0.12, side * -0.35, side * -0.22), bevel=0.025, mat=mat_gold_glow, parent=angel)
        add_box(f"AngelWingMid_{side}", (0.48, 0.055, 0.26), (side * 0.36, 0.26, 0.88), rot=(0.12, side * -0.18, side * -0.22), bevel=0.02, mat=mat_gold, parent=angel)
        add_box(f"AngelWingLow_{side}", (0.34, 0.05, 0.22), (side * 0.28, 0.25, 0.68), rot=(0.12, side * 0.05, side * -0.22), bevel=0.02, mat=mat_gold_glow, parent=angel)

    # ------------------------------------------------------------------
    # 3. Winter_presents (Geschenke)
    # ------------------------------------------------------------------
    presents = new_empty("Winter_presents")
    def make_gift(prefix, loc, size, rot_z, box_mat, rib_mat):
        w, d, h = size
        gx, gy, gz = loc
        g = new_empty(prefix)
        g.location = Vector((gx, gy, gz))
        g.rotation_euler = Euler((0, 0, rot_z))
        g.parent = presents
        add_box(f"{prefix}_box", (w, d, h), (0, 0, h / 2), bevel=0.025, mat=box_mat, parent=g)
        add_box(f"{prefix}_lid", (w + 0.05, d + 0.05, 0.10), (0, 0, h + 0.03), bevel=0.02, mat=box_mat, parent=g)
        add_box(f"{prefix}_rib1", (w + 0.07, 0.09, h + 0.09), (0, 0, h / 2 + 0.02), bevel=0.01, mat=rib_mat, parent=g)
        add_box(f"{prefix}_rib2", (0.09, d + 0.07, h + 0.09), (0, 0, h / 2 + 0.02), bevel=0.01, mat=rib_mat, parent=g)
        add_torus(f"{prefix}_bowL", 0.11, 0.035, 14, 8, (-0.09, 0, h + 0.12), rot=(0, 0.45, 0), mat=rib_mat, parent=g)
        add_torus(f"{prefix}_bowR", 0.11, 0.035, 14, 8, (0.09, 0, h + 0.12), rot=(0, -0.45, 0), mat=rib_mat, parent=g)
        add_sphere(f"{prefix}_knot", 0.06, (0, 0, h + 0.11), mat=rib_mat, parent=g)

    make_gift("GiftRed", (-0.34, 0.08, 0), (0.64, 0.64, 0.56), 0.18, mat_red, mat_gold_glow)
    make_gift("GiftBlue", (0.36, 0.12, 0), (0.56, 0.56, 0.68), -0.25, mat_blue, mat_white_fur)
    make_gift("GiftGreen", (0.02, -0.34, 0), (0.50, 0.50, 0.44), 0.42, mat_green_bright, mat_red)
    make_gift("GiftPurple", (-0.28, 0.06, 0.62), (0.36, 0.36, 0.32), -0.32, mat_purple, mat_gold_glow)

    # ------------------------------------------------------------------
    # 4. Winter_snow (Schnee - sparkling snowdrift with crystal snowflakes)
    # ------------------------------------------------------------------
    snow = new_empty("Winter_snow")
    add_sphere("SnowMoundMain", 0.78, (0, 0, 0.24), (1.15, 1.05, 0.55), segs=20, rings=14, mat=mat_snow, parent=snow)
    add_sphere("SnowMoundL", 0.46, (-0.52, -0.18, 0.15), (1.1, 0.95, 0.52), mat=mat_snow, parent=snow)
    add_sphere("SnowMoundR", 0.44, (0.48, 0.22, 0.14), (1.05, 1.0, 0.50), mat=mat_snow, parent=snow)
    # Sculpted glowing crystal 3D snowflake rising from the snowdrift
    flake = new_empty("SnowCrystal")
    flake.location = Vector((0, 0, 1.02))
    flake.parent = snow
    for i in range(6):
        ang = i * (math.tau / 6)
        add_box(f"FlakeArm_{i}", (0.08, 0.07, 0.88), (0, 0, 0), rot=(0, ang, 0), bevel=0.015, mat=mat_ice, parent=flake)
        bx = math.sin(ang) * 0.28
        bz = math.cos(ang) * 0.28
        add_box(f"FlakeTipA_{i}", (0.055, 0.06, 0.24), (bx, 0, bz), rot=(0, ang + 0.65, 0), bevel=0.01, mat=mat_ice, parent=flake)
        add_box(f"FlakeTipB_{i}", (0.055, 0.06, 0.24), (bx, 0, bz), rot=(0, ang - 0.65, 0), bevel=0.01, mat=mat_ice, parent=flake)
    add_sphere("FlakeCenter", 0.12, (0, 0, 0), mat=mat_white_fur, parent=flake)
    # Small snowball stack beside mound
    for sx, sy, sz, sr in [(-0.48, -0.36, 0.26, 0.15), (-0.28, -0.44, 0.24, 0.14), (-0.38, -0.38, 0.43, 0.13)]:
        add_sphere(f"Snowball_{sx:.2f}", sr, (sx, sy, sz), mat=mat_white_fur, parent=snow)

    # ------------------------------------------------------------------
    # 5. Winter_snowman (Schneemann)
    # ------------------------------------------------------------------
    snowman = new_empty("Winter_snowman")
    add_sphere("SnowmanBot", 0.54, (0, 0, 0.46), (1.04, 1.04, 0.90), segs=20, rings=14, mat=mat_snow, parent=snowman)
    add_sphere("SnowmanMid", 0.40, (0, 0, 1.06), (1.02, 1.02, 0.94), segs=18, rings=12, mat=mat_snow, parent=snowman)
    add_sphere("SnowmanHead", 0.28, (0, 0, 1.56), mat=mat_snow, parent=snowman)
    # Coal buttons & eyes & smile
    for bz in (0.86, 1.04, 1.22):
        add_sphere(f"SnowBtn_{bz:.2f}", 0.048, (0, -0.39, bz), mat=mat_black, parent=snowman)
    add_sphere("SnowEyeL", 0.042, (-0.09, -0.25, 1.62), mat=mat_black, parent=snowman)
    add_sphere("SnowEyeR", 0.042, (0.09, -0.25, 1.62), mat=mat_black, parent=snowman)
    for si in range(-2, 3):
        add_sphere(f"SnowSmile_{si}", 0.024, (si * 0.052, -0.26 + abs(si) * 0.012, 1.47 + abs(si) * 0.015), mat=mat_black, parent=snowman)
    # Carrot nose
    add_cyl("SnowCarrot", 0.055, 0.008, 0.28, 12, (0, -0.36, 1.56), rot=(math.pi / 2, 0, 0), mat=mat_carrot, parent=snowman)
    # Festive red & green scarf
    add_torus("SnowScarfRing", 0.27, 0.072, 18, 10, (0, 0, 1.34), mat=mat_red, parent=snowman)
    add_box("SnowScarfTail", (0.14, 0.06, 0.46), (0.18, -0.30, 1.12), rot=(0.15, -0.12, 0), bevel=0.02, mat=mat_red, parent=snowman)
    add_box("SnowScarfStripe", (0.15, 0.065, 0.09), (0.19, -0.31, 0.98), bevel=0.01, mat=mat_green_bright, parent=snowman)
    # Twig arms
    add_cyl("SnowArmL", 0.032, 0.022, 0.62, 8, (-0.54, 0, 1.18), rot=(0, -1.12, 0), mat=mat_wood_dark, parent=snowman)
    add_cyl("SnowArmR", 0.032, 0.022, 0.62, 8, (0.54, 0, 1.18), rot=(0, 1.12, 0), mat=mat_wood_dark, parent=snowman)
    # Top hat with red ribbon
    add_cyl("SnowHatBrim", 0.34, 0.34, 0.05, 20, (0, 0, 1.80), mat=mat_black, parent=snowman)
    add_cyl("SnowHatCrown", 0.22, 0.24, 0.38, 20, (0, 0, 1.99), mat=mat_black, parent=snowman)
    add_cyl("SnowHatBand", 0.23, 0.23, 0.08, 20, (0, 0, 1.86), mat=mat_red, parent=snowman)

    # ------------------------------------------------------------------
    # 6. Winter_sleigh (Schlitten)
    # ------------------------------------------------------------------
    sleigh = new_empty("Winter_sleigh")
    # Golden runners
    for sx in (-0.48, 0.48):
        add_box(f"SleighRunner_{sx:.2f}", (0.06, 1.65, 0.07), (sx, 0, 0.06), bevel=0.015, mat=mat_gold, parent=sleigh)
        add_torus(f"SleighCurl_{sx:.2f}", 0.18, 0.032, 16, 8, (sx, -0.82, 0.24), rot=(0, math.pi / 2, 0), mat=mat_gold, parent=sleigh)
        add_cyl(f"SleighStrutF_{sx:.2f}", 0.035, 0.035, 0.34, 8, (sx, -0.45, 0.24), mat=mat_gold, parent=sleigh)
        add_cyl(f"SleighStrutB_{sx:.2f}", 0.035, 0.035, 0.34, 8, (sx, 0.45, 0.24), mat=mat_gold, parent=sleigh)
    # Red sleigh body & curved back
    add_box("SleighBase", (1.02, 1.38, 0.14), (0, 0.02, 0.42), bevel=0.03, mat=mat_red, parent=sleigh)
    add_box("SleighSideL", (0.10, 1.36, 0.48), (-0.48, 0.02, 0.68), bevel=0.03, mat=mat_red, parent=sleigh)
    add_box("SleighSideR", (0.10, 1.36, 0.48), (0.48, 0.02, 0.68), bevel=0.03, mat=mat_red, parent=sleigh)
    add_box("SleighBack", (1.06, 0.12, 0.72), (0, 0.68, 0.80), rot=(-0.18, 0, 0), bevel=0.03, mat=mat_red, parent=sleigh)
    add_box("SleighFront", (1.02, 0.10, 0.44), (0, -0.64, 0.62), rot=(0.35, 0, 0), bevel=0.03, mat=mat_red, parent=sleigh)
    # Gold side trim rails
    add_box("SleighTrimL", (0.12, 1.40, 0.07), (-0.48, 0.02, 0.92), bevel=0.02, mat=mat_gold_glow, parent=sleigh)
    add_box("SleighTrimR", (0.12, 1.40, 0.07), (0.48, 0.02, 0.92), bevel=0.02, mat=mat_gold_glow, parent=sleigh)
    # Plush seat & mini gift inside
    add_box("SleighSeat", (0.86, 0.56, 0.16), (0, 0.28, 0.56), bevel=0.04, mat=mat_green_bright, parent=sleigh)
    add_box("SleighMiniGift", (0.34, 0.34, 0.30), (-0.18, -0.22, 0.62), rot=(0, 0, 0.25), bevel=0.02, mat=mat_blue, parent=sleigh)
    add_box("SleighMiniRib", (0.36, 0.07, 0.32), (-0.18, -0.22, 0.62), rot=(0, 0, 0.25), bevel=0.01, mat=mat_gold_glow, parent=sleigh)

    # ------------------------------------------------------------------
    # 7. Winter_reindeer (Rentier with glowing red nose!)
    # ------------------------------------------------------------------
    deer = new_empty("Winter_reindeer")
    # 4 Legs & hooves
    for lx, ly in [(-0.20, -0.34), (0.20, -0.34), (-0.20, 0.36), (0.20, 0.36)]:
        add_cyl(f"DeerLeg_{lx:.2f}_{ly:.2f}", 0.055, 0.068, 0.68, 10, (lx, ly, 0.38), mat=mat_brown, parent=deer)
        add_cyl(f"DeerHoof_{lx:.2f}_{ly:.2f}", 0.062, 0.056, 0.10, 10, (lx, ly, 0.05), mat=mat_black, parent=deer)
    # Body & tan belly + fluffy tail
    add_sphere("DeerBody", 0.38, (0, 0, 0.84), (0.82, 1.42, 0.82), segs=18, rings=12, mat=mat_brown, parent=deer)
    add_sphere("DeerBelly", 0.30, (0, 0, 0.74), (0.76, 1.25, 0.65), mat=mat_tan, parent=deer)
    add_sphere("DeerTail", 0.11, (0, 0.54, 0.96), (0.8, 1.2, 0.9), mat=mat_white_fur, parent=deer)
    # Neck & Head & Snout & Glowing Red Nose
    add_cyl("DeerNeck", 0.16, 0.13, 0.52, 12, (0, -0.44, 1.18), rot=(-0.38, 0, 0), mat=mat_brown, parent=deer)
    add_sphere("DeerHead", 0.21, (0, -0.58, 1.46), (0.92, 1.25, 0.95), mat=mat_brown, parent=deer)
    add_sphere("DeerSnout", 0.13, (0, -0.78, 1.40), (0.95, 1.15, 0.85), mat=mat_tan, parent=deer)
    add_sphere("DeerRedNose", 0.075, (0, -0.92, 1.43), mat=mat_red_bright, parent=deer)
    add_sphere("DeerEyeL", 0.036, (-0.14, -0.68, 1.52), mat=mat_black, parent=deer)
    add_sphere("DeerEyeR", 0.036, (0.14, -0.68, 1.52), mat=mat_black, parent=deer)
    # Ears
    add_sphere("DeerEarL", 0.08, (-0.21, -0.52, 1.60), (1.3, 0.5, 0.7), mat=mat_brown, parent=deer)
    add_sphere("DeerEarR", 0.08, (0.21, -0.52, 1.60), (1.3, 0.5, 0.7), mat=mat_brown, parent=deer)
    # Branched Antlers
    for side in (-1, 1):
        add_cyl(f"AntlerMain_{side}", 0.028, 0.020, 0.48, 8, (side * 0.15, -0.50, 1.82), rot=(0.18, side * 0.42, 0), mat=mat_antler, parent=deer)
        add_cyl(f"AntlerTineA_{side}", 0.020, 0.012, 0.24, 8, (side * 0.24, -0.54, 1.94), rot=(-0.35, side * 0.15, 0), mat=mat_antler, parent=deer)
        add_cyl(f"AntlerTineB_{side}", 0.020, 0.012, 0.24, 8, (side * 0.30, -0.46, 1.88), rot=(0.30, side * 0.75, 0), mat=mat_antler, parent=deer)
    # Festive Red Collar with Golden Bell
    add_torus("DeerCollar", 0.18, 0.042, 16, 8, (0, -0.46, 1.12), rot=(0.55, 0, 0), mat=mat_red, parent=deer)
    add_sphere("DeerBell", 0.072, (0, -0.62, 1.03), mat=mat_gold_glow, parent=deer)

    # ------------------------------------------------------------------
    # 8. Winter_tree (Decorated Outdoor Christmas Pine Tree)
    # ------------------------------------------------------------------
    tree = new_empty("Winter_tree")
    add_cyl("TreeTrunk", 0.24, 0.20, 0.72, 14, (0, 0, 0.36), mat=mat_wood_dark, parent=tree)
    tiers = [
        (1.18, 0.24, 1.05, 1.02),
        (0.94, 0.18, 0.96, 1.72),
        (0.70, 0.12, 0.86, 2.34),
        (0.46, 0.04, 0.72, 2.86),
    ]
    for idx, (r1, r2, h, zc) in enumerate(tiers):
        add_cyl(f"TreeTier_{idx}", r1, r2, h, 18, (0, 0, zc), mat=mat_green, parent=tree)
        # Snowy trim ring & colorful glowing ornaments
        n_orn = max(5, 10 - idx * 2)
        for j in range(n_orn):
            ang = (j / n_orn) * math.tau + idx * 0.45
            rad = r1 * 0.86
            ox = math.cos(ang) * rad
            oy = math.sin(ang) * rad
            oz = zc - h * 0.28
            add_sphere(f"TreeBulb_{idx}_{j}", 0.075, (ox, oy, oz), mat=bulb_mats[(idx + j) % len(bulb_mats)], parent=tree)
    add_star3d("TreeTopStar", 0.28, 0.11, 0.07, (0, 0, 3.38), mat=mat_gold_glow, parent=tree)

    # ------------------------------------------------------------------
    # 9. Winter_star (Glowing Golden 3D Star on Festive Pedestal)
    # ------------------------------------------------------------------
    star_obj = new_empty("Winter_star")
    add_cyl("StarBaseBot", 0.56, 0.50, 0.24, 16, (0, 0, 0.12), mat=mat_stone, parent=star_obj)
    add_cyl("StarBaseMid", 0.34, 0.28, 0.76, 16, (0, 0, 0.60), mat=mat_stone, parent=star_obj)
    add_cyl("StarBaseCap", 0.46, 0.48, 0.14, 16, (0, 0, 1.04), mat=mat_snow, parent=star_obj)
    add_cyl("StarStem", 0.07, 0.06, 0.34, 12, (0, 0, 1.24), mat=mat_gold, parent=star_obj)
    add_star3d("StarHero", 0.58, 0.24, 0.14, (0, 0, 1.74), mat=mat_gold_glow, parent=star_obj)
    add_torus("StarHaloRing", 0.66, 0.028, 28, 8, (0, 0, 1.74), rot=(math.pi / 2, 0, 0), mat=mat_gold, parent=star_obj)

    # ------------------------------------------------------------------
    # 10. Winter_bell (Gleaming Golden Bell on Festive Post)
    # ------------------------------------------------------------------
    bell = new_empty("Winter_bell")
    add_cyl("BellPostBase", 0.34, 0.26, 0.20, 12, (0, 0, 0.10), mat=mat_stone, parent=bell)
    add_cyl("BellPost", 0.09, 0.08, 2.05, 12, (-0.38, 0, 1.12), mat=mat_wood, parent=bell)
    add_box("BellCrossArm", (0.76, 0.12, 0.12), (-0.08, 0, 2.04), bevel=0.02, mat=mat_wood, parent=bell)
    add_sphere("BellPostCap", 0.12, (-0.38, 0, 2.18), mat=mat_gold, parent=bell)
    # Hanging Golden Bell
    add_cyl("BellCrown", 0.10, 0.08, 0.16, 14, (0.12, 0, 1.88), mat=mat_gold, parent=bell)
    add_cyl("BellBody", 0.34, 0.16, 0.48, 22, (0.12, 0, 1.58), mat=mat_gold_glow, parent=bell)
    add_torus("BellRim", 0.34, 0.055, 22, 10, (0.12, 0, 1.35), mat=mat_gold, parent=bell)
    add_sphere("BellClapper", 0.10, (0.12, 0, 1.24), mat=mat_gold, parent=bell)
    # Festive Crimson Bow & Holly on Bell Top
    add_torus("BellBowL", 0.13, 0.04, 14, 8, (0.02, -0.06, 1.92), rot=(0, 0.4, 0), mat=mat_red, parent=bell)
    add_torus("BellBowR", 0.13, 0.04, 14, 8, (0.22, -0.06, 1.92), rot=(0, -0.4, 0), mat=mat_red, parent=bell)
    add_sphere("BellHollyL", 0.08, (-0.04, -0.08, 1.84), (1.3, 0.6, 0.7), mat=mat_green_bright, parent=bell)
    add_sphere("BellHollyR", 0.08, (0.28, -0.08, 1.84), (1.3, 0.6, 0.7), mat=mat_green_bright, parent=bell)

    # ------------------------------------------------------------------
    # SCENIC PROPS: Winter_lantern_post, Winter_pine_scenic, Winter_cabin
    # ------------------------------------------------------------------
    lantern = new_empty("Winter_lantern_post")
    add_cyl("LanternBase", 0.24, 0.16, 0.32, 12, (0, 0, 0.16), mat=mat_iron, parent=lantern)
    add_cyl("LanternPole", 0.065, 0.055, 2.35, 10, (0, 0, 1.48), mat=mat_iron, parent=lantern)
    add_cyl("LanternGlass", 0.15, 0.20, 0.42, 6, (0, 0, 2.84), mat=mat_lantern_glass, parent=lantern)
    add_cyl("LanternRoof", 0.26, 0.04, 0.22, 6, (0, 0, 3.16), mat=mat_iron, parent=lantern)
    add_sphere("LanternFinial", 0.06, (0, 0, 3.30), mat=mat_gold, parent=lantern)

    pine = new_empty("Winter_pine_scenic")
    add_cyl("PineTrunk", 0.22, 0.16, 0.85, 10, (0, 0, 0.42), mat=mat_wood_dark, parent=pine)
    for idx, (r1, r2, h, zc) in enumerate([(1.32, 0.28, 1.35, 1.35), (1.02, 0.20, 1.25, 2.25), (0.68, 0.05, 1.05, 3.05)]):
        add_cyl(f"PineCone_{idx}", r1, r2, h, 14, (0, 0, zc), mat=mat_green, parent=pine)
        add_cyl(f"PineSnow_{idx}", r1 * 0.72, r2 * 0.9, h * 0.36, 14, (0, 0, zc + h * 0.28), mat=mat_snow, parent=pine)

    cabin = new_empty("Winter_cabin")
    add_box("CabinWalls", (4.8, 3.8, 2.8), (0, 0, 1.4), bevel=0.04, mat=mat_wood, parent=cabin)
    # Pitched snowy roof
    add_box("CabinRoofL", (2.95, 4.3, 0.26), (-1.28, 0, 3.45), rot=(0, 0.54, 0), bevel=0.04, mat=mat_snow, parent=cabin)
    add_box("CabinRoofR", (2.95, 4.3, 0.26), (1.28, 0, 3.45), rot=(0, -0.54, 0), bevel=0.04, mat=mat_snow, parent=cabin)
    add_box("CabinGable", (4.6, 3.6, 0.95), (0, 0, 3.10), bevel=0.03, mat=mat_wood_dark, parent=cabin)
    # Chimney
    add_box("CabinChimney", (0.68, 0.68, 1.65), (1.45, 0.4, 3.95), bevel=0.03, mat=mat_stone, parent=cabin)
    add_box("CabinChimneySnow", (0.78, 0.78, 0.16), (1.45, 0.4, 4.82), bevel=0.03, mat=mat_snow, parent=cabin)
    # Front Door & Glowing Warm Windows
    add_box("CabinDoor", (1.02, 0.14, 1.92), (0, -1.90, 0.96), bevel=0.02, mat=mat_red, parent=cabin)
    add_sphere("CabinKnob", 0.06, (0.34, -1.99, 0.96), mat=mat_gold, parent=cabin)
    for wx in (-1.48, 1.48):
        add_box(f"CabinWinFrame_{wx:.2f}", (0.98, 0.14, 0.98), (wx, -1.90, 1.62), bevel=0.02, mat=mat_white_fur, parent=cabin)
        add_box(f"CabinWinGlass_{wx:.2f}", (0.82, 0.17, 0.82), (wx, -1.91, 1.62), bevel=0.01, mat=mat_lantern_glass, parent=cabin)

    out_path = os.path.join(OUT_DIR, "winter_pack.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_lights=False,
        export_materials="EXPORT",
        export_yup=True,
    )
    print(f"Exported {out_path}")


if __name__ == "__main__":
    build_winter_pack()
