"""Materialize only the UI layer consumed by the modular F50 Pro packer."""
import hashlib
import json
import re
from pathlib import Path

from . import menu, styles, templates

HERE = Path(__file__).resolve().parent
STATIC = "www/luci-static/f50v3"
TEMPLATES = "usr/share/ucode/luci/template/themes"
PUBLIC_FONTS = ("AlibabaPuHuiTi-Regular.woff2", "AlibabaPuHuiTi-SemiBold.woff2")
LOCAL_FONTS = ("MiSans-Regular.woff2", "MiSans-Semibold.woff2")


def _namespace(source: str) -> str:
    source = (source.replace("menu-airwork", "menu-f50v3")
                    .replace("airwork-", "f50-")
                    .replace("AirworkUI", "F50UI")
                    .replace("Airwork", "F50 Pro")
                    .replace("airwork", "f50v3"))
    return re.sub(r"(?<![a-zA-Z0-9])aw(?=[-_A-Z])", "f50", source)


def _runtime(source: str) -> str:
    # These selectors belong to the hardware-specific LuCI views.
    key = "var fullClasses = ['f50-select'];"
    if source.count(key) != 1:
        raise ValueError("Select adapter no longer matches the shared UI")
    return source.replace(key, "var fullClasses = ['f50-select', 'f50k-select', 'f50v-select', "
                               "'f50r-select', 'vr-select', 'f50u-select'];")


def _font(path: Path) -> bytes:
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"Missing or linked font: {path.name}")
    data = path.read_bytes()
    if len(data) < 48 or data[:4] != b"wOF2" or int.from_bytes(data[8:12], "big") != len(data):
        raise ValueError(f"Invalid WOFF2 header: {path.name}")
    return data


def collect(root: Path, font_dir: Path | None = None):
    """Return add-on metadata and the allowlisted files. Never collect a device tree."""
    meta = json.loads((HERE / "addon.json").read_bytes())
    version = meta["version"]
    generic = re.search(r"(?m)^PKG_VERSION:=([0-9.]+)$", (root / "Makefile").read_text(encoding="utf-8"))[1]
    static = root / "htdocs/luci-static/airwork"
    payload = {}

    def read(path):
        return path.read_bytes().decode("utf-8")

    def put(path, text):
        if font_dir is None:
            for old, new in zip(LOCAL_FONTS, PUBLIC_FONTS):
                text = text.replace(old, new)
            text = text.replace("MiSans", "Alibaba PuHuiTi UI")
        if "\r" in text or not text.strip():
            raise ValueError(f"Invalid UI text for {path}")
        payload[path] = text.encode("utf-8")

    if font_dir is None:
        meta["description"] = meta["description"].replace("MiSans", "Alibaba PuHuiTi")
    elif not font_dir.is_dir() or font_dir.is_symlink():
        raise ValueError("Use an existing local font directory")
    for name in (LOCAL_FONTS if font_dir else PUBLIC_FONTS):
        payload[f"{STATIC}/fonts/{name}"] = _font((font_dir or static / "fonts") / name)
    payload[f"{STATIC}/images/logo.svg"] = (static / "images/logo.svg").read_bytes()
    put("etc/init.d/f50pro-theme-f50v3", read(HERE / "f50pro-theme-f50v3.init"))
    put("www/luci-static/resources/menu-f50v3.js", menu.render(read(static.parent / "resources/menu-airwork.js")))
    runtime = _runtime(_namespace(read(static / "airwork-ui.js"))).replace(f"(v{generic})", f"(v{version})")
    share = _namespace(read(static / "hotspot.js").replace("AirworkQR", "F50QR").replace("AirworkHotspot", "F50Hotspot"))
    share += "\n" + read(HERE / "hotspot.js.inc")
    put(f"{STATIC}/f50-ui.js", runtime + "\n" + share)
    put(f"{STATIC}/qr-encoder.js", read(static / "qr-encoder.js").replace("AirworkQR", "F50QR"))
    put(f"{STATIC}/login.css", _namespace(read(static / "login.css")).replace(f"(v{generic})", f"(v{version})"))
    for name in ("main.css", "luci-state.css", "f50-components.css", "f50-tokens.css"):
        source = read(static / name.replace("f50-", "airwork-"))
        if name == "f50-components.css":
            source += "\n" + _namespace(read(static / "hotspot.css"))
        put(f"{STATIC}/{name}", styles.render(name, source).replace("@ADDON_VERSION@", version))
    for name in ("header.ut", "footer.ut", "sysauth.ut"):
        source = read(root / "root" / TEMPLATES / "airwork" / name)
        rendered = templates.render(name, _namespace(source))
        put(f"{TEMPLATES}/f50v3/{name}", rendered.replace(generic, version))

    files = []
    for path, data in sorted(payload.items()):
        mode = "0755" if path.startswith("etc/init.d/") else "0644"
        files.append(dict(path="/" + path, type="file", size=len(data), mode=mode,
                          sha256=hashlib.sha256(data).hexdigest()))
    meta.update(file_count=len(files), total_bytes=sum(f["size"] for f in files), files=files)
    return meta, payload
