#!/usr/bin/env python3
"""Download approved CC0 Poly Haven PBR maps into the Carvahall repo."""
import hashlib, json, os, pathlib, urllib.request

ROOT = pathlib.Path("assets/polyhaven")
UA = "ALAGAESIA-Carvahall-AssetImporter/1.0 (https://github.com/eitaluis/CARVAHALL)"
ASSETS = {
    "rough_wood": ["diffuse", "rough", "normal"],
    "roof_planks": ["diffuse", "rough", "normal"],
    "riet_01": ["diffuse", "rough", "normal"],
    "dirt": ["diffuse", "rough", "normal"],
    "dry_ground_01": ["diffuse", "rough", "normal"],
    "rock_ground": ["diffuse", "rough", "normal"],
    "rock_face": ["diffuse", "rough", "normal"],
}

def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))

def flatten(node, path=()):
    if isinstance(node, dict):
        if isinstance(node.get("url"), str):
            yield path, node
        for key, value in node.items():
            if isinstance(value, (dict, list)):
                yield from flatten(value, path + (str(key).lower(),))
    elif isinstance(node, list):
        for i, value in enumerate(node):
            yield from flatten(value, path + (str(i),))

def pick_file(tree, kind):
    candidates = []
    for path, leaf in flatten(tree):
        p = "/".join(path)
        if "2k" not in p or "jpg" not in p:
            continue
        if kind == "diffuse" and not any(x in p for x in ("diffuse", "diff")):
            continue
        if kind == "rough" and not any(x in p for x in ("rough",)):
            continue
        if kind == "normal" and not any(x in p for x in ("nor_gl", "normal_gl", "normal (gl)")):
            continue
        candidates.append((path, leaf))
    if not candidates:
        return None
    candidates.sort(key=lambda item: (len(item[0]), "/".join(item[0])))
    return candidates[0]

def main():
    manifest = {"provider": "Poly Haven", "license": "CC0 1.0", "api": "https://api.polyhaven.com", "assets": {}}
    for slug, maps in ASSETS.items():
        print(f"Resolving {slug}...")
        info = get_json(f"https://api.polyhaven.com/info/{slug}")
        files = get_json(f"https://api.polyhaven.com/files/{slug}")
        out_dir = ROOT / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        asset_record = {
            "name": info.get("name", slug),
            "description": info.get("description", ""),
            "authors": info.get("authors", {}),
            "source": f"https://polyhaven.com/a/{slug}",
            "license": "CC0 1.0",
            "maps": {}
        }
        for kind in maps:
            chosen = pick_file(files, kind)
            if not chosen:
                if kind == "normal":
                    print(f"  optional map missing: {kind}")
                    continue
                raise RuntimeError(f"Required {kind} 2K JPG missing for {slug}")
            path, record = chosen
            url = record["url"]
            data = get_json(url) if url.endswith(".json") else None
            filename = f"{kind}.jpg"
            target = out_dir / filename
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as response:
                payload = response.read()
            expected = record.get("md5")
            actual = hashlib.md5(payload).hexdigest()
            if expected and actual.lower() != expected.lower():
                raise RuntimeError(f"MD5 mismatch for {slug}/{kind}: {actual} != {expected}")
            target.write_bytes(payload)
            asset_record["maps"][kind] = {
                "path": str(target).replace(os.sep, "/"),
                "source_url": url,
                "md5": actual,
                "bytes": len(payload),
                "resolution": "2k",
                "format": "jpg",
                "api_component_path": list(path)
            }
            print(f"  saved {target} ({len(payload):,} bytes)")
        manifest["assets"][slug] = asset_record
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Asset import completed.")

if __name__ == "__main__":
    main()
