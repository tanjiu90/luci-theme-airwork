"""Compile native comment markers shared by the menu, CSS and ucode targets."""
from collections.abc import Callable, Iterable
from pathlib import Path
import re

# These are comments to the generic LuCI runtime. An override replaces one
# matched region, omits it explicitly, or fills a slot with no generic content.
_MARKERS = {
    "menu": ("// @menu", r"// @menu {}"),
    "style": ("/* @style", r"/\* @style {} \*/"),
    "theme": ("@theme ", r"(?:{# |// )@theme {}(?: #})?"),
}
_ACTION = r"(begin|end|slot|omit) ([a-z][a-z0-9-]*)"


def _sections(text: str, kind: str, origin: str, profile: bool):
    prefix, pattern = _MARKERS[kind]
    mark = re.compile(pattern.replace("{}", _ACTION))
    key = ""
    lines = []
    for number, line in enumerate(text.splitlines(keepends=True), 1):
        if prefix not in line:
            if profile and not key:
                if line.strip():
                    raise ValueError(f"{origin}:{number}: content outside a region")
            else:
                lines.append(line)
            continue
        item = mark.fullmatch(line.strip())
        if not item:
            raise ValueError(f"{origin}:{number}: invalid {kind} marker")
        action, name = item.groups()
        if action == "end":
            if key != name or not any(s.strip() for s in lines):
                raise ValueError(f"{origin}:{number}: unmatched or empty region {name}")
            yield key, "".join(lines)
            lines = []
            key = ""
        elif key:
            raise ValueError(f"{origin}:{number}: nested region in {key}")
        else:
            if lines:
                yield "", "".join(lines)
                lines = []
            if action == "begin":
                key = name
            elif action == ("omit" if profile else "slot"):
                yield name, ""
            else:
                raise ValueError(f"{origin}:{number}: unexpected {action}")
    if key:
        raise ValueError(f"{origin}: unclosed region {key}")
    if lines:
        yield "", "".join(lines)


def compile_regions(kind: str, name: str, source: str, paths: Iterable[Path],
                    shared: Callable[[str], str] = str) -> str:
    parts = {}
    for path in paths:
        text = path.read_text(encoding="utf-8")
        for key, body in _sections(text, kind, path.name, True):
            if key in parts:
                raise ValueError(f"{path.name}: duplicate region {key}")
            parts[key] = body
    if not parts:
        raise ValueError(f"{name}: missing overrides")
    output = []
    for key, body in _sections(source, kind, name, False):
        if not key:
            output.append(shared(body))
        elif key not in parts or (not body and not parts[key]):
            raise ValueError(f"{name}: missing, duplicate or empty region {key}")
        else:
            output.append(parts.pop(key))
    if parts:
        raise ValueError(f"{name}: unused regions {sorted(parts)}")
    return "".join(output)
