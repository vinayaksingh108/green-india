import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

path = Path(__file__).resolve().parents[1] / "src/data/plantImages.json"
catalogue = json.loads(path.read_text())
files = {
    "Tactona grandis": "Tectona grandis.jpg",
    "Shorea robusta": "Shorea robusta - the sal tree leaves.jpg",
    "Psidium guayava": "Psidium guajava Tree.jpg",
    "Amona squemosa": "Annona squamosa-fruits-leaves.jpg",
    "Cicer arietinum": "Chickpeas Plant.jpg",
    "Brassica oleracea var. capitata": "Brassica oleracea 2011 G1.jpg",
    "Allium sativum": "Garlic plant allium sativum.jpg",
    "Diospirous tomentosa": "Diospyros exsculpta Govindoo.jpg",
    "Albizia species": "Albizia lebbeck tree 01.JPG",
}
params = {"action": "query", "format": "json", "formatversion": 2,
          "titles": "|".join("File:" + name for name in files.values()),
          "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 480}
url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
req = urllib.request.Request(url, headers={"User-Agent": "GreenIndiaGuide/1.0 (contact: vrikshsetu9@gmail.com)"})
with urllib.request.urlopen(req, timeout=40) as response:
    pages = json.load(response)["query"]["pages"]
for page in pages:
    title = page.get("title", "").removeprefix("File:")
    keys = [key for key, name in files.items() if name == title]
    if not keys:
        continue
    info = (page.get("imageinfo") or [{}])[0]
    meta = info.get("extmetadata", {})
    def plain(key):
        return html.unescape(re.sub(r"<[^>]*>", "", meta.get(key, {}).get("value", ""))).strip()
    name, author, license_url = plain("LicenseShortName"), plain("Artist"), meta.get("LicenseUrl", {}).get("value", "")
    if not name.startswith(("CC BY", "CC0", "Public domain")) or not author or not info.get("thumburl") or not info.get("descriptionurl"):
        print(keys[0], "metadata incomplete", name)
        continue
    if not license_url and name not in ("CC0", "Public domain"):
        print(keys[0], "licence URL missing")
        continue
    entry = {"image": info["thumburl"], "page": info["descriptionurl"],
             "author": author[:300], "license": name, "licenseUrl": license_url}
    if keys[0] == "Albizia species":
        entry["imageLabel"] = "Albizia lebbeck"
    if keys[0] == "Diospirous tomentosa":
        entry["imageLabel"] = "Diospyros exsculpta · botanical illustration"
    catalogue[keys[0]] = entry
    print(keys[0], "added")
path.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n")
