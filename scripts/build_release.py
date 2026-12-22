"""Deterministic release packager for luci-theme-airwork (.tar.gz universal archive, .ipk, and SHA256SUMS.txt)."""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import io
import os
import pathlib
import re
import sys
import tempfile
from contextlib import contextmanager
import tarfile

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
FIXED_MTIME = 1735689600
DEFAULT_TAG = "v2.0.0"


@contextmanager
def _tar(stream):
    # TarInfo.mtime alone doesn't suppress the gzip timestamp or output filename.
    with gzip.GzipFile(filename="", mode="wb", fileobj=stream, mtime=FIXED_MTIME) as gz:
        with tarfile.open(fileobj=gz, mode="w") as tf:
            yield tf


CONTROL_TEMPLATE = """Package: luci-theme-airwork
Version: {pkg_version}-{pkg_release}
Depends: luci-base
SourceName: luci-theme-airwork
License: Apache-2.0
Section: luci
SourceDateEpoch: {mtime}
Architecture: all
Installed-Size: {installed_size}
Maintainer: tanjiu90 <tanjiu90@users.noreply.github.com>
Description: Airwork - Surface-First Light & Dark OpenWrt LuCI workbench theme (23.05 / 24.10 / 25.12+)
"""

POSTINST_SCRIPT = """#!/bin/sh
[ -n "${IPKG_INSTROOT}" ] || {
	( . /etc/uci-defaults/30_luci-theme-airwork ) && rm -f /etc/uci-defaults/30_luci-theme-airwork
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/* 2>/dev/null || true
}
exit 0
"""

