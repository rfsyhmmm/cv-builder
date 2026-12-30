# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

import re
from typing import Callable, Optional

VALID_LAYOUTS = frozenset({"classic", "harvard", "jakes", "hybrid", "id_photo"})
VALID_PAPERS = frozenset({"A4", "LETTER"})

DEFAULT_ORDERS = {
    "classic": ["summary", "education", "experience", "volunteering", "projects", "leadership", "awards", "courses", "skills"],
    "harvard": ["summary", "education", "experience", "volunteering", "leadership", "projects", "awards", "courses", "skills"],
    "jakes": ["summary", "education", "experience", "projects", "volunteering", "leadership", "awards", "courses", "skills"],
    "hybrid": ["summary", "skills", "education", "experience", "projects", "volunteering", "leadership", "awards", "courses"],
    "id_photo": ["experience", "education", "leadership", "volunteering", "projects", "awards", "courses", "skills"],
}

_XML_ILLEGAL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ufffe\uffff]")
_ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200d\ufeff]")

_UNICODE_REPL = str.maketrans({
    "\u2014": "-",
    "\u2013": "-",
    "\u2011": "-",
    "\u2212": "-",
    "\u2018": "'",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u00a0": " ",
    "\u25aa": "-",
    "\u25b8": "-",
    "\u2023": "-",
    "\u2713": "-",
    "\u2714": "-",
    "\u2611": "-",
})


def sanitize_text(val, preserve_spaces: bool = False, winansi_only: bool = False) -> str:
    """Safely coerce scalar to clean text: strips XML control chars, normalizes dashes/symbols, optional WinAnsi filter."""
    if val is None or isinstance(val, (dict, list, bool)):
        return ""
    s = str(val)
    s = _XML_ILLEGAL_RE.sub("", s)
    s = _ZERO_WIDTH_RE.sub("", s)
    s = s.translate(_UNICODE_REPL)
    s = s.replace("\u2026", "...").replace("\u2192", "->").replace("\u21d2", "->").replace("\u2190", "<-").replace("\u21d0", "<-")
    if winansi_only:
        s = s.encode("cp1252", errors="ignore").decode("cp1252")
    return s if preserve_spaces else s.strip()


def as_dict(val) -> dict:
    return val if isinstance(val, dict) else {}


def as_dict_list(val) -> list:
    if not isinstance(val, list):
        return []
    return [x for x in val if isinstance(x, dict)]


def non_empty(items, winansi_only: bool = False) -> list:
    if not isinstance(items, list):
        return []
    out = []
    for x in items:
        s = sanitize_text(x, winansi_only=winansi_only)
        if s:
            out.append(s)
    return out


def enabled(data: dict, key: str) -> bool:
    sec = data.get("enabledSections")
    if not isinstance(sec, dict):
        return True
    return bool(sec.get(key, True))


def resolve_layout(data: dict) -> str:
    raw = sanitize_text(data.get("layout") or "classic").lower()
    return raw if raw in VALID_LAYOUTS else "classic"


def resolve_paper_size(data: dict) -> str:
    raw = sanitize_text(data.get("paperSize") or "A4").upper()
    return raw if raw in VALID_PAPERS else "A4"


def join_contact(personal: dict, sep: str = "  |  ", fmt_fn: Optional[Callable[[str], str]] = None, winansi_only: bool = False) -> str:
    p = as_dict(personal)
    fmt = fmt_fn or (lambda s: s)
    parts = []
    for key in ("location", "phone", "email", "linkedin", "github", "portfolio"):
        val = sanitize_text(p.get(key), winansi_only=winansi_only)
        if val:
            parts.append(fmt(val))
    for cf in as_dict_list(p.get("customFields")):
        lbl = sanitize_text(cf.get("label"), winansi_only=winansi_only)
        val = sanitize_text(cf.get("value"), winansi_only=winansi_only)
        if val:
            parts.append(f"{fmt(lbl)}: {fmt(val)}" if lbl else fmt(val))
    return sep.join(parts)


def safe_span(val) -> int:
    try:
        n = int(val)
    except (TypeError, ValueError):
        return 12
    return max(1, min(12, n))


def normalize_custom_blocks(cs: dict, winansi_only: bool = False) -> list:
    """Support both 12-col custom `blocks` and legacy `items` safely."""
    blocks = cs.get("blocks")
    if isinstance(blocks, list):
        return [b for b in blocks if isinstance(b, dict)]
    out = []
    for it in as_dict_list(cs.get("items")):
        out.append(
            {
                "span": 12,
                "label": it.get("title") or "",
                "sublabel": it.get("subtitle") or "",
                "metaRight": it.get("metaRight") or "",
                "value": "\n".join(non_empty(it.get("bullets"), winansi_only=winansi_only)),
                "extraFields": as_dict_list(it.get("extraFields")),
            }
        )
    return out


def pack_12col_rows(blocks: list) -> list:
    rows, cur, cur_sum = [], [], 0
    for b in blocks:
        span = safe_span(b.get("span") or 12)
        if cur and cur_sum + span > 12:
            rows.append(cur)
            cur, cur_sum = [], 0
        cur.append((b, span))
        cur_sum += span
    if cur:
        rows.append(cur)
    return rows


def resolve_order(data: dict, layout: str) -> list:
    default_seq = list(DEFAULT_ORDERS.get(layout, DEFAULT_ORDERS["classic"]))
    custom_ids = [
        sanitize_text(cs.get("id"))
        for cs in as_dict_list(data.get("customSections"))
        if sanitize_text(cs.get("id"))
    ]
    raw_order = data.get("sectionOrder")
    if not isinstance(raw_order, list) or not raw_order:
        if "skills" in default_seq and layout != "hybrid":
            idx = default_seq.index("skills")
            return default_seq[:idx] + custom_ids + default_seq[idx:]
        return default_seq + custom_ids

    seen, ordered = set(), []
    for key in raw_order:
        k = sanitize_text(key)
        if k and k not in seen:
            ordered.append(k)
            seen.add(k)
    for key in default_seq + custom_ids:
        if key not in seen:
            ordered.append(key)
            seen.add(key)
    return ordered
