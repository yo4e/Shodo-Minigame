"""Build an offline kit plus an installable npm tarball. No publishing."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
meta = json.loads((root / "package.json").read_text(encoding="utf-8"))
version = meta["version"]
files = sorted(set(meta["files"]) | {"LICENSE", "README.md"})
out = root / "artifacts"
out.mkdir(exist_ok=True)

kit = out / f"Shodo-Minigame-v{version}.zip"
with ZipFile(kit, "w") as archive:
    for path in files:
        entry = ZipInfo(path, date_time=(2026, 12, 31, 0, 0, 0))
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, (root / path).read_bytes(), compress_type=ZIP_DEFLATED)
result = subprocess.check_output(
    ["npm", "pack", "--offline", "--ignore-scripts", "--json", "--pack-destination", str(out)],
    cwd=root, text=True
)
pack = json.loads(result)[0]
if {f["path"] for f in pack["files"]} != set(files) | {"package.json"}:
    raise ValueError("Unexpected npm package contents")
tar = out / pack["filename"]
single = out / "Shodo.html"
single.write_bytes((root / "index.html").read_bytes())
checksums = "".join(f"{sha256(f.read_bytes()).hexdigest()}  {f.name}\n" for f in [single, kit, tar])
(out / "SHA256SUMS").write_text(checksums, encoding="ascii")
print(checksums, end="")