PRERM_SCRIPT = """#!/bin/sh
[ -n "${IPKG_INSTROOT}" ] || {
	cur="$(uci -q get luci.main.mediaurlbase 2>/dev/null || true)"
	uci -q delete luci.themes.Airwork 2>/dev/null || true
	if [ "$cur" = "/luci-static/airwork" ]; then
		prev=""
		[ -r /etc/airwork-theme-prev ] && prev="$(head -n 1 /etc/airwork-theme-prev 2>/dev/null | tr -d '\\r\\n')"
		for cand in "$prev" "/luci-static/bootstrap" "/luci-static/argon" "/luci-static/aurora"; do
			[ -n "$cand" ] && [ "$cand" != "/luci-static/airwork" ] && [ -d "/www${cand}" ] && {
				uci -q set "luci.main.mediaurlbase=${cand}"
				break
			}
		done
	fi
	uci -q commit luci 2>/dev/null || true
	rm -f /etc/airwork-theme-prev
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/* 2>/dev/null || true
}
exit 0
"""


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def _collect_payload_files(repo_root: pathlib.Path) -> list[tuple[str, bytes, int]]:
    items: list[tuple[str, bytes, int]] = []

    htdocs_root = repo_root / "htdocs"
    for p in sorted(htdocs_root.rglob("*")):
        if not p.is_file():
            continue
        if p.is_symlink() or (p.suffix == ".woff2" and p.name not in (
                "AlibabaPuHuiTi-Regular.woff2", "AlibabaPuHuiTi-SemiBold.woff2")):
            raise ValueError(f"Unapproved public asset: {p.name}")
        rel = "www/" + p.relative_to(htdocs_root).as_posix()
        data = p.read_bytes()
        if p.suffix != ".woff2" and b"\r\n" in data:
            raise RuntimeError(f"CRLF detected in source file: {p}")
        items.append((rel, data, 0o644))

    root_dir = repo_root / "root"
    for p in sorted(root_dir.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(root_dir).as_posix()
        data = p.read_bytes()
        if b"\r\n" in data:
            raise RuntimeError(f"CRLF detected in root file: {p}")
        mode = 0o755 if rel.startswith("etc/uci-defaults/") else 0o644
        items.append((rel, data, mode))

    for doc_name in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
        p = repo_root / doc_name
        data = p.read_bytes()
        if b"\r\n" in data:
            raise RuntimeError(f"CRLF detected in {doc_name}")
        items.append((f"usr/share/doc/luci-theme-airwork/{doc_name}", data, 0o644))

    items.sort(key=lambda x: x[0])
    return items


def _add_file(tf: tarfile.TarFile, arcname: str, data: bytes, *, mode: int) -> None:
    ti = tarfile.TarInfo(arcname)
    ti.size = len(data)
    ti.mode = mode
    ti.mtime = FIXED_MTIME
    ti.uid = 0
    ti.gid = 0
    ti.uname = "root"
    ti.gname = "root"
    tf.addfile(ti, io.BytesIO(data))


def _ensure_parent_dirs(tf: tarfile.TarFile, file_paths: list[str], *, dot_prefix: str = "") -> None:
    dirs: set[str] = set()
    for fp in file_paths:
        cur = pathlib.PurePosixPath(fp).parent
        while str(cur) not in (".", ""):
            dirs.add(cur.as_posix())
            cur = cur.parent
    if dot_prefix == "./":
        ti0 = tarfile.TarInfo("./")
        ti0.type = tarfile.DIRTYPE
        ti0.mode = 0o755
        ti0.mtime = FIXED_MTIME
        tf.addfile(ti0)
    for d in sorted(dirs):
        ti = tarfile.TarInfo(f"{dot_prefix}{d}/")
        ti.type = tarfile.DIRTYPE
        ti.mode = 0o755
        ti.mtime = FIXED_MTIME
        ti.uid = 0
        ti.gid = 0
        ti.uname = "root"
        ti.gname = "root"
        tf.addfile(ti)


def build_release(*, tag: str = DEFAULT_TAG, out_dir: pathlib.Path | None = None, repo_root: pathlib.Path = REPO_ROOT) -> dict[str, object]:
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", tag):
        raise ValueError("Expected vMAJOR.MINOR.PATCH")
    clean_ver = tag[1:]
    if f"PKG_VERSION:={clean_ver}" not in (repo_root / "Makefile").read_text(encoding="utf-8").splitlines():
        raise ValueError("Build tag must match the SDK package version")
    dest_dir = out_dir or (repo_root / "dist" / tag)
    dest_dir.mkdir(parents=True, exist_ok=True)

    payload = _collect_payload_files(repo_root)
    total_bytes = sum(len(d) for _, d, _ in payload)

    # 1. Universal .tar.gz archive (used by install.sh on 23.05 / 24.10 / 25.12+)
    tar_name = f"luci-theme-airwork-{tag}.tar.gz"
    tar_path = dest_dir / tar_name
    with tar_path.open("wb") as stream, _tar(stream) as tf:
        _ensure_parent_dirs(tf, [rel for rel, _, _ in payload], dot_prefix="")
        for rel, data, mode in payload:
            _add_file(tf, rel, data, mode=mode)

    # 2. Standard OpenWrt .ipk (opkg on 23.05 / 24.10)
    ipk_name = f"luci-theme-airwork_{clean_ver}-1_all.ipk"
    ipk_path = dest_dir / ipk_name

    data_buf = io.BytesIO()
    with _tar(data_buf) as dtf:
        _ensure_parent_dirs(dtf, [rel for rel, _, _ in payload], dot_prefix="./")
        for rel, data, mode in payload:
            _add_file(dtf, f"./{rel}", data, mode=mode)
    data_tgz = data_buf.getvalue()

    ctrl_buf = io.BytesIO()
    ctrl_text = CONTROL_TEMPLATE.format(
        pkg_version=clean_ver,
        pkg_release="1",
        mtime=FIXED_MTIME,
        installed_size=total_bytes,
    )
    with _tar(ctrl_buf) as ctf:
        _add_file(ctf, "./control", ctrl_text.encode("utf-8"), mode=0o644)
        _add_file(ctf, "./postinst", POSTINST_SCRIPT.encode("utf-8"), mode=0o755)
        _add_file(ctf, "./prerm", PRERM_SCRIPT.encode("utf-8"), mode=0o755)
    ctrl_tgz = ctrl_buf.getvalue()

    with ipk_path.open("wb") as stream, _tar(stream) as itf:
        _add_file(itf, "./debian-binary", b"2.0\n", mode=0o644)
        _add_file(itf, "./data.tar.gz", data_tgz, mode=0o644)
        _add_file(itf, "./control.tar.gz", ctrl_tgz, mode=0o644)

    # 3. SHA256SUMS.txt
    sums_lines = [
        f"{sha256_file(tar_path)}  {tar_name}",
        f"{sha256_file(ipk_path)}  {ipk_name}",
    ]
    sums_path = dest_dir / "SHA256SUMS.txt"
    sums_path.write_text("\n".join(sorted(sums_lines, key=lambda s: s.split()[1].lower())) + "\n", encoding="utf-8", newline="\n")

    return {
        "tag": tag,
        "out_dir": str(dest_dir),
        "file_count": len(payload),
        "installed_bytes": total_bytes,
        "artifacts": {
            tar_name: {"bytes": tar_path.stat().st_size, "sha256": sha256_file(tar_path)},
            ipk_name: {"bytes": ipk_path.stat().st_size, "sha256": sha256_file(ipk_path)},
            "SHA256SUMS.txt": {"bytes": sums_path.stat().st_size, "sha256": sha256_file(sums_path)},
        },
    }


def build_layer(*, out_dir: pathlib.Path | None = None, font_dir: pathlib.Path | None = None):
    """Stage an unsigned add-on for the existing modular packaging and signing pipeline."""
    if str(REPO_ROOT) not in sys.path:
        sys.path.insert(0, str(REPO_ROOT))
    from profiles.f50pro import collect

    meta, payload = collect(REPO_ROOT, font_dir)
    version = meta["version"]
    addon = meta["addon"]
    dest = out_dir or (REPO_ROOT / "dist" / "f50pro" / version)
    dest.mkdir(parents=True, exist_ok=True)
    archive = f"airwork-{addon}-{version}-layer.tar.gz"
    items = [(addon + "/manifest.json", (json.dumps(meta, ensure_ascii=False, indent=2) + "\n").encode(), 0o644)]
    for f in meta["files"]:
        path = f["path"].lstrip("/")
        items.append((addon + "/files/" + path, payload[path], int(f["mode"], 8)))

    # Never merge old or unlisted files (in particular, local fonts) into a new layer.
    if (dest / addon).exists() or (dest / addon).is_symlink():
        raise FileExistsError(f"Choose a fresh --out-dir, {dest / addon} already exists")
    with tempfile.TemporaryDirectory(dir=dest) as temp:
        stage = pathlib.Path(temp)
        with (stage / archive).open("wb") as stream, _tar(stream) as tf:
            _ensure_parent_dirs(tf, [path for path, _, _ in items])
            for path, data, mode in items:
                target = stage / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
                target.chmod(mode)
                _add_file(tf, path, data, mode=mode)
        digest = sha256_file(stage / archive)
        (stage / "SHA256SUMS.txt").write_bytes(f"{digest}  {archive}\n".encode())
        for name in (addon, archive, "SHA256SUMS.txt"):
            (stage / name).replace(dest / name)
    return dict(profile="f50pro", version=version, out_dir=str(dest), file_count=meta["file_count"],
                archive=archive, sha256=digest, signed=False)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", choices=("generic", "f50pro"), default="generic")
    parser.add_argument("--tag", help="Generic package tag (defaults to " + DEFAULT_TAG + ")")
    parser.add_argument("--out-dir", type=pathlib.Path)
    parser.add_argument("--font-dir", type=pathlib.Path, help="Local F50 Pro font overrides only")
    args = parser.parse_args(argv)
    if args.profile == "f50pro":
        if args.tag:
            parser.error("The add-on version is defined in profiles/f50pro/addon.json")
        res = build_layer(out_dir=args.out_dir, font_dir=args.font_dir)
    else:
        if args.font_dir:
            parser.error("--font-dir is only valid with --profile f50pro")
        res = build_release(tag=args.tag or DEFAULT_TAG, out_dir=args.out_dir)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
