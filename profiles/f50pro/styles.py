"""Generate F50 Pro styles from the standalone Airwork stylesheets.

Airwork uses ordinary CSS comments to delimit overridable component regions and
empty insertion slots. All other rules flow into both builds. Each profile must
supply one replacement (or an explicit omission) per region or slot. Keep the
surrounding CSS and the order of declarations in the shared source.
"""
from pathlib import Path
import re

from .regions import compile_regions

_STYLES = Path(__file__).with_name("styles")
_INPUTS = {
    "main.css": "main/*.css.inc",
    "luci-state.css": "luci-state.css.inc",
    "f50-components.css": "components.css.inc",
    "f50-tokens.css": "tokens.css.inc",
}


def render(name: str, source: str) -> str:
    """Render a target name from the raw Airwork CSS, including its style markers."""
    if name not in _INPUTS:
        raise ValueError(f"Unsupported profile stylesheet {name!r}")
    return compile_regions("style", name, source, sorted(_STYLES.glob(_INPUTS[name])),
                           lambda css: re.sub(r"(?<!\w)aw-", "f50-", css))
