"""Build menu-f50v3.js from the live, standalone Airwork menu.

The generic script runs as-is. Its // @menu comments name overridable regions
(begin/end) and insertion points (slot). The profile supplies each region
exactly once in menu/*.js.inc, using omit to explicitly drop a generic block.
Keep shared changes outside those delimiters so both themes inherit them.
"""

from pathlib import Path
import re

from .regions import compile_regions

_FRAGMENTS = Path(__file__).with_name("menu")


def _namespace(source: str) -> str:
    # The tablet rail adds a field to the saved HTML. Keep the separate scroll
    # key at v1 and use v2 consistently for reading, clearing and saving HTML.
    key = "'airwork.nav.v1'"
    if source.count(key) != 5:
        raise ValueError("Unexpected navigation cache access pattern")
    source = source.replace(key, "'f50v3.nav.v2'").replace("'airwork.", "'f50v3.")
    source = re.sub(r"\bAirworkUI\b", "F50UI", source)
    # Include _awFoo properties, but never touch e.g. raw-host and drawNav.
    return re.sub(r"(?<![a-zA-Z0-9])aw(?=[-_:A-Z]|modal\b)", "f50", source)


def render(source: str) -> str:
    """Apply the profile to unmodified Airwork source, failing on template drift."""
    return compile_regions("menu", "menu-airwork.js", _namespace(source),
                           sorted(_FRAGMENTS.glob("*.js.inc")))
