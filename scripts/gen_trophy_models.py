import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler, Matrix

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.45, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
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
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    return mat


def ensure_uv_and_vcol(obj, base_col=(1.0, 1.0, 1.0), ao_min=0.78):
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
            ao = ao_min + (1.0 - ao_min) * h
            loop[col_layer] = (base_col[0] * ao, base_col[1] * ao, base_col[2] * ao, 1.0)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def set_smooth(obj):
    if obj.type != "MESH":
        return
    for p in obj.data.polygons:
        p.use_smooth = True


def make_empty(name, loc=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    if parent:
        obj.parent = parent
    return obj


def add_box(name, size, loc, rot=(0, 0, 0), bevel=0.015, mat=None, parent=None, smooth=False):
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
    if smooth:
        set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_cyl(name, r1, r2, depth, segs, loc, rot=(0, 0, 0), mat=None, parent=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r2,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if smooth:
        set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, radius, loc, scale=(1, 1, 1), segs=18, rings=12, mat=None, parent=None, smooth=True):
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
    if smooth:
        set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_gem(name, radius, loc, scale=(1, 1, 1.35), segs=8, mat=None, parent=None):
    """Faceted crystal gemstone (flat shaded for sparkling specular facets)."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=radius)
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


def add_torus(name, major_r, minor_r, major_segs, minor_segs, loc, rot=(0, 0, 0), arc=math.tau, mat=None, parent=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    closed = abs(arc - math.tau) < 1e-4
    ring_count = major_segs if closed else major_segs + 1
    rings = []
    for i in range(ring_count):
        theta = (i / major_segs) * arc
        ct, st = math.cos(theta), math.sin(theta)
        ring = []
        for j in range(minor_segs):
            phi = (j / minor_segs) * math.tau
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            v = bm.verts.new((r * ct, r * st, minor_r * sp))
            ring.append(v)
        rings.append(ring)

    for i in range(major_segs):
        r_a = rings[i]
        r_b = rings[(i + 1) % ring_count]
        for j in range(minor_segs):
            jn = (j + 1) % minor_segs
            bm.faces.new((r_a[j], r_b[j], r_b[jn], r_a[jn]))

    if not closed:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if smooth:
        set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_lathe(name, profile_rz, segs=24, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, smooth=True):
    """Build a revolved sculptural profile from [(r, z), ...] pairs (bottom to top)."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()

    rings = []
    for r, z in profile_rz:
        rr = max(r, 0.002)
        ring = []
        for i in range(segs):
            a = (i / segs) * math.tau
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)

    for k in range(len(rings) - 1):
        ra = rings[k]
        rb = rings[k + 1]
        for i in range(segs):
            inext = (i + 1) % segs
            bm.faces.new((ra[i], ra[inext], rb[inext], rb[i]))

    # Cap bottom & top
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    ensure_uv_and_vcol(obj)
    if smooth:
        set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_star(name, outer_r, inner_r, thickness, loc, rot=(0, 0, 0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    pts = []
    for i in range(10):
        a = (i / 10.0) * math.tau + math.pi / 2
        r = outer_r if i % 2 == 0 else inner_r
        pts.append((r * math.cos(a), 0.0, r * math.sin(a)))
    front_c = bm.verts.new((0, -thickness * 0.5, 0))
    back_c = bm.verts.new((0, thickness * 0.5, 0))
    ring = [bm.verts.new(p) for p in pts]
    for i in range(10):
        inext = (i + 1) % 10
        bm.faces.new((front_c, ring[inext], ring[i]))
        bm.faces.new((back_c, ring[i], ring[inext]))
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


def build_all():
    clear_scene()

    # Rich luxury PBR materials
    gold = make_mat("LuxuryGold", (0.95, 0.76, 0.22), roughness=0.22, metallic=0.88)
    gold_bright = make_mat("BrightGold", (1.0, 0.85, 0.34), roughness=0.16, metallic=0.92, emission=(0.95, 0.72, 0.18), emission_strength=0.18)
    brass = make_mat("AntiqueBrass", (0.78, 0.58, 0.22), roughness=0.30, metallic=0.82)
    silver = make_mat("PolishedSilver", (0.86, 0.90, 0.96), roughness=0.18, metallic=0.90)
    dark_marble = make_mat("ObsidianMarble", (0.12, 0.11, 0.18), roughness=0.20, metallic=0.15)
    cream_marble = make_mat("IvoryMarble", (0.92, 0.88, 0.80), roughness=0.25, metallic=0.06)
    mahogany = make_mat("MahoganyWood", (0.34, 0.14, 0.08), roughness=0.34, metallic=0.05)
    dark_oak = make_mat("DarkOak", (0.24, 0.12, 0.07), roughness=0.45, metallic=0.04)
    velvet_crimson = make_mat("CrimsonVelvet", (0.62, 0.05, 0.14), roughness=0.82, metallic=0.0)
    velvet_navy = make_mat("RoyalNavyVelvet", (0.09, 0.14, 0.38), roughness=0.78, metallic=0.0)
    velvet_purple = make_mat("RoyalPurpleVelvet", (0.32, 0.08, 0.54), roughness=0.76, metallic=0.0)

    # Faceted glowing gemstones & crystals
    diamond = make_mat("DiamondCrystal", (0.82, 0.95, 1.0), roughness=0.08, metallic=0.22, emission=(0.45, 0.82, 1.0), emission_strength=0.45)
    diamond_core = make_mat("DiamondCore", (0.62, 0.88, 1.0), roughness=0.10, metallic=0.18, emission=(0.35, 0.75, 1.0), emission_strength=0.75)
    ruby = make_mat("RubyGem", (0.92, 0.08, 0.22), roughness=0.12, metallic=0.15, emission=(0.95, 0.10, 0.24), emission_strength=0.95)
    sapphire = make_mat("SapphireGem", (0.12, 0.42, 0.98), roughness=0.12, metallic=0.18, emission=(0.14, 0.52, 1.0), emission_strength=1.05)
    emerald = make_mat("EmeraldGem", (0.08, 0.78, 0.42), roughness=0.12, metallic=0.16, emission=(0.08, 0.85, 0.46), emission_strength=0.82)
    amethyst = make_mat("AmethystGem", (0.68, 0.24, 0.98), roughness=0.14, metallic=0.15, emission=(0.72, 0.30, 1.0), emission_strength=0.9)
    sun_glow = make_mat("SunCoreGlow", (1.0, 0.92, 0.55), roughness=0.15, metallic=0.1, emission=(1.0, 0.78, 0.22), emission_strength=2.2)
    fire_glow = make_mat("PhoenixFireGlow", (1.0, 0.52, 0.12), roughness=0.18, metallic=0.1, emission=(1.0, 0.44, 0.08), emission_strength=2.1)
    fire_tip = make_mat("PhoenixTipGlow", (1.0, 0.90, 0.35), roughness=0.15, metallic=0.1, emission=(1.0, 0.84, 0.25), emission_strength=2.4)
    arcane_glow = make_mat("ArcaneGlow", (0.55, 0.92, 1.0), roughness=0.15, metallic=0.1, emission=(0.40, 0.88, 1.0), emission_strength=2.0)
    string_glow = make_mat("HarpStringGlow", (1.0, 0.92, 0.62), roughness=0.15, metallic=0.5, emission=(1.0, 0.84, 0.38), emission_strength=1.45)
    parchment = make_mat("GrimoireParchment", (0.96, 0.90, 0.74), roughness=0.72, metallic=0.0, emission=(0.95, 0.86, 0.58), emission_strength=0.35)
    glass_dome = make_mat("ShowcaseGlass", (0.85, 0.95, 1.0), roughness=0.06, metallic=0.05, alpha=0.22)

    # =========================================================================
    # 0. ORNATE MUSEUM PEDESTAL (Trophy_pedestal) - height 0.92m, grounded at Z=0
    # =========================================================================
    ped = make_empty("Trophy_pedestal")
    # Stepped octagonal obsidian marble base + gold trim
    add_cyl("Ped_Base1", 0.62, 0.58, 0.10, 8, (0, 0, 0.05), mat=dark_marble, parent=ped, smooth=False)
    add_cyl("Ped_GoldTrim1", 0.56, 0.53, 0.04, 8, (0, 0, 0.12), mat=gold, parent=ped, smooth=False)
    add_cyl("Ped_Base2", 0.50, 0.44, 0.08, 8, (0, 0, 0.18), mat=dark_marble, parent=ped, smooth=False)
    # Fluted column shaft
    add_cyl("Ped_Shaft", 0.36, 0.34, 0.54, 16, (0, 0, 0.49), mat=dark_marble, parent=ped, smooth=True)
    for i in range(8):
        a = (i / 8.0) * math.tau
        add_cyl(f"Ped_Flute_{i}", 0.025, 0.025, 0.50, 8, (math.cos(a) * 0.355, math.sin(a) * 0.355, 0.49), mat=gold, parent=ped)
    # Upper capital & velvet display pad
    add_cyl("Ped_CapGold", 0.42, 0.52, 0.07, 8, (0, 0, 0.795), mat=gold, parent=ped, smooth=False)
    add_cyl("Ped_CapTop", 0.54, 0.54, 0.06, 8, (0, 0, 0.86), mat=dark_marble, parent=ped, smooth=False)
    add_cyl("Ped_VelvetPad", 0.46, 0.44, 0.04, 16, (0, 0, 0.91), mat=velvet_crimson, parent=ped)
    # Brass museum plaque on front (-Y -> +Z in Three.js)
    add_box("Ped_PlaqueFrame", (0.34, 0.04, 0.16), (0, -0.37, 0.52), bevel=0.008, mat=gold, parent=ped)
    add_box("Ped_PlaqueFace", (0.28, 0.045, 0.11), (0, -0.375, 0.52), bevel=0.004, mat=dark_marble, parent=ped)

    # =========================================================================
    # 1. GOLDEN WITCH TROPHY (Trophy_golden_witch) - Centerpiece Championship Cup
    # =========================================================================
    t1 = make_empty("Trophy_golden_witch")
    # Tiered marble & gold plinth
    add_cyl("GW_Plinth1", 0.36, 0.34, 0.09, 12, (0, 0, 0.045), mat=dark_marble, parent=t1, smooth=False)
    add_cyl("GW_PlinthTrim", 0.33, 0.31, 0.035, 12, (0, 0, 0.105), mat=gold_bright, parent=t1)
    add_cyl("GW_Plinth2", 0.28, 0.25, 0.11, 12, (0, 0, 0.175), mat=cream_marble, parent=t1, smooth=False)
    # Four emerald gems inset on plinth sides
    for i in range(4):
        a = (i / 4.0) * math.tau + math.pi / 4
        add_gem(f"GW_Gem_{i}", 0.042, (math.cos(a) * 0.27, math.sin(a) * 0.27, 0.175), scale=(1, 1, 1.2), mat=emerald, parent=t1)
    # Sculpted lathe chalice body (stem + knop + grand flared cup)
    chalice_profile = [
        (0.22, 0.23), (0.19, 0.27), (0.09, 0.32), (0.075, 0.44),
        (0.125, 0.50), (0.075, 0.56), (0.10, 0.64), (0.24, 0.78),
        (0.32, 0.98), (0.35, 1.16), (0.37, 1.22), (0.33, 1.24), (0.29, 1.18)
    ]
    add_lathe("GW_Chalice", chalice_profile, segs=28, mat=gold, parent=t1)
    # Decorative gold band & ruby medallion on front of cup
    add_torus("GW_CupBand", 0.325, 0.022, 24, 10, (0, 0, 0.98), mat=gold_bright, parent=t1)
    add_gem("GW_FrontRuby", 0.068, (0, -0.33, 0.98), scale=(1.0, 0.65, 1.3), mat=ruby, parent=t1)
    # Sweeping ornate S-curve trophy handles on left & right
    for side in (-1, 1):
        add_torus(
            f"GW_HandleUpper_{side}",
            0.16, 0.028, 18, 10,
            (side * 0.34, 0, 1.02),
            rot=(math.pi / 2, 0, 0 if side > 0 else math.pi),
            arc=math.pi * 1.15,
            mat=gold_bright,
            parent=t1,
        )
        add_torus(
            f"GW_HandleLower_{side}",
            0.11, 0.022, 14, 10,
            (side * 0.28, 0, 0.78),
            rot=(math.pi / 2, 0, math.pi if side > 0 else 0),
            arc=math.pi * 0.95,
            mat=gold,
            parent=t1,
        )
    # Sculpted Golden Witch Hat & Crossed Starlight Wand crowning the chalice!
    crown_top = make_empty("TrophyAnim_Float", (0, 0, 1.28), parent=t1)
    add_cyl("GW_HatBrim", 0.28, 0.26, 0.032, 24, (0, 0, 0.02), mat=gold_bright, parent=crown_top)
    add_cyl("GW_HatBand", 0.165, 0.155, 0.06, 20, (0, 0, 0.065), mat=amethyst, parent=crown_top)
    add_cyl("GW_HatCone1", 0.15, 0.08, 0.20, 20, (0, 0, 0.18), rot=(0.08, 0.06, 0), mat=gold_bright, parent=crown_top)
    add_cyl("GW_HatCone2", 0.08, 0.012, 0.18, 16, (0.03, -0.02, 0.34), rot=(0.28, 0.22, 0), mat=gold_bright, parent=crown_top)
    add_star("GW_TopStar", 0.11, 0.045, 0.04, (0.06, -0.04, 0.45), mat=sun_glow, parent=crown_top)

    # =========================================================================
    # 2. CRYSTAL ORRERY (Trophy_crystal_orrery) - Rotating Celestial Astrolabe
    # =========================================================================
    t2 = make_empty("Trophy_crystal_orrery")
    # Ornate brass & mahogany compass base
    add_cyl("Or_Base1", 0.36, 0.34, 0.08, 24, (0, 0, 0.04), mat=mahogany, parent=t2)
    add_torus("Or_BaseRim", 0.35, 0.024, 24, 10, (0, 0, 0.08), mat=brass, parent=t2)
    add_cyl("Or_Dial", 0.31, 0.31, 0.02, 24, (0, 0, 0.09), mat=velvet_navy, parent=t2)
    # 4 curved brass legs holding the outer celestial meridian ring
    for i in range(4):
        a = (i / 4.0) * math.tau + math.pi / 4
        add_cyl(
            f"Or_Leg_{i}", 0.024, 0.018, 0.34, 10,
            (math.cos(a) * 0.24, math.sin(a) * 0.24, 0.24),
            rot=(-math.sin(a) * 0.32, math.cos(a) * 0.32, 0),
            mat=brass,
            parent=t2,
        )
    # Central spindle
    add_cyl("Or_Spindle", 0.038, 0.024, 0.58, 16, (0, 0, 0.38), mat=gold, parent=t2)
    # Outer fixed meridian ring
    add_torus("Or_OuterMeridian", 0.44, 0.022, 32, 10, (0, 0, 0.80), rot=(math.pi / 2, 0, 0), mat=brass, parent=t2)
    add_torus("Or_HorizonRing", 0.44, 0.022, 32, 10, (0, 0, 0.80), mat=gold, parent=t2)

    # Animated spinning inner celestial rings & glowing planets
    orrery_spin1 = make_empty("Orrery_Ring1", (0, 0, 0.80), parent=t2)
    add_torus("Or_RingA", 0.35, 0.016, 28, 8, (0, 0, 0), rot=(0.45, 0.2, 0), mat=gold_bright, parent=orrery_spin1)
    add_sphere("Or_PlanetBlue", 0.068, (0.34, 0, 0.04), mat=sapphire, parent=orrery_spin1)
    add_torus("Or_PlanetRing", 0.11, 0.010, 18, 6, (0.34, 0, 0.04), rot=(0.4, 0.3, 0), mat=gold_bright, parent=orrery_spin1)
    add_sphere("Or_PlanetEmerald", 0.052, (-0.31, 0.14, -0.06), mat=emerald, parent=orrery_spin1)

    orrery_spin2 = make_empty("Orrery_Ring2", (0, 0, 0.80), parent=t2)
    add_torus("Or_RingB", 0.24, 0.014, 24, 8, (0, 0, 0), rot=(-0.6, 0.35, 0), mat=silver, parent=orrery_spin2)
    add_sphere("Or_PlanetRuby", 0.055, (0, 0.24, 0.06), mat=ruby, parent=orrery_spin2)
    add_sphere("Or_PlanetAmethyst", 0.046, (0, -0.22, -0.08), mat=amethyst, parent=orrery_spin2)
    # Blazing golden sun core in the center
    add_sphere("Or_SunCore", 0.11, (0, 0, 0), mat=sun_glow, parent=orrery_spin2)
    add_star("Or_TopFinial", 0.08, 0.032, 0.028, (0, 0, 1.30), mat=sun_glow, parent=t2)

    # =========================================================================
    # 3. DIAMOND OWL STATUE (Trophy_diamond_owl) - Faceted Crystal Owl
    # =========================================================================
    t3 = make_empty("Trophy_diamond_owl")
    # Polished obsidian base & gilded sculpted branch perch
    add_cyl("Owl_Base", 0.34, 0.30, 0.10, 12, (0, 0, 0.05), mat=dark_marble, parent=t3, smooth=False)
    add_torus("Owl_BaseTrim", 0.31, 0.018, 24, 8, (0, 0, 0.10), mat=gold, parent=t3)
    add_cyl("Owl_PerchTrunk", 0.055, 0.042, 0.28, 10, (0, 0, 0.22), rot=(0, 0.18, 0), mat=gold, parent=t3)
    add_cyl("Owl_PerchBranch", 0.044, 0.035, 0.44, 10, (0, 0, 0.34), rot=(0, math.pi / 2 + 0.08, 0), mat=gold, parent=t3)
    # Faceted crystal owl body (flat-shaded icosphere sculpting!)
    add_gem("Owl_Body", 0.24, (0, 0, 0.62), scale=(0.95, 0.85, 1.28), mat=diamond, parent=t3)
    add_gem("Owl_Chest", 0.16, (0, -0.14, 0.58), scale=(0.95, 0.55, 1.15), mat=diamond_core, parent=t3)
    # Folded faceted wings on left & right
    for side in (-1, 1):
        w = add_gem(f"Owl_Wing_{side}", 0.16, (side * 0.20, 0.04, 0.60), scale=(0.55, 0.92, 1.45), mat=diamond_core, parent=t3)
        w.rotation_euler = Euler((0.1, side * -0.18, 0))
        # Golden talons gripping branch
        add_cyl(f"Owl_Talon_{side}", 0.025, 0.02, 0.09, 8, (side * 0.10, -0.02, 0.36), mat=gold_bright, parent=t3)
    # Faceted owl head + ear tufts
    add_gem("Owl_Head", 0.19, (0, -0.02, 0.96), scale=(1.05, 0.95, 0.92), mat=diamond, parent=t3)
    for side in (-1, 1):
        ear = add_cyl(f"Owl_Ear_{side}", 0.055, 0.008, 0.16, 6, (side * 0.13, -0.01, 1.12), rot=(0, side * 0.35, 0), mat=diamond_core, parent=t3, smooth=False)
        # Glowing sapphire eyes framed in gold rings
        add_torus(f"Owl_EyeRing_{side}", 0.058, 0.012, 16, 6, (side * 0.075, -0.175, 0.98), rot=(math.pi / 2, 0, 0), mat=gold_bright, parent=t3)
        add_sphere(f"Owl_Eye_{side}", 0.046, (side * 0.075, -0.18, 0.98), mat=sapphire, parent=t3)
    # Golden beak & tiny royal coronet
    add_cyl("Owl_Beak", 0.042, 0.008, 0.09, 4, (0, -0.21, 0.91), rot=(math.pi * 0.62, 0, 0), mat=gold_bright, parent=t3, smooth=False)
    add_torus("Owl_Crown", 0.095, 0.016, 18, 8, (0, -0.01, 1.13), mat=gold_bright, parent=t3)
    add_gem("Owl_CrownGem", 0.032, (0, -0.10, 1.15), mat=ruby, parent=t3)

    # =========================================================================
    # 4. ENCHANTED GRAND HARP (Trophy_grand_harp) - Tall Gilded Concert Harp
    # =========================================================================
    t4 = make_empty("Trophy_grand_harp")
    # Pedestal feet & base soundbox plinth
    add_box("Harp_Base", (0.56, 0.36, 0.09), (0, 0, 0.045), bevel=0.02, mat=gold, parent=t4)
    add_box("Harp_BaseTop", (0.46, 0.28, 0.06), (0, 0, 0.11), bevel=0.015, mat=mahogany, parent=t4)
    # Tall fluted golden front pillar (left side X=-0.22)
    add_cyl("Harp_Pillar", 0.048, 0.038, 1.24, 14, (-0.22, 0, 0.74), mat=gold, parent=t4)
    add_sphere("Harp_PillarCap", 0.075, (-0.22, 0, 1.38), mat=gold_bright, parent=t4)
    add_star("Harp_PillarStar", 0.08, 0.032, 0.025, (-0.22, 0, 1.49), mat=sun_glow, parent=t4)
    # Slanted mahogany & gold soundboard (back/right)
    add_cyl("Harp_Soundboard", 0.10, 0.045, 1.12, 12, (0.14, 0, 0.60), rot=(0, -0.28, 0), mat=mahogany, parent=t4)
    add_cyl("Harp_SoundTrim", 0.03, 0.022, 1.10, 10, (0.09, 0, 0.60), rot=(0, -0.28, 0), mat=gold_bright, parent=t4)
    # Graceful curved S-arch harmonic neck connecting top of pillar to soundboard
    neck_pts = [
        (-0.22, 1.34), (-0.12, 1.36), (-0.02, 1.28), (0.08, 1.18), (0.19, 1.12), (0.28, 1.09)
    ]
    for i in range(len(neck_pts) - 1):
        x0, z0 = neck_pts[i]
        x1, z1 = neck_pts[i + 1]
        mx, mz = (x0 + x1) * 0.5, (z0 + z1) * 0.5
        dx, dz = x1 - x0, z1 - z0
        seg_len = math.hypot(dx, dz) + 0.03
        ang = math.atan2(dx, dz)
        add_cyl(f"Harp_Neck_{i}", 0.038, 0.034, seg_len, 12, (mx, 0, mz), rot=(0, ang, 0), mat=gold_bright, parent=t4)
    # Shimmering glowing golden harp strings!
    for i in range(9):
        t = (i + 1) / 10.0
        sx = -0.17 + t * 0.36
        top_z = 1.32 - t * 0.22
        bot_z = 0.14 + t * 0.54
        mid_z = (top_z + bot_z) * 0.5
        s_len = max(0.18, top_z - bot_z)
        add_cyl(f"Harp_String_{i}", 0.007, 0.007, s_len, 6, (sx, 0, mid_z), mat=string_glow, parent=t4)

    # =========================================================================
    # 5. ROYAL CROWN DISPLAY (Trophy_royal_crown) - Crown on Velvet Cushion
    # =========================================================================
    t5 = make_empty("Trophy_royal_crown")
    # Ornate display stand base
    add_cyl("Crown_Base", 0.38, 0.35, 0.08, 16, (0, 0, 0.04), mat=dark_marble, parent=t5)
    add_torus("Crown_BaseGold", 0.36, 0.022, 24, 8, (0, 0, 0.085), mat=gold, parent=t5)
    # Plump tufted crimson velvet pillow with 4 golden corner tassels
    add_box("Crown_Cushion", (0.48, 0.48, 0.18), (0, 0, 0.19), bevel=0.07, mat=velvet_crimson, parent=t5, smooth=True)
    for sx in (-0.23, 0.23):
        for sy in (-0.23, 0.23):
            add_sphere(f"Crown_Tassel_{sx:.1f}_{sy:.1f}", 0.045, (sx, sy, 0.16), mat=gold_bright, parent=t5)
    # Imperial Jeweled Crown (slightly animated gentle gleam/float group)
    crown_grp = make_empty("TrophyAnim_Crown", (0, 0, 0.31), parent=t5)
    add_cyl("Crown_Circlet", 0.22, 0.25, 0.14, 24, (0, 0, 0.07), mat=gold_bright, parent=crown_grp)
    add_torus("Crown_RimBot", 0.225, 0.02, 24, 8, (0, 0, 0.01), mat=gold, parent=crown_grp)
    add_torus("Crown_RimTop", 0.25, 0.018, 24, 8, (0, 0, 0.14), mat=gold, parent=crown_grp)
    # Velvet inner crown dome
    add_sphere("Crown_Cap", 0.21, (0, 0, 0.16), scale=(1, 1, 0.72), mat=velvet_purple, parent=crown_grp)
    # 8 fleur-de-lis spires & alternating ruby/sapphire/emerald gems around the circlet
    gem_mats = [ruby, sapphire, emerald, amethyst]
    for i in range(8):
        a = (i / 8.0) * math.tau
        gx, gy = math.cos(a) * 0.24, math.sin(a) * 0.24
        add_cyl(f"Crown_Spire_{i}", 0.032, 0.008, 0.13, 8, (gx, gy, 0.20), mat=gold_bright, parent=crown_grp)
        add_sphere(f"Crown_Pearl_{i}", 0.024, (gx, gy, 0.27), mat=silver, parent=crown_grp)
        add_gem(f"Crown_Gem_{i}", 0.034, (math.cos(a) * 0.245, math.sin(a) * 0.245, 0.075), scale=(1, 1, 1.25), mat=gem_mats[i % 4], parent=crown_grp)
    # Imperial crossed gold arches + sapphire orb & star finial
    add_torus("Crown_Arch1", 0.22, 0.018, 24, 8, (0, 0, 0.16), rot=(math.pi / 2, 0, 0), arc=math.pi, mat=gold_bright, parent=crown_grp)
    add_torus("Crown_Arch2", 0.22, 0.018, 24, 8, (0, 0, 0.16), rot=(math.pi / 2, 0, math.pi / 2), arc=math.pi, mat=gold_bright, parent=crown_grp)
    add_sphere("Crown_Orb", 0.055, (0, 0, 0.41), mat=sapphire, parent=crown_grp)
    add_star("Crown_TopStar", 0.075, 0.03, 0.025, (0, 0, 0.50), mat=sun_glow, parent=crown_grp)
    # Delicate golden showcase arch framing the crown
    add_torus("Crown_DomeRing", 0.36, 0.012, 24, 8, (0, 0, 0.10), mat=gold, parent=t5)
    add_torus("Crown_DomeArch1", 0.36, 0.010, 24, 8, (0, 0, 0.48), rot=(math.pi / 2, 0, math.pi / 4), arc=math.pi, mat=gold, parent=t5)
    add_torus("Crown_DomeArch2", 0.36, 0.010, 24, 8, (0, 0, 0.48), rot=(math.pi / 2, 0, -math.pi / 4), arc=math.pi, mat=gold, parent=t5)

    # =========================================================================
    # 6. STARLIGHT TELESCOPE (Trophy_starlight_telescope) - Brass & Mahogany
    # =========================================================================
    t6 = make_empty("Trophy_starlight_telescope")
    # 3 elegant mahogany & brass tripod legs grounded at Z=0
    for i in range(3):
        a = (i / 3.0) * math.tau + math.pi / 6
        lx, ly = math.cos(a) * 0.21, math.sin(a) * 0.21
        add_cyl(
            f"Tele_Leg_{i}", 0.026, 0.032, 0.78, 10,
            (lx, ly, 0.37),
            rot=(-math.sin(a) * 0.28, math.cos(a) * 0.28, 0),
            mat=mahogany,
            parent=t6,
        )
        add_cyl(f"Tele_Foot_{i}", 0.034, 0.026, 0.07, 10, (math.cos(a) * 0.31, math.sin(a) * 0.31, 0.035), mat=brass, parent=t6)
    # Central brass tripod hub & altitude yoke
    add_cyl("Tele_Hub", 0.085, 0.075, 0.12, 16, (0, 0, 0.74), mat=brass, parent=t6)
    add_cyl("Tele_Yoke", 0.04, 0.04, 0.18, 12, (0, 0, 0.86), mat=gold, parent=t6)
    # Tilted multi-section brass & mahogany telescope optical tube
    tube_grp = make_empty("Tele_TubePivot", (0, 0, 0.96), parent=t6)
    tube_grp.rotation_euler = Euler((0.46, 0, 0.35))
    add_cyl("Tele_MainTube", 0.095, 0.072, 0.68, 20, (0, 0, 0), rot=(math.pi / 2, 0, 0), mat=mahogany, parent=tube_grp)
    add_cyl("Tele_FrontDew", 0.112, 0.105, 0.24, 20, (0, -0.44, 0), rot=(math.pi / 2, 0, 0), mat=gold_bright, parent=tube_grp)
    add_cyl("Tele_LensGlow", 0.092, 0.092, 0.03, 20, (0, -0.55, 0), rot=(math.pi / 2, 0, 0), mat=arcane_glow, parent=tube_grp)
    for ry in (-0.30, 0.0, 0.30):
        add_torus(f"Tele_Band_{ry:.1f}", 0.092, 0.015, 20, 8, (0, ry, 0), rot=(math.pi / 2, 0, 0), mat=gold, parent=tube_grp)
    add_cyl("Tele_EyepieceTube", 0.045, 0.035, 0.22, 16, (0, 0.43, 0), rot=(math.pi / 2, 0, 0), mat=brass, parent=tube_grp)
    add_cyl("Tele_EyepieceCup", 0.052, 0.042, 0.06, 16, (0, 0.55, 0), rot=(math.pi / 2, 0, 0), mat=gold_bright, parent=tube_grp)
    # Mini brass star-finder scope mounted on top
    add_cyl("Tele_Finder", 0.025, 0.022, 0.32, 12, (0, -0.05, 0.14), rot=(math.pi / 2, 0, 0), mat=gold, parent=tube_grp)
    add_cyl("Tele_FinderPost1", 0.012, 0.012, 0.08, 8, (0, -0.14, 0.10), mat=brass, parent=tube_grp)
    add_cyl("Tele_FinderPost2", 0.012, 0.012, 0.08, 8, (0, 0.06, 0.10), mat=brass, parent=tube_grp)

    # =========================================================================
    # 7. PHOENIX FEATHER BELL JAR (Trophy_phoenix_feather) - Glowing Levitating Feather
    # =========================================================================
    t7 = make_empty("Trophy_phoenix_feather")
    # Ornate dark-marble & gold filigree bell-jar base
    add_cyl("Phx_Base1", 0.35, 0.33, 0.09, 20, (0, 0, 0.045), mat=dark_marble, parent=t7)
    add_torus("Phx_BaseRim", 0.34, 0.022, 24, 8, (0, 0, 0.095), mat=gold_bright, parent=t7)
    add_cyl("Phx_InnerPad", 0.28, 0.28, 0.03, 20, (0, 0, 0.105), mat=velvet_crimson, parent=t7)
    # 6 golden filigree cage ribs arching up to a crown finial
    for i in range(6):
        a = (i / 6.0) * math.tau
        add_cyl(f"Phx_Rib_{i}", 0.014, 0.014, 0.72, 8, (math.cos(a) * 0.29, math.sin(a) * 0.29, 0.46), mat=gold, parent=t7)
    add_torus("Phx_MidRing", 0.29, 0.016, 24, 8, (0, 0, 0.82), mat=gold_bright, parent=t7)
    for i in range(3):
        a = (i / 3.0) * math.tau
        add_torus(f"Phx_Arch_{i}", 0.29, 0.014, 24, 8, (0, 0, 0.82), rot=(math.pi / 2, 0, a), arc=math.pi, mat=gold_bright, parent=t7)
    add_sphere("Phx_FinialOrb", 0.055, (0, 0, 1.15), mat=ruby, parent=t7)
    add_star("Phx_FinialStar", 0.075, 0.03, 0.025, (0, 0, 1.25), mat=fire_tip, parent=t7)
    # Subtle glass bell jar cylinder
    add_cyl("Phx_Glass", 0.275, 0.275, 0.72, 20, (0, 0, 0.46), mat=glass_dome, parent=t7)

    # Levitating glowing Phoenix Feather inside!
    feather_grp = make_empty("TrophyAnim_Feather", (0, 0, 0.56), parent=t7)
    add_cyl("Phx_Quill", 0.016, 0.008, 0.58, 10, (0, 0, 0), rot=(0.12, 0.08, 0), mat=gold_bright, parent=feather_grp)
    # Layered fiery plume vanes tapering smoothly
    plume_specs = [
        (0.0, -0.14, 0.06, 0.14, fire_glow),
        (0.0, -0.02, 0.11, 0.18, fire_glow),
        (0.0, 0.10, 0.12, 0.18, fire_tip),
        (0.0, 0.21, 0.085, 0.15, fire_tip),
    ]
    for idx, (px, pz, w, h, fmat) in enumerate(plume_specs):
        add_gem(f"Phx_Plume_{idx}", w, (px, 0, pz), scale=(1.15, 0.28, h / max(w, 0.01)), mat=fmat, parent=feather_grp)
    # Glowing ruby eye-spot at center of feather
    add_gem("Phx_EyeSpot", 0.052, (0, -0.02, 0.14), scale=(0.9, 0.5, 1.4), mat=ruby, parent=feather_grp)

    # =========================================================================
    # 8. ANCIENT SPELLBOOK LECTERN (Trophy_ancient_grimoire) - Floating Open Grimoire
    # =========================================================================
    t8 = make_empty("Trophy_ancient_grimoire")
    # Carved dark-oak & gold wizard lectern
    add_box("Grim_Base", (0.54, 0.46, 0.09), (0, 0, 0.045), bevel=0.02, mat=dark_oak, parent=t8)
    add_box("Grim_BaseTrim", (0.46, 0.38, 0.04), (0, 0, 0.105), bevel=0.01, mat=gold, parent=t8)
    add_cyl("Grim_Pillar", 0.11, 0.085, 0.68, 12, (0, 0, 0.46), mat=dark_oak, parent=t8)
    add_torus("Grim_Collar", 0.115, 0.022, 16, 8, (0, 0, 0.48), mat=gold, parent=t8)
    # Slanted reading desk ledge
    add_box("Grim_Desk", (0.64, 0.46, 0.055), (0, 0, 0.84), rot=(0.32, 0, 0), bevel=0.015, mat=mahogany, parent=t8)
    add_box("Grim_DeskLip", (0.64, 0.05, 0.06), (0, -0.21, 0.78), rot=(0.32, 0, 0), bevel=0.01, mat=gold, parent=t8)
    # Floating open glowing Spellbook hovering above the lectern!
    book_grp = make_empty("TrophyAnim_Grimoire", (0, 0, 1.08), parent=t8)
    book_grp.rotation_euler = Euler((0.28, 0, 0))
    # Spine + open royal purple leather covers + glowing parchment pages
    add_box("Grim_Spine", (0.08, 0.36, 0.05), (0, 0, -0.02), bevel=0.01, mat=gold_bright, parent=book_grp)
    for side in (-1, 1):
        add_box(f"Grim_Cover_{side}", (0.28, 0.38, 0.03), (side * 0.16, 0, 0.01), rot=(0, side * -0.22, 0), bevel=0.008, mat=velvet_purple, parent=book_grp)
        add_box(f"Grim_Page_{side}", (0.25, 0.34, 0.045), (side * 0.15, 0, 0.04), rot=(0, side * -0.22, 0), bevel=0.008, mat=parchment, parent=book_grp)
    # Floating arcane rune crystal & glowing magic ring above the open pages
    add_gem("Grim_RuneCrystal", 0.065, (0, 0, 0.24), scale=(0.85, 0.85, 1.4), mat=arcane_glow, parent=book_grp)
    add_torus("Grim_RuneRing", 0.18, 0.010, 24, 6, (0, 0, 0.22), mat=arcane_glow, parent=book_grp)

    # =========================================================================
    # 9. EMERALD DRAGON EGG (Trophy_dragon_egg) - Jeweled Dragon Egg in Gold Claws
    # =========================================================================
    t9 = make_empty("Trophy_dragon_egg")
    # Ornate obsidian & gold chalice nest
    add_cyl("Egg_Base", 0.34, 0.30, 0.09, 12, (0, 0, 0.045), mat=dark_marble, parent=t9, smooth=False)
    add_torus("Egg_BaseRing", 0.31, 0.022, 24, 8, (0, 0, 0.095), mat=gold_bright, parent=t9)
    add_cyl("Egg_Cup", 0.14, 0.24, 0.20, 16, (0, 0, 0.20), mat=gold, parent=t9)
    # 4 sculpted golden dragon claws cradling the egg
    for i in range(4):
        a = (i / 4.0) * math.tau + math.pi / 4
        add_cyl(
            f"Egg_Claw_{i}", 0.038, 0.014, 0.38, 8,
            (math.cos(a) * 0.23, math.sin(a) * 0.23, 0.42),
            rot=(math.sin(a) * 0.24, -math.cos(a) * 0.24, 0),
            mat=gold_bright,
            parent=t9,
        )
    # Faceted shimmering Emerald Dragon Egg with golden filigree bands!
    egg_grp = make_empty("TrophyAnim_Egg", (0, 0, 0.56), parent=t9)
    add_gem("Egg_Core", 0.25, (0, 0, 0), scale=(0.92, 0.92, 1.32), mat=emerald, parent=egg_grp)
    add_torus("Egg_Band1", 0.235, 0.016, 24, 8, (0, 0, -0.02), mat=gold_bright, parent=egg_grp)
    add_torus("Egg_Band2", 0.195, 0.014, 24, 8, (0, 0, 0.14), mat=gold_bright, parent=egg_grp)
    for i in range(6):
        a = (i / 6.0) * math.tau
        add_gem(f"Egg_ScaleGem_{i}", 0.032, (math.cos(a) * 0.22, math.sin(a) * 0.22, 0.06), mat=sun_glow, parent=egg_grp)

    # =========================================================================
    # 10. TROPHY & LUXURY MARKET STALL (Market_stall_trophy)
    # =========================================================================
    st = make_empty("Market_stall_trophy")
    wood_dark = make_mat("StallMahogany", (0.26, 0.12, 0.08), roughness=0.42)
    wood_main = make_mat("StallWarmWood", (0.44, 0.24, 0.13), roughness=0.48)
    glow_warm = make_mat("StallLanternGlow", (1.0, 0.90, 0.52), roughness=0.2, emission=(1.0, 0.80, 0.30), emission_strength=2.2)

    add_box("TStall_Base", (2.42, 1.24, 0.14), (0, 0, 0.07), bevel=0.02, mat=dark_marble, parent=st)
    add_box("TStall_CounterBody", (2.26, 1.06, 0.72), (0, 0.04, 0.48), bevel=0.02, mat=wood_dark, parent=st)
    for px in (-0.72, 0.0, 0.72):
        add_box(f"TStall_Panel_{px:.1f}", (0.60, 0.06, 0.56), (px, -0.50, 0.48), bevel=0.015, mat=velvet_navy, parent=st)
        add_box(f"TStall_PanelTrim_{px:.1f}", (0.64, 0.04, 0.60), (px, -0.49, 0.48), bevel=0.01, mat=gold, parent=st)
    add_box("TStall_CounterTop", (2.52, 1.32, 0.10), (0, -0.04, 0.89), bevel=0.025, mat=dark_marble, parent=st)
    add_box("TStall_ClothTop", (1.18, 1.34, 0.025), (0, -0.05, 0.945), bevel=0.008, mat=velvet_crimson, parent=st)
    add_box("TStall_ClothFront", (1.18, 0.03, 0.36), (0, -0.70, 0.78), bevel=0.008, mat=velvet_crimson, parent=st)
    add_box("TStall_ClothTrim", (1.22, 0.035, 0.04), (0, -0.70, 0.61), bevel=0.005, mat=gold_bright, parent=st)

    for i, (px, py) in enumerate([(-1.12, -0.52), (1.12, -0.52), (-1.12, 0.54), (1.12, 0.54)]):
        h = 2.18 if py < 0 else 2.46
        add_box(f"TStall_Post_{i}", (0.11, 0.11, h), (px, py, h / 2.0), bevel=0.02, mat=wood_dark, parent=st)
    add_box("TStall_BackRail", (2.34, 0.08, 0.10), (0, 0.54, 2.38), bevel=0.015, mat=gold, parent=st)
    add_box("TStall_FrontRail", (2.34, 0.08, 0.10), (0, -0.52, 2.12), bevel=0.015, mat=gold, parent=st)
    add_box("TStall_BackShelf", (2.14, 0.30, 0.06), (0, 0.44, 1.42), bevel=0.015, mat=wood_main, parent=st)

    # Royal Navy & Gold striped sloped awning
    num_stripes = 7
    total_w = 2.74
    stripe_w = total_w / num_stripes
    for i in range(num_stripes):
        sx = -total_w / 2.0 + (i + 0.5) * stripe_w
        smat = velvet_navy if i % 2 == 0 else gold_bright
        add_box(f"TStall_Canopy_{i}", (stripe_w - 0.005, 1.66, 0.08), (sx, -0.02, 2.38), rot=(0.24, 0, 0), bevel=0.012, mat=smat, parent=st)
        add_box(f"TStall_Valance_{i}", (stripe_w - 0.015, 0.06, 0.22), (sx, -0.82, 2.08), bevel=0.018, mat=smat, parent=st)
        add_cyl(f"TStall_Scallop_{i}", stripe_w * 0.44, stripe_w * 0.44, 0.055, 12, (sx, -0.82, 1.98), rot=(math.pi / 2, 0, 0), mat=smat, parent=st)

    # Hanging golden lantern + gold finial orbs
    add_box("TStall_LanternArm", (0.28, 0.05, 0.05), (1.24, -0.52, 1.96), bevel=0.01, mat=gold, parent=st)
    add_cyl("TStall_LanternCap", 0.11, 0.04, 0.07, 8, (1.35, -0.52, 1.88), mat=gold, parent=st)
    add_cyl("TStall_LanternGlow", 0.085, 0.085, 0.16, 10, (1.35, -0.52, 1.77), mat=glow_warm, parent=st)
    add_cyl("TStall_LanternBase", 0.09, 0.10, 0.04, 8, (1.35, -0.52, 1.67), mat=gold, parent=st)
    for side, px in (("L", -1.12), ("R", 1.12)):
        add_sphere(f"TStall_Finial_{side}", 0.095, (px, -0.52, 2.25), mat=gold_bright, parent=st)

    out_path = os.path.join(OUT_DIR, "trophy_pack.glb")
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
    build_all()
