import html
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

path = Path(__file__).resolve().parents[1] / "src/data/plantImages.json"
result = json.loads(path.read_text())
search = {
    "Anogeissus pendula": "Anogeissus pendula",
    "Punica granutum": "Punica granatum",
    "Syzygium cumini": "Syzygium cumini",
    "Tactona grandis": "Tectona grandis",
    "Shorea robusta": "Shorea robusta",
    "Psidium guayava": "Psidium guajava",
    "Amona squemosa": "Annona squamosa",
    "Cenchrus americanus": "Pennisetum glaucum",
    "Cicer arietinum": "Cicer arietinum",
    "Glycine max": "Glycine max",
    "Allium sativum": "Allium sativum",
}
for key in ("Anogeissus pendula", "Punica granutum"):
    result.pop(key, None)

def plain(value):
    return html.unescape(re.sub(r"<[^>]*>", "", value or "")).strip()

for original, taxon in search.items():
    params = {"action": "query", "generator": "search", "gsrsearch": taxon,
              "gsrnamespace": 6, "gsrlimit": 12, "prop": "imageinfo",
              "iiprop": "url|extmetadata", "iiurlwidth": 480,
              "format": "json", "formatversion": 2}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "GreenIndiaGuide/1.0 (contact: vrikshsetu9@gmail.com)"})
    try:
        with urllib.request.urlopen(req, timeout=25) as response:
            data = json.load(response)
        for page in data.get("query", {}).get("pages", []):
            title = page.get("title", "")
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            description = plain(meta.get("ImageDescription", {}).get("value"))
            if taxon.lower() not in (title + " " + description).lower():
                continue
            if not title.lower().endswith((".jpg", ".jpeg", ".png")):
                continue
            license_name = plain(meta.get("LicenseShortName", {}).get("value"))
            author = plain(meta.get("Artist", {}).get("value"))
            author = re.sub(r"^This work was made by (.*?) and released.*$", r"\1", author)
            license_url = meta.get("LicenseUrl", {}).get("value", "")
            image_url = info.get("thumburl")
            page_url = info.get("descriptionurl")
            if (license_name.startswith(("CC BY", "CC0", "Public domain")) and author and image_url and page_url
                    and (license_url or license_name in ("CC0", "Public domain"))):
                result[original] = {"image": image_url, "page": page_url, "author": author[:300],
                                    "license": license_name, "licenseUrl": license_url}
                break
        print(original, "found" if original in result else "missing", flush=True)
    except Exception as exc:
        print(original, "error", type(exc).__name__, flush=True)
    time.sleep(0.1)
path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
