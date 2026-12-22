"""Exercise the actual archives, including target isolation and reproducibility."""
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile

import pytest

from profiles.f50pro import _namespace, menu, styles, templates
from scripts.build_release import DEFAULT_TAG, REPO_ROOT, build_layer, build_release


STATIC = REPO_ROOT / "htdocs/luci-static/airwork"
TPL = REPO_ROOT / "root/usr/share/ucode/luci/template/themes/airwork"


def archive_files(path):
    with tarfile.open(path) as archive:
        return {f.name.removeprefix("./"): archive.extractfile(f).read() for f in archive if f.isfile()}


def test_generic_artifacts_match_and_are_device_neutral(tmp_path):
    with pytest.raises(ValueError):
        build_release(tag="v1.0.0", out_dir=tmp_path / "obsolete")
    first = build_release(out_dir=tmp_path / "a")
    second = build_release(out_dir=tmp_path / "b")
    assert first["artifacts"] == second["artifacts"]
    files = archive_files(next((tmp_path / "a").glob("*.tar.gz")))
    ipk = archive_files(next((tmp_path / "a").glob("*.ipk")))
    with tarfile.open(fileobj=io.BytesIO(ipk["data.tar.gz"])) as data:
        assert files == {f.name.removeprefix("./"): data.extractfile(f).read() for f in data if f.isfile()}
    for path, contents in files.items():
        assert not re.search("f50|mu300|misans|profiles/", path, re.I)
        if not path.endswith(".woff2"):
            assert not re.search(rb"f50(pro|v3|[a-z]?-)|mu300|vowifi|xiaopangxie", contents, re.I)
    header = files["usr/share/ucode/luci/template/themes/airwork/header.ut"].decode()
    assert f"const theme_ver = '{DEFAULT_TAG[1:]}'" in header
    assert f"PKG_VERSION:={DEFAULT_TAG[1:]}" in (REPO_ROOT / "Makefile").read_text()
    for name in ["overview.js", "wireless.js", "usb.js", "usb.css"]:
        assert name in header and f"www/luci-static/airwork/{name}" in files


def test_modular_layer_is_reproducible_and_matches_manifest(tmp_path):
    first = build_layer(out_dir=tmp_path / "a")
    second = build_layer(out_dir=tmp_path / "b")
    assert first["sha256"] == second["sha256"]
    assert first["signed"] is False
    out = tmp_path / "a"
    folder = out / "theme-f50v3"
    meta = json.loads((folder / "manifest.json").read_bytes())
    assert meta["requires_model"] == "f50pro"
    assert meta["file_count"] == len(meta["files"]) == 15
    assert not meta["restart_services"]
    assert sum(f["size"] for f in meta["files"]) == meta["total_bytes"]
    files = archive_files(out / first["archive"])
    assert len(files) == 16
    assert any(path.endswith("/f50v3/qr-encoder.js") for path in files)
    for item in meta["files"]:
        data = files["theme-f50v3/files" + item["path"]]
        assert (folder / "files" / item["path"][1:]).read_bytes() == data
        assert hashlib.sha256(data).hexdigest() == item["sha256"] and len(data) == item["size"]
        assert item["mode"] == ("0755" if item["path"].startswith("/etc/init.d/") else "0644")
        if item["path"].endswith(".js"):
            subprocess.run(["node", "--check"], input=data, check=True)
        if not item["path"].endswith(".woff2"):
            assert b"MiSans" not in data and b"@ADDON_VERSION@" not in data
            assert not re.search(rb"@(menu|theme|style) (begin|end|slot|omit)", data)
    header = next(v.decode() for k, v in files.items() if k.endswith("/header.ut"))
    assert f"const theme_ver = '{meta['version']}'" in header
    assert "f50-sidebar-nav" in header and "MiSans" not in header
    assert all(name not in header for name in ["overview.js", "usb.js", "wireless.js", "aw-usb"])
    assert "fonts/AlibabaPuHuiTi-Regular.woff2" in header
    with pytest.raises(FileExistsError):
        build_layer(out_dir=out)


def test_f50_local_fonts_are_explicit_and_validated(tmp_path):
    with pytest.raises(ValueError, match="font"):
        build_layer(out_dir=tmp_path / "missing", font_dir=tmp_path)
    (tmp_path / "MiSans-Regular.woff2").write_bytes(b"invalid")
    with pytest.raises(ValueError, match="WOFF2"):
        build_layer(out_dir=tmp_path / "bad", font_dir=tmp_path)


@pytest.mark.parametrize("source,render,prefix", [
    (STATIC.parent / "resources/menu-airwork.js", menu.render, "// @menu"),
    (STATIC / "main.css", lambda s: styles.render("main.css", s), "/* @style"),
    (TPL / "header.ut", lambda s: templates.render("header.ut", _namespace(s)), "// @theme"),
])
def test_shared_changes_propagate_and_invalid_regions_fail(source, render, prefix):
    text = source.read_text(encoding="utf-8")
    assert "f50-shared-probe" in render(text + "\n/* aw-shared-probe */\n")
    marker = next(line for line in text.splitlines() if line.strip().startswith(prefix))
    for changed in [text.replace(marker, "", 1), text + "\n" + marker + "\n", text.replace(marker, prefix + " invalid", 1)]:
        with pytest.raises(ValueError):
            render(changed)
