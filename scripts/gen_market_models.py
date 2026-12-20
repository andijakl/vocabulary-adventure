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


def build_stall(
    root_name,
    stripe_a_col,
    stripe_b_col,
    cloth_col,
    accent_col,
    wood_main,
    wood_dark,
    gold_mat,
    glow_warm,
    extra_fn=None,
):
    """
    Build a cozy storybook market stall centered at origin, grounded at Z=0,
    with front counter facing -Y in Blender (which exports to +Z in glTF/Three.js).
    Wait: Blender +Y -> glTF -Z, Blender -Y -> glTF +Z!
    So putting the front counter at -Y (and awning sloping down toward -Y)
    makes the stall face +Z in Three.js!
    """
    root = make_empty(root_name)

    mat_a = make_mat(f"{root_name}_StripeA", stripe_a_col, roughness=0.68)
    mat_b = make_mat(f"{root_name}_StripeB", stripe_b_col, roughness=0.68)
    mat_cloth = make_mat(f"{root_name}_Cloth", cloth_col, roughness=0.75)
    mat_accent = make_mat(f"{root_name}_Accent", accent_col, roughness=0.45)

    # Sturdy wooden base plinth & front counter body
    # Width X = 2.4, Depth Y = 1.25, Counter height Z = 0.88
    add_mesh_box(f"{root_name}_Base", (2.42, 1.24, 0.14), (0, 0, 0.07), bevel=0.02, mat=wood_dark, parent=root)
    add_mesh_box(f"{root_name}_CounterBody", (2.26, 1.06, 0.72), (0, 0.04, 0.48), bevel=0.02, mat=wood_main, parent=root)

    # Decorative front wooden panels (facing -Y -> +Z in Three.js)
    for px in (-0.72, 0.0, 0.72):
        add_mesh_box(
            f"{root_name}_FrontPanel_{px:.1f}",
            (0.60, 0.06, 0.56),
            (px, -0.50, 0.48),
            bevel=0.015,
            mat=wood_dark,
            parent=root,
        )

    # Counter tabletop with generous front overhang
    add_mesh_box(f"{root_name}_CounterTop", (2.52, 1.32, 0.10), (0, -0.04, 0.89), bevel=0.025, mat=wood_dark, parent=root)

    # Colorful cloth runner draped over front center of counter
    add_mesh_box(f"{root_name}_ClothTop", (1.15, 1.34, 0.025), (0, -0.05, 0.945), bevel=0.008, mat=mat_cloth, parent=root)
    add_mesh_box(f"{root_name}_ClothFront", (1.15, 0.03, 0.34), (0, -0.70, 0.78), bevel=0.008, mat=mat_cloth, parent=root)

    # Four sturdy vertical corner posts supporting the canopy
    post_positions = [(-1.12, -0.52), (1.12, -0.52), (-1.12, 0.54), (1.12, 0.54)]
    for i, (px, py) in enumerate(post_positions):
        h = 2.18 if py < 0 else 2.46
        add_mesh_box(f"{root_name}_Post_{i}", (0.11, 0.11, h), (px, py, h / 2.0), bevel=0.02, mat=wood_dark, parent=root)

    # Back wooden support bar & display shelf
    add_mesh_box(f"{root_name}_BackRail", (2.34, 0.08, 0.10), (0, 0.54, 2.38), bevel=0.015, mat=wood_dark, parent=root)
    add_mesh_box(f"{root_name}_FrontRail", (2.34, 0.08, 0.10), (0, -0.52, 2.12), bevel=0.015, mat=wood_dark, parent=root)
    add_mesh_box(f"{root_name}_BackShelf", (2.14, 0.30, 0.06), (0, 0.44, 1.42), bevel=0.015, mat=wood_main, parent=root)

    # Striped sloped canopy roof (7 alternating stripes across X = -1.35..+1.35)
    # Slopes downward from back (+Y, Z=2.56) to front (-Y, Z=2.16) -> tilt around X by +0.24 rad
    num_stripes = 7
    total_w = 2.74
    stripe_w = total_w / num_stripes
    canopy_depth = 1.66
    tilt_x = 0.24
    for i in range(num_stripes):
        sx = -total_w / 2.0 + (i + 0.5) * stripe_w
        smat = mat_a if i % 2 == 0 else mat_b
        add_mesh_box(
            f"{root_name}_CanopyStripe_{i}",
            (stripe_w - 0.005, canopy_depth, 0.08),
            (sx, -0.02, 2.38),
            rot=(tilt_x, 0, 0),
            bevel=0.012,
            mat=smat,
            parent=root,
        )
        # Scalloped front valance flap hanging at front edge of each stripe
        add_mesh_box(
            f"{root_name}_Valance_{i}",
            (stripe_w - 0.015, 0.06, 0.22),
            (sx, -0.82, 2.08),
            bevel=0.018,
            mat=smat,
            parent=root,
        )
        add_mesh_cyl(
            f"{root_name}_Scallop_{i}",
            stripe_w * 0.44,
            stripe_w * 0.44,
            0.055,
            12,
            (sx, -0.82, 1.98),
            rot=(math.pi / 2, 0, 0),
            mat=smat,
            parent=root,
        )

    # Warm hanging lantern on the right front post
    add_mesh_box(f"{root_name}_LanternArm", (0.28, 0.05, 0.05), (1.24, -0.52, 1.96), bevel=0.01, mat=wood_dark, parent=root)
    add_mesh_cyl(f"{root_name}_LanternCap", 0.11, 0.04, 0.07, 8, (1.35, -0.52, 1.88), mat=wood_dark, parent=root)
    add_mesh_cyl(f"{root_name}_LanternGlow", 0.085, 0.085, 0.16, 10, (1.35, -0.52, 1.77), mat=glow_warm, parent=root)
    add_mesh_cyl(f"{root_name}_LanternBase", 0.09, 0.10, 0.04, 8, (1.35, -0.52, 1.67), mat=wood_dark, parent=root)

    # Gold finial orbs on top of front posts
    for side, px in (("L", -1.12), ("R", 1.12)):
        add_mesh_sphere(f"{root_name}_Finial_{side}", 0.08, (px, -0.52, 2.24), mat=gold_mat, parent=root)

    if extra_fn:
        extra_fn(root, mat_accent, wood_main, wood_dark, gold_mat, glow_warm)

    return root


