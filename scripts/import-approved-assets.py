#!/usr/bin/env python3
"""Download approved, version-pinned assets and validate their container headers."""
from __future__ import annotations
import hashlib, json, struct, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/import-approved-assets.json"
DEST = ROOT / "assets/approved"
USER_AGENT = "ELEA-Asset-Importer/1.0 (approved project assets)"

def read_glb(path: Path):
    data = path.read_bytes()
    if len(data) < 20 or data[:4] != b"glTF":
        raise ValueError(f"{path}: invalid GLB magic")
    version, declared_length = struct.unpack_from("<II", data, 4)
    if version != 2 or declared_length != len(data):
        raise ValueError(f"{path}: invalid GLB version/length ({version}, {declared_length}, {len(data)})")
    offset = 12
    document = None
    while offset + 8 <= len(data):
        chunk_length, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        chunk = data[offset:offset + chunk_length]
        offset += chunk_length
        if chunk_type == 0x4E4F534A:
            document = json.loads(chunk.rstrip(b" \t\r\n\0").decode("utf-8"))
            break
    if document is None:
        raise ValueError(f"{path}: JSON chunk not found")
    extensions = document.get("extensionsUsed", [])
    accessors = document.get("accessors", [])
    triangles = 0
    for mesh in document.get("meshes", []):
        for primitive in mesh.get("primitives", []):
            if primitive.get("mode", 4) != 4:
                continue
            if "indices" in primitive:
                triangles += int(accessors[primitive["indices"]].get("count", 0)) // 3
            elif "POSITION" in primitive.get("attributes", {}):
                triangles += int(accessors[primitive["attributes"]["POSITION"]].get("count", 0)) // 3
    return {
        "glbVersion": version,
        "asset": document.get("asset", {}),
        "extensionsUsed": extensions,
        "extensionsRequired": document.get("extensionsRequired", []),
        "sceneCount": len(document.get("scenes", [])),
        "nodeCount": len(document.get("nodes", [])),
        "meshCount": len(document.get("meshes", [])),
        "materialCount": len(document.get("materials", [])),
        "animationNames": [a.get("name", f"animation-{i}") for i, a in enumerate(document.get("animations", []))],
        "nodeNames": [n.get("name") for n in document.get("nodes", []) if n.get("name")],
        "triangleCountFromAccessors": triangles,
        "assetCopyright": document.get("asset", {}).get("copyright")
    }

def validate(path: Path, fmt: str):
    data = path.read_bytes()
    if fmt == "glb":
        return read_glb(path)
    if fmt == "ktx2":
        if data[:12] != b"\xABKTX 20\xBB\r\n\x1A\n":
            raise ValueError(f"{path}: invalid KTX2 identifier")
        return {"ktx2Identifier": True}
    if fmt == "jpeg":
        if data[:3] != b"\xFF\xD8\xFF" or data[-2:] != b"\xFF\xD9":
            raise ValueError(f"{path}: invalid JPEG markers")
        return {"jpegMarkers": True}
    raise ValueError(f"Unsupported format {fmt}")

manifest = json.loads(SOURCE.read_text(encoding="utf-8"))
records = []
failures = []
for asset in manifest["assets"]:
    for file in asset["files"]:
        out = ROOT / file["path"]
        out.parent.mkdir(parents=True, exist_ok=True)
        try:
            request = urllib.request.Request(file["url"], headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(request, timeout=120) as response:
                if response.status != 200:
                    raise RuntimeError(f"HTTP {response.status}")
                payload = response.read()
            out.write_bytes(payload)
            details = validate(out, file["format"])
            item = {
                "assetId": asset["id"], "creator": asset["creator"], "license": asset["license"],
                "sourcePage": asset["sourcePage"], "sourceUrl": file["url"], "path": file["path"],
                "format": file["format"], "bytes": out.stat().st_size,
                "sha256": hashlib.sha256(payload).hexdigest(), "validation": details
            }
            records.append(item)
            print(json.dumps({"validated": item["path"], "bytes": item["bytes"], "sha256": item["sha256"], "details": details}, ensure_ascii=False))
        except Exception as exc:
            failures.append({"path": file["path"], "error": str(exc)})
            print(f"ERROR {file['path']}: {exc}", file=sys.stderr)

if failures:
    print(json.dumps({"failures": failures}, ensure_ascii=False), file=sys.stderr)
    sys.exit(1)

output = {
    "schemaVersion": "1.0.0",
    "generatedBy": "scripts/import-approved-assets.py",
    "approvedOn": manifest["approvedOn"],
    "assetCount": len(manifest["assets"]),
    "fileCount": len(records),
    "assets": records,
    "credits": [a.get("credit") for a in manifest["assets"] if a.get("credit")]
}
(DEST / "manifest.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(DEST / "CREDITS.md").write_text(
    "# Approved asset credits\n\n"
    "- Tevy assets listed in manifest.json: CC0 1.0.\n"
    "- Fire Dragon by vinish.dev (https://vinish.dev/free-3d-models/dragons), CC BY 4.0. "
    "Modified by recoloring for the Saphira adaptation.\n",
    encoding="utf-8"
)
print(f"VALIDATION PASSED: {len(records)} files across {len(manifest['assets'])} approved asset groups.")
