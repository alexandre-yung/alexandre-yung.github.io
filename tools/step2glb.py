"""STEP -> GLB allégé : tessellation OCC (cascadio), décimation quadrique, export maillage seul.

Usage : python step2glb.py in.step out.glb [cible_triangles]
Le GLB ne contient que des triangles (pas de B-rep, pas d'arêtes paramétriques, pas de noms d'origine).
"""
import sys, os, tempfile
import numpy as np
import cascadio, trimesh

src, dst = sys.argv[1], sys.argv[2]
target = int(sys.argv[3]) if len(sys.argv) > 3 else 40000

with tempfile.TemporaryDirectory() as tmp:
    raw = os.path.join(tmp, "raw.glb")
    # tessellation assez fine : la décimation fera le reste
    cascadio.step_to_glb(src, raw, 0.05, 0.3)
    scene = trimesh.load(raw, force="scene")

# Aplatit la scène (transformations appliquées) en conservant la couleur de chaque corps
parts = []
for node in scene.graph.nodes_geometry:
    tf, gname = scene.graph[node]
    g = scene.geometry[gname].copy()
    g.apply_transform(tf)
    color = None
    try:
        color = g.visual.material.baseColorFactor
    except Exception:
        pass
    if color is None:
        try:
            color = g.visual.main_color
        except Exception:
            color = None
    parts.append((g, color))

total = sum(len(g.faces) for g, _ in parts)
print(f"{os.path.basename(src)}: {len(parts)} corps, {total} triangles bruts")

out = trimesh.Scene()
kept = 0
for i, (g, color) in enumerate(parts):
    g.merge_vertices()
    share = max(200, int(target * len(g.faces) / max(total, 1)))
    if len(g.faces) > share:
        g = g.simplify_quadric_decimation(face_count=share)
    g.remove_unreferenced_vertices()
    c = np.array(color if color is not None else [185, 192, 202, 255], dtype=float)
    if c.max() <= 1.0:
        c = c * 255
    c = c.astype(np.uint8)
    g.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(
        baseColorFactor=c, metallicFactor=0.15, roughnessFactor=0.55))
    kept += len(g.faces)
    out.add_geometry(g, geom_name=f"part{i}", node_name=f"part{i}")

out.metadata = {}
with open(dst, "wb") as f:
    f.write(out.export(file_type="glb"))
print(f"  -> {os.path.basename(dst)}: {kept} triangles, {os.path.getsize(dst)/1e6:.2f} Mo")
