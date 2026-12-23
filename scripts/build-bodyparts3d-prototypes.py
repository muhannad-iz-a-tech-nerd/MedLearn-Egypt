from pathlib import Path
import trimesh

root = Path.cwd()
source_dir = root / "third_party/bodyparts3d/extracted/partof_BP3D_4.0_obj_99"
mapping_file = root / "third_party/bodyparts3d/partof_element_parts.txt"
output_dir = root / "public/assets/biology/3d"
output_dir.mkdir(parents=True, exist_ok=True)

targets = {
    "heart": "FMA7088",
    "stomach": "FMA7148",
    "nervous-system": "FMA7157",
    "urinary-system": "FMA7159",
    "liver": "FMA7197",
    "pancreas": "FMA7198",
    "right-kidney": "FMA7204",
    "left-kidney": "FMA7205",
    "right-lung": "FMA7309",
    "left-lung": "FMA7310",
    "urinary-bladder": "FMA15900",
    "brain": "FMA50801",
}

elements = {key: [] for key in targets}
with mapping_file.open("r", encoding="utf-8") as handle:
    for line in handle:
        parts = line.rstrip("\n").split("\t")
        if len(parts) != 3:
            continue
        fma, _name, element_id = parts
        for name, target_fma in targets.items():
            if fma == target_fma:
                elements[name].append(element_id)

for name, element_ids in elements.items():
    meshes = []
    for element_id in dict.fromkeys(element_ids):
        path = source_dir / f"{element_id}.obj"
        if not path.exists():
            continue
        try:
            loaded = trimesh.load(path, process=True)
            if isinstance(loaded, trimesh.Scene):
                for geometry in loaded.geometry.values():
                    meshes.append(geometry)
            else:
                meshes.append(loaded)
        except Exception as error:
            print(f"skip {element_id}: {error}")

    if not meshes:
        print(f"missing meshes: {name}")
        continue

    combined = trimesh.util.concatenate(meshes)
    combined.remove_unreferenced_vertices()
    combined.merge_vertices()
    combined.export(output_dir / f"{name}.glb", file_type="glb")
    print(f"{name}: {len(meshes)} meshes, {combined.vertices.shape[0]} vertices")
