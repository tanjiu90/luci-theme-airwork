"""Deterministic release packager for luci-theme-airwork (.tar.gz universal archive, .ipk, and SHA256SUMS.txt)."""
from __future__ import annotations

import argparse
import hashlib
import io
import os
import pathlib
import stat
import tarfile

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
FIXED_MTIME = 1735689600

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


def build_release(*, tag: str = "v1.0.0", out_dir: pathlib.Path | None = None, repo_root: pathlib.Path = REPO_ROOT) -> dict[str, object]:
    clean_ver = tag.lstrip("v")
    dest_dir = out_dir or (repo_root / "dist" / tag)
    dest_dir.mkdir(parents=True, exist_ok=True)

    payload = _collect_payload_files(repo_root)
    total_bytes = sum(len(d) for _, d, _ in payload)

    # 1. Universal .tar.gz archive (used by install.sh on 23.05 / 24.10 / 25.12+)
    tar_name = f"luci-theme-airwork-{tag}.tar.gz"
    tar_path = dest_dir / tar_name
    with tarfile.open(tar_path, "w:gz", compresslevel=9) as tf:
        _ensure_parent_dirs(tf, [rel for rel, _, _ in payload], dot_prefix="")
        for rel, data, mode in payload:
            _add_file(tf, rel, data, mode=mode)

    # 2. Standard OpenWrt .ipk (opkg on 23.05 / 24.10)
    ipk_name = f"luci-theme-airwork_{clean_ver}-1_all.ipk"
    ipk_path = dest_dir / ipk_name

    data_buf = io.BytesIO()
    with tarfile.open(fileobj=data_buf, mode="w:gz", compresslevel=9) as dtf:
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
    with tarfile.open(fileobj=ctrl_buf, mode="w:gz", compresslevel=9) as ctf:
        _add_file(ctf, "./control", ctrl_text.encode("utf-8"), mode=0o644)
        _add_file(ctf, "./postinst", POSTINST_SCRIPT.encode("utf-8"), mode=0o755)
        _add_file(ctf, "./prerm", PRERM_SCRIPT.encode("utf-8"), mode=0o755)
    ctrl_tgz = ctrl_buf.getvalue()

    with tarfile.open(ipk_path, "w:gz", compresslevel=9) as itf:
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


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tag", default="v1.0.0")
    parser.add_argument("--out-dir", type=pathlib.Path, default=None)
    args = parser.parse_args(argv)
    import json
    res = build_release(tag=args.tag, out_dir=args.out_dir)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
