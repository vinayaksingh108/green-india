import html
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src" / "data"
HEADERS = {"User-Agent": "GreenIndiaGuide/1.0 (contact: vrikshsetu9@gmail.com)"}


def api(host, params):
    url = host + "/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=35) as response:
                return json.load(response)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))


def chunks(seq, size):
    for i in range(0, len(seq), size):
        yield seq[i:i + size]


def plain(value):
    return html.unescape(re.sub(r"<[^>]*>", "", value or "")).strip()


def read(name):
    return json.loads((DATA / name).read_text())


tree = [item["scientificName"] for item in read("species.json")]
refs = [item[2] for item in read("upSpeciesReference.json")]
extra = [item[2] for item in read("extraTrees.json")]
crops = [item["scientific"] for item in read("cropCatalog.json")]
names = list(dict.fromkeys(tree + refs + extra + crops))
aliases = {
    "Punica granutum": "Punica granatum",
    "Psidium guayava": "Psidium guajava",
    "Amona squemosa": "Annona squamosa",
    "Salmalia melabarica": "Bombax ceiba",
    "Adina cordifolio": "Haldina cordifolia",
    "Cenchrus americanus": "Pennisetum glaucum",
    "Brassica oleracea var. botrytis": "Cauliflower",
    "Brassica oleracea var. capitata": "Cabbage",
}
names = list(dict.fromkeys(names + list(aliases.values())))
pageimages = {}
for batch in chunks(names, 20):
    data = api("https://en.wikipedia.org", {"action": "query", "format": "json",
        "titles": "|".join(batch), "redirects": 1, "prop": "pageimages",
        "piprop": "name", "formatversion": 2})["query"]
    lookup = {p["title"]: p.get("pageimage") for p in data["pages"]}
    redirects = {x["from"]: x["to"] for x in data.get("redirects", [])}
    normalized = {x["from"]: x["to"] for x in data.get("normalized", [])}
    for name in batch:
        title = normalized.get(name, name)
        title = redirects.get(title, title)
        image = lookup.get(title)
        if image and image.lower().endswith((".jpg", ".jpeg", ".png")):
            pageimages[name] = "File:" + image.replace("_", " ")
    time.sleep(0.1)

metadata = {}
for batch in chunks(list(dict.fromkeys(pageimages.values())), 20):
    data = api("https://commons.wikimedia.org", {"action": "query", "format": "json",
        "formatversion": 2, "titles": "|".join(batch), "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": 480})["query"]
    for page in data["pages"]:
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        license_name = plain(meta.get("LicenseShortName", {}).get("value"))
        author = plain(meta.get("Artist", {}).get("value"))
        author = re.sub(r"^This work was made by (.*?) and released.*$", r"\1", author)
        license_url = meta.get("LicenseUrl", {}).get("value", "")
        image_url = info.get("thumburl")
        page_url = info.get("descriptionurl")
        if (license_name.startswith(("CC BY", "CC0", "Public domain"))
                and author and image_url and page_url and (license_url or license_name in ("CC0", "Public domain"))):
            metadata[page["title"]] = {"image": image_url, "page": page_url,
                "author": author[:300], "license": license_name, "licenseUrl": license_url}
    time.sleep(0.1)

result = {name: metadata[title] for name, title in pageimages.items() if title in metadata}
for original, corrected in aliases.items():
    if corrected in result and original not in result:
        result[original] = result[corrected]
(DATA / "plantImages.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print("plant names:", len(names), "licensed photographs:", len(result))
print("missing:", ", ".join(name for name in names if name not in result))