def add_monster_stall_props(root, mat_accent, wood_main, wood_dark, gold_mat, glow_warm):
    # Wooden monster crate on left side of counter + golden coin stacks on right!
    add_mesh_box("MStall_Crate", (0.52, 0.46, 0.36), (-0.78, -0.06, 1.12), rot=(0, 0, 0.15), bevel=0.02, mat=wood_main, parent=root)
    # Coin stacks (3 neat stacks of gold coins)
    for idx, (cx, cy, h) in enumerate([(0.72, -0.18, 0.18), (0.86, -0.06, 0.12), (0.64, -0.02, 0.09)]):
        add_mesh_cyl(f"MStall_Coins_{idx}", 0.075, 0.075, h, 14, (cx, cy, 0.94 + h / 2.0), mat=gold_mat, parent=root)
    # Glowing potion bottle on back shelf
    potion_mat = make_mat("MStall_Potion", (0.28, 0.92, 0.72), roughness=0.2, emission=(0.2, 0.9, 0.65), emission_strength=0.9)
    add_mesh_sphere("MStall_PotionBody", 0.11, (-0.55, 0.44, 1.56), mat=potion_mat, parent=root)
    add_mesh_cyl("MStall_PotionNeck", 0.04, 0.045, 0.10, 10, (-0.55, 0.44, 1.69), mat=wood_dark, parent=root)


def add_home_stall_props(root, mat_accent, wood_main, wood_dark, gold_mat, glow_warm):
    # Plush royal pillow & golden candlestick on counter + decorative vases on shelf
    pillow_mat = make_mat("HStall_Pillow", (0.72, 0.36, 0.95), roughness=0.8)
    add_mesh_box("HStall_Pillow", (0.38, 0.34, 0.14), (-0.76, -0.12, 1.02), rot=(0.12, 0, 0.2), bevel=0.06, mat=pillow_mat, parent=root)
    add_mesh_cyl("HStall_CandleBase", 0.07, 0.05, 0.14, 12, (0.82, -0.16, 1.01), mat=gold_mat, parent=root)
    add_mesh_cyl("HStall_CandleFlame", 0.035, 0.01, 0.08, 10, (0.82, -0.16, 1.13), mat=glow_warm, parent=root)
    # Shelf ceramic vase
    add_mesh_cyl("HStall_Vase", 0.09, 0.06, 0.24, 12, (0.55, 0.44, 1.57), mat=mat_accent, parent=root)


