"""Override named ucode regions without copying the shared page shell."""
import re
from pathlib import Path

from .regions import compile_regions


def render(name: str, source: str) -> str:
    path = Path(__file__).with_name("templates") / (name + ".inc")
    text = compile_regions("theme", name, source, [path])
    # The modem add-on's menus and actions are Chinese. Use the same locale
    # for shared accessibility labels, with no dependency on generic globals.
    text = re.sub(r"{{ (?:_f50_zh|is_zh) \? '([^']*)' : '[^']*' }}", r"\1", text)
    if re.search(r"\b(?:is_zh|_f50_zh|_f50_sub|brand_sub|raw_model|misans)\b", text):
        raise ValueError(f"{name}: unresolved generic variable")
    return (text.replace("'f50v3.theme'", "'f50.theme'")
                .replace("awmodal=1", "f50modal=1")
                .replace("-{{ nav_rev }}", "")
                .replace("系统概览</span>", "总览与排障</span>"))
