"""Generate GitHub Pages static site from canvas_data.json."""
import json, os, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.environ.get("TEMP", ROOT), "canvas_data.json")
if not os.path.exists(SRC):
    SRC = os.path.join(ROOT, "data.json")

with open(SRC, encoding="utf-8") as f:
    data = json.load(f)

os.makedirs(ROOT, exist_ok=True)
with open(os.path.join(ROOT, "data.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

print("Wrote data.json", os.path.getsize(os.path.join(ROOT, "data.json")))