def add_garden_stall_props(root, mat_accent, wood_main, wood_dark, gold_mat, glow_warm):
    # Front wooden flower boxes with colorful blooms + terracotta pots
    terra_mat = make_mat("GStall_Terra", (0.76, 0.38, 0.22), roughness=0.72)
    leaf_mat = make_mat("GStall_Leaf", (0.24, 0.68, 0.32), roughness=0.65)
    bloom_a = make_mat("GStall_BloomA", (1.0, 0.48, 0.56), roughness=0.5)
    bloom_b = make_mat("GStall_BloomB", (1.0, 0.84, 0.26), roughness=0.5)
    for i, px in enumerate((-0.78, 0.78)):
        add_mesh_cyl(f"GStall_Pot_{i}", 0.09, 0.12, 0.18, 12, (px, -0.14, 1.03), mat=terra_mat, parent=root)
        add_mesh_sphere(f"GStall_Leaf_{i}", 0.14, (px, -0.14, 1.18), scale=(1.1, 1.1, 0.75), mat=leaf_mat, parent=root)
        add_mesh_sphere(f"GStall_Flower_{i}", 0.075, (px, -0.14, 1.28), mat=(bloom_a if i == 0 else bloom_b), parent=root)
    # Little watering can on back shelf
    can_mat = make_mat("GStall_Can", (0.30, 0.76, 0.90), roughness=0.35, metallic=0.35)
    add_mesh_cyl("GStall_CanBody", 0.10, 0.09, 0.20, 12, (-0.5, 0.44, 1.55), mat=can_mat, parent=root)


def add_school_stall_props(root, mat_accent, wood_main, wood_dark, gold_mat, glow_warm):
    # Stack of colorful spellbooks on left of counter + gleaming brass bell on right
    book_cols = [(0.86, 0.26, 0.34), (0.22, 0.56, 0.90), (0.28, 0.76, 0.48)]
    for i, col in enumerate(book_cols):
        bmat = make_mat(f"SStall_Book_{i}", col, roughness=0.6)
        add_mesh_box(
            f"SStall_Book_{i}",
            (0.34, 0.26, 0.075),
            (-0.78, -0.10, 0.98 + i * 0.078),
            rot=(0, 0, 0.12 * (i - 1)),
            bevel=0.01,
            mat=bmat,
            parent=root,
        )
    # Brass school bell on counter
    add_mesh_cyl("SStall_Bell", 0.085, 0.04, 0.13, 12, (0.78, -0.14, 1.01), mat=gold_mat, parent=root)
    add_mesh_sphere("SStall_BellTop", 0.035, (0.78, -0.14, 1.10), mat=gold_mat, parent=root)


def build_market_hedge():
    root = make_empty("Market_hedge")
    leaf_dark = make_mat("Hedge_Dark", (0.18, 0.52, 0.24), roughness=0.82)
    leaf_light = make_mat("Hedge_Light", (0.28, 0.68, 0.34), roughness=0.78)
    blossom = make_mat("Hedge_Blossom", (1.0, 0.85, 0.42), roughness=0.45, emission=(1.0, 0.82, 0.35), emission_strength=0.35)

    add_mesh_box("Hedge_Core", (2.1, 0.76, 0.82), (0, 0, 0.41), bevel=0.22, mat=leaf_dark, parent=root)
    for i, (px, py, pz, r) in enumerate([
        (-0.78, 0.08, 0.62, 0.38),
        (-0.22, -0.06, 0.72, 0.42),
        (0.32, 0.06, 0.70, 0.40),
        (0.80, -0.04, 0.60, 0.36),
    ]):
        add_mesh_sphere(f"Hedge_Puff_{i}", r, (px, py, pz), scale=(1.1, 0.92, 0.85), mat=leaf_light, parent=root)
    for i, (fx, fy, fz) in enumerate([(-0.62, -0.34, 0.56), (0.04, -0.36, 0.68), (0.64, -0.32, 0.54)]):
        add_mesh_sphere(f"Hedge_Bloom_{i}", 0.065, (fx, fy, fz), mat=blossom, parent=root)
    return root


