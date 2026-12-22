#!/bin/sh
# Universal installer & safe uninstaller for luci-theme-airwork (OpenWrt 23.05 / 24.10 / 25.12+ ucode LuCI)
set -eu

REPO="tanjiu90/luci-theme-airwork"
DEFAULT_VERSION="v1.0.0"
THEME_KEY="Airwork"
THEME_PATH="/luci-static/airwork"

ROOT_DIR="${AIRWORK_ROOT:-/}"
case "$ROOT_DIR" in
	/) ROOT_PREFIX="" ;;
	*/) ROOT_PREFIX="${ROOT_DIR%/}" ;;
	*) ROOT_PREFIX="$ROOT_DIR" ;;
esac

ACTION="install"
VERSION="$DEFAULT_VERSION"
MIRROR=""
LOCAL_TAR=""
EXPECTED_SHA=""
ACTIVATE="1"

usage() {
	cat <<-'EOF'
	Usage: install.sh [options]

	Options:
	  --version <tag>     Release tag to install (default: v1.0.0)
	  --mirror <prefix>   HTTPS proxy prefix (e.g. https://gh-proxy.org/)
	  --local <tar.gz>    Install from a local release tarball instead of downloading
	  --sha256 <hex>      Expected SHA-256 of the tarball (optional with --local)
	  --no-activate       Register theme without switching luci.main.mediaurlbase
	  --uninstall         Safely roll back to previous/fallback theme and remove files
	  -h, --help          Show this help message
	EOF
}

while [ "$#" -gt 0 ]; do
	case "$1" in
		--version)
			[ "$#" -ge 2 ] || { echo "Missing value for --version" >&2; exit 2; }
			VERSION="$2"; shift 2 ;;
		--mirror)
			[ "$#" -ge 2 ] || { echo "Missing value for --mirror" >&2; exit 2; }
			MIRROR="$2"; shift 2 ;;
		--local)
			[ "$#" -ge 2 ] || { echo "Missing value for --local" >&2; exit 2; }
			LOCAL_TAR="$2"; shift 2 ;;
		--sha256)
			[ "$#" -ge 2 ] || { echo "Missing value for --sha256" >&2; exit 2; }
			EXPECTED_SHA="$2"; shift 2 ;;
		--no-activate)
			ACTIVATE="0"; shift ;;
		--uninstall)
			ACTION="uninstall"; shift ;;
		-h|--help)
			usage; exit 0 ;;
		*)
			echo "Unknown option: $1" >&2
			usage >&2
			exit 2 ;;
	esac
done

UCI_BIN="${UCI_BIN:-uci}"
run_uci() {
	if [ -n "$ROOT_PREFIX" ]; then
		"$UCI_BIN" -c "${ROOT_PREFIX}/etc/config" "$@"
	else
		"$UCI_BIN" "$@"
	fi
}

clear_luci_cache() {
	rm -rf "${ROOT_PREFIX}/tmp/luci-indexcache"* "${ROOT_PREFIX}/tmp/luci-modulecache/"* 2>/dev/null || true
}

fetch_file() {
	_url="$1"
	_out="$2"
	if [ -n "$MIRROR" ]; then
		case "$MIRROR" in
			*/) _full="${MIRROR}${_url}" ;;
			*)  _full="${MIRROR}/${_url}" ;;
		esac
	else
		_full="$_url"
	fi
	if command -v curl >/dev/null 2>&1; then
		curl -fsSL --connect-timeout 15 --max-time 120 "$_full" -o "$_out"
	elif command -v uclient-fetch >/dev/null 2>&1; then
		uclient-fetch -q -T 30 -O "$_out" "$_full"
	elif command -v wget >/dev/null 2>&1; then
		wget -q -T 30 -O "$_out" "$_full"
	else
		echo "Error: need curl, uclient-fetch, or wget to download files." >&2
		exit 1
	fi
}

file_sha256() {
	if command -v sha256sum >/dev/null 2>&1; then
		sha256sum "$1" | awk '{print $1}'
	elif command -v openssl >/dev/null 2>&1; then
		openssl dgst -sha256 "$1" | awk '{print $NF}'
	else
		echo ""
	fi
}