def build_lantern_post(gold_mat, glow_warm):
    root = make_empty("Market_lantern_post")
    iron = make_mat("Post_Iron", (0.16, 0.17, 0.24), roughness=0.45, metallic=0.65)
    add_mesh_cyl("Post_Base", 0.22, 0.14, 0.26, 10, (0, 0, 0.13), mat=iron, parent=root)
    add_mesh_cyl("Post_Pole", 0.065, 0.05, 2.55, 10, (0, 0, 1.48), mat=iron, parent=root)
    add_mesh_box("Post_CrossArm", (0.48, 0.06, 0.06), (0, 0, 2.68), bevel=0.01, mat=iron, parent=root)
    add_mesh_cyl("Post_LanternGlass", 0.14, 0.11, 0.28, 8, (0, 0, 2.90), mat=glow_warm, parent=root)
    add_mesh_cyl("Post_LanternRoof", 0.20, 0.03, 0.16, 8, (0, 0, 3.12), mat=iron, parent=root)
    add_mesh_sphere("Post_Tip", 0.055, (0, 0, 3.22), mat=gold_mat, parent=root)
    return root


def main():
    clear_scene()

    wood_main = make_mat("Market_WoodMain", (0.58, 0.36, 0.20), roughness=0.72)
    wood_dark = make_mat("Market_WoodDark", (0.36, 0.21, 0.12), roughness=0.68)
    gold_mat = make_mat("Market_Gold", (0.98, 0.80, 0.26), roughness=0.28, metallic=0.72)
    glow_warm = make_mat("Market_GlowWarm", (1.0, 0.92, 0.65), roughness=0.2, emission=(1.0, 0.85, 0.42), emission_strength=1.8)

    build_stall(
        "Market_stall_monsters",
        stripe_a_col=(0.16, 0.72, 0.54),
        stripe_b_col=(0.98, 0.95, 0.86),
        cloth_col=(0.18, 0.76, 0.56),
        accent_col=(0.42, 0.92, 0.72),
        wood_main=wood_main,
        wood_dark=wood_dark,
        gold_mat=gold_mat,
        glow_warm=glow_warm,
        extra_fn=add_monster_stall_props,
    )

    build_stall(
        "Market_stall_home",
        stripe_a_col=(0.48, 0.24, 0.86),
        stripe_b_col=(0.98, 0.82, 0.30),
        cloth_col=(0.56, 0.30, 0.90),
        accent_col=(0.95, 0.55, 0.78),
        wood_main=wood_main,
        wood_dark=wood_dark,
        gold_mat=gold_mat,
        glow_warm=glow_warm,
        extra_fn=add_home_stall_props,
    )

    build_stall(
        "Market_stall_garden",
        stripe_a_col=(0.96, 0.44, 0.26),
        stripe_b_col=(0.98, 0.95, 0.86),
        cloth_col=(0.94, 0.52, 0.28),
        accent_col=(0.30, 0.78, 0.42),
        wood_main=wood_main,
        wood_dark=wood_dark,
        gold_mat=gold_mat,
        glow_warm=glow_warm,
        extra_fn=add_garden_stall_props,
    )

    build_stall(
        "Market_stall_school",
        stripe_a_col=(0.18, 0.48, 0.88),
        stripe_b_col=(0.98, 0.84, 0.32),
        cloth_col=(0.22, 0.54, 0.92),
        accent_col=(0.96, 0.78, 0.28),
        wood_main=wood_main,
        wood_dark=wood_dark,
        gold_mat=gold_mat,
        glow_warm=glow_warm,
        extra_fn=add_school_stall_props,
    )

    build_market_hedge()
    build_lantern_post(gold_mat, glow_warm)

    out_path = os.path.join(OUT_DIR, "market_pack.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_lights=False,
        export_image_format="WEBP",
        export_image_quality=85,
    )
    print(f"Exported {out_path}")


if __name__ == "__main__":
    main()