do_uninstall() {
	PREV_FILE="${ROOT_PREFIX}/etc/airwork-theme-prev"
	cur="$(run_uci -q get luci.main.mediaurlbase 2>/dev/null | tr -d '\r\n' || true)"
	run_uci -q delete "luci.themes.${THEME_KEY}" 2>/dev/null || true

	if [ "$cur" = "$THEME_PATH" ] || [ -z "$cur" ]; then
		prev=""
		if [ -r "$PREV_FILE" ]; then
			prev="$(head -n 1 "$PREV_FILE" 2>/dev/null | tr -d '\r\n')"
		fi
		fallback=""
		for cand in "$prev" "/luci-static/bootstrap" "/luci-static/argon" "/luci-static/aurora" "/luci-static/bootstrap-dark"; do
			[ -n "$cand" ] || continue
			[ "$cand" != "$THEME_PATH" ] || continue
			if [ -d "${ROOT_PREFIX}/www${cand}" ]; then
				fallback="$cand"
				break
			fi
		done
		if [ -z "$fallback" ]; then
			echo "Error: no fallback LuCI theme directory found under ${ROOT_PREFIX}/www/luci-static; aborting uninstall." >&2
			run_uci -q revert luci 2>/dev/null || true
			exit 1
		fi
		if ! run_uci -q set "luci.main.mediaurlbase=${fallback}"; then
			run_uci -q revert luci 2>/dev/null || true
			exit 1
		fi
	fi

	if ! run_uci -q commit luci; then
		echo "Error: failed to commit uci luci rollback; aborting file removal." >&2
		run_uci -q revert luci 2>/dev/null || true
		exit 1
	fi

	after_base="$(run_uci -q get luci.main.mediaurlbase 2>/dev/null || true)"
	after_reg="$(run_uci -q get "luci.themes.${THEME_KEY}" 2>/dev/null || true)"
	if [ -z "$after_base" ] || [ "$after_base" = "$THEME_PATH" ] || [ -n "$after_reg" ]; then
		echo "Error: post-commit UCI verification failed; aborting file removal." >&2
		exit 1
	fi

	rm -rf "${ROOT_PREFIX}/www${THEME_PATH}" \
		"${ROOT_PREFIX}/usr/share/ucode/luci/template/themes/airwork" \
		"${ROOT_PREFIX}/usr/share/doc/luci-theme-airwork"
	rm -f "${ROOT_PREFIX}/www/luci-static/resources/menu-airwork.js" \
		"${ROOT_PREFIX}/etc/uci-defaults/30_luci-theme-airwork" \
		"$PREV_FILE"
	clear_luci_cache
	echo "luci-theme-airwork uninstalled. Active theme: ${after_base}"
	exit 0
}

if [ "$ACTION" = "uninstall" ]; then
	do_uninstall
fi

# Preflight: ensure OpenWrt >= 23.05 ucode template LuCI is present
if [ ! -d "${ROOT_PREFIX}/usr/share/ucode/luci/template" ]; then
	echo "Error: ${ROOT_PREFIX}/usr/share/ucode/luci/template not found." >&2
	echo "luci-theme-airwork requires OpenWrt 23.05 / 24.10 / 25.12+ (ucode LuCI). OpenWrt <= 22.03 (Lua LuCI) is not supported." >&2
	exit 1
fi

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/airwork-install.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT INT TERM

TAR_NAME="luci-theme-airwork-${VERSION}.tar.gz"
if [ -n "$LOCAL_TAR" ]; then
	[ -r "$LOCAL_TAR" ] || { echo "Error: local tarball not readable: $LOCAL_TAR" >&2; exit 1; }
	WORK_TAR="$LOCAL_TAR"
else
	BASE_URL="https://github.com/${REPO}/releases/download/${VERSION}"
	WORK_TAR="${TMP_DIR}/${TAR_NAME}"
	SUM_FILE="${TMP_DIR}/SHA256SUMS.txt"
	echo "Downloading ${TAR_NAME} (${VERSION})..."
	fetch_file "${BASE_URL}/${TAR_NAME}" "$WORK_TAR"
	if [ -z "$EXPECTED_SHA" ]; then
		fetch_file "${BASE_URL}/SHA256SUMS.txt" "$SUM_FILE"
		EXPECTED_SHA="$(awk -v fn="$TAR_NAME" '$2 == fn || $2 == "*"fn {print $1; exit}' "$SUM_FILE")"
		if [ -z "$EXPECTED_SHA" ]; then
			echo "Error: checksum entry for ${TAR_NAME} missing in SHA256SUMS.txt" >&2
			exit 1
		fi
	fi
fi

if [ -n "$EXPECTED_SHA" ]; then
	ACTUAL_SHA="$(file_sha256 "$WORK_TAR")"
	if [ -z "$ACTUAL_SHA" ]; then
		echo "Error: sha256sum or openssl required to verify archive digest." >&2
		exit 1
	fi
	if [ "$ACTUAL_SHA" != "$EXPECTED_SHA" ]; then
		echo "Error: SHA-256 mismatch! expected=${EXPECTED_SHA} actual=${ACTUAL_SHA}" >&2
		exit 1
	fi
	echo "Verified SHA-256: ${ACTUAL_SHA}"
fi

# Validate tarball paths stay strictly within safe theme prefixes (no .. or absolute paths)
LIST_TXT="${TMP_DIR}/tar.list"
tar -tzf "$WORK_TAR" > "$LIST_TXT"
while IFS= read -r entry; do
	[ -n "$entry" ] || continue
	entry="${entry#./}"
	[ -n "$entry" ] || continue
	case "$entry" in
		/*|*../*|*/..|*..*)
			echo "Error: unsafe path in tarball: $entry" >&2
			exit 1 ;;
		etc|etc/|etc/uci-defaults|etc/uci-defaults/|etc/uci-defaults/30_luci-theme-airwork|\
		usr|usr/|usr/share|usr/share/|usr/share/ucode|usr/share/ucode/|usr/share/ucode/luci|usr/share/ucode/luci/|\
		usr/share/ucode/luci/template|usr/share/ucode/luci/template/|usr/share/ucode/luci/template/themes|usr/share/ucode/luci/template/themes/|\
		usr/share/ucode/luci/template/themes/airwork|usr/share/ucode/luci/template/themes/airwork/*|\
		usr/share/doc|usr/share/doc/|usr/share/doc/luci-theme-airwork|usr/share/doc/luci-theme-airwork/*|\
		www|www/|www/luci-static|www/luci-static/|www/luci-static/resources|www/luci-static/resources/|\
		www/luci-static/resources/menu-airwork.js|\
		www/luci-static/airwork|www/luci-static/airwork/*)
			;;
		*)
			echo "Error: unexpected entry in tarball: $entry" >&2
			exit 1 ;;
	esac
done < "$LIST_TXT"
grep -Eq '^(./)?www/luci-static/airwork/main\.css$' "$LIST_TXT" || { echo "Error: invalid theme archive (missing main.css)" >&2; exit 1; }
grep -Eq '^(./)?usr/share/ucode/luci/template/themes/airwork/header\.ut$' "$LIST_TXT" || { echo "Error: invalid theme archive (missing header.ut)" >&2; exit 1; }

STAGE_DIR="${TMP_DIR}/stage"
mkdir -p "$STAGE_DIR"
tar -xzf "$WORK_TAR" -C "$STAGE_DIR"

# Backup previous theme before switching
PREV_FILE="${ROOT_PREFIX}/etc/airwork-theme-prev"
cur="$(run_uci -q get luci.main.mediaurlbase 2>/dev/null | tr -d '\r\n' || true)"
if [ -n "$cur" ] && [ "$cur" != "$THEME_PATH" ] && [ -d "${ROOT_PREFIX}/www${cur}" ] && [ ! -f "$PREV_FILE" ]; then
	mkdir -p "${ROOT_PREFIX}/etc"
	printf '%s\n' "$cur" > "$PREV_FILE"
fi

# Atomic-friendly copy into target root
cp -a "${STAGE_DIR}/." "${ROOT_PREFIX:-/}"
chmod 0755 "${ROOT_PREFIX}/etc/uci-defaults/30_luci-theme-airwork" 2>/dev/null || true

run_uci -q set "luci.themes=internal" || true
run_uci -q set "luci.themes.${THEME_KEY}=${THEME_PATH}"
if [ "$ACTIVATE" = "1" ]; then
	run_uci -q set "luci.main.mediaurlbase=${THEME_PATH}"
fi
run_uci -q commit luci
clear_luci_cache

if [ -n "$LOCAL_TAR" ]; then
	echo "luci-theme-airwork installed cleanly from the local archive."
else
	echo "luci-theme-airwork (${VERSION}) installed cleanly."
fi
echo "Active theme: $(run_uci -q get luci.main.mediaurlbase 2>/dev/null || echo unknown)"
echo "To uninstall and restore previous theme: run this script with --uninstall"
