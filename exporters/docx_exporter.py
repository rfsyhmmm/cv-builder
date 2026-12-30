# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

from io import BytesIO

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

from .common import (
    as_dict,
    as_dict_list,
    enabled,
    join_contact,
    non_empty,
    normalize_custom_blocks,
    pack_12col_rows,
    resolve_layout,
    resolve_order,
    resolve_paper_size,
    sanitize_text,
)
from .image_utils import decode_profile_photo


def _norm(val) -> str:
    return sanitize_text(val, preserve_spaces=False, winansi_only=False)


def _norm_keep_spaces(val) -> str:
    return sanitize_text(val, preserve_spaces=True, winansi_only=False)


def _add_bottom_border(paragraph, color_hex: str = "222222", sz: str = "6"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), sz)
    bottom.set(qn("w:space"), "2")
    bottom.set(qn("w:color"), color_hex)
    pBdr.append(bottom)
    pPr.append(pBdr)


def _clear_table_borders_and_margins(table, fixed_width_dxa: int = None):
    tblPr = table._tbl.tblPr
    tblLayout = OxmlElement("w:tblLayout")
    tblLayout.set(qn("w:type"), "fixed")
    tblPr.append(tblLayout)

    if fixed_width_dxa:
        tblW = OxmlElement("w:tblW")
        tblW.set(qn("w:w"), str(fixed_width_dxa))
        tblW.set(qn("w:type"), "dxa")
        tblPr.append(tblW)

    borders = OxmlElement("w:tblBorders")
    for side in ("top", "left", "bottom", "right", "insideH", "insideV"):
        b = OxmlElement(f"w:{side}")
        b.set(qn("w:val"), "none")
        borders.append(b)
    tblPr.append(borders)

    cellMar = OxmlElement("w:tblCellMar")
    for side in ("top", "left", "bottom", "right"):
        m = OxmlElement(f"w:{side}")
        m.set(qn("w:w"), "0")
        m.set(qn("w:type"), "dxa")
        cellMar.append(m)
    tblPr.append(cellMar)


def _set_cell_padding(cell, left_dxa: int = 0, right_dxa: int = 0, bottom_dxa: int = 0):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("left", left_dxa), ("right", right_dxa), ("bottom", bottom_dxa)):
        if val:
            el = OxmlElement(f"w:{side}")
            el.set(qn("w:w"), str(val))
            el.set(qn("w:type"), "dxa")
            tcMar.append(el)
    tcPr.append(tcMar)


def _set_run_font(run, font_name: str, size_pt: float, bold: bool = False, italic: bool = False, color=None):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color


def generate_docx_bytes(data: dict) -> bytes:
    """Generate native DOCX supporting all 5 layouts, dynamic sectionOrder, and 12-col custom grid sections."""
    data = as_dict(data)
    layout = resolve_layout(data)
    paper_size = resolve_paper_size(data)
    personal = as_dict(data.get("personal"))

    doc = Document()
    section = doc.sections[0]

    if paper_size == "LETTER":
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
    else:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)

    if layout == "jakes":
        margin_x, margin_y, font_name, body_pt, name_pt, sec_pt, centered, contact_sep, border_hex, upper_sec = 0.5, 0.44, "Georgia", 9.5, 17, 10.5, True, " | ", "000000", True
    elif layout == "harvard":
        margin_x, margin_y, font_name, body_pt, name_pt, sec_pt, centered, contact_sep, border_hex, upper_sec = 0.62, 0.47, "Times New Roman", 10.0, 16.0, 10.0, True, " • ", "000000", True
    elif layout == "hybrid":
        margin_x, margin_y, font_name, body_pt, name_pt, sec_pt, centered, contact_sep, border_hex, upper_sec = 0.7, 0.55, "Calibri", 10.5, 18, 10.5, False, " • ", "374151", True
    elif layout == "id_photo":
        margin_x, margin_y, font_name, body_pt, name_pt, sec_pt, centered, contact_sep, border_hex, upper_sec = 0.62, 0.47, "Arial", 9.5, 16.5, 11.2, False, " | ", "111827", False
    else:
        margin_x, margin_y, font_name, body_pt, name_pt, sec_pt, centered, contact_sep, border_hex, upper_sec = 0.72, 0.56, "Calibri", 10.5, 17.5, 10.5, False, " | ", "4B5563", True

    section.top_margin = Inches(margin_y)
    section.bottom_margin = Inches(margin_y)
    section.left_margin = Inches(margin_x)
    section.right_margin = Inches(margin_x)
    usable_width = section.page_width - section.left_margin - section.right_margin

    dark = RGBColor(0x11, 0x18, 0x27)
    muted = RGBColor(0x37, 0x41, 0x51)
    gray = RGBColor(0x6B, 0x72, 0x80)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = font_name
    normal_style.font.size = Pt(body_pt)
    normal_style.font.color.rgb = dark

    def add_section_header(title: str):
        clean_title = _norm(title)
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(clean_title.upper() if upper_sec else clean_title)
        _set_run_font(r, font_name, sec_pt, bold=True, color=dark)
        _add_bottom_border(p, color_hex=border_hex, sz="8" if layout == "id_photo" else "6")
        return p

    def add_tab_row(left_parts, right_text: str, right_italic: bool = False, space_before: float = 2, space_after: float = 0):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(space_before)
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.tab_stops.add_tab_stop(usable_width, WD_TAB_ALIGNMENT.RIGHT)
        for text, bold, italic, color in left_parts:
            clean_part = _norm_keep_spaces(text)
            if clean_part:
                r = p.add_run(clean_part)
                _set_run_font(r, font_name, body_pt, bold=bold, italic=italic, color=color or dark)
        clean_right = _norm(right_text)
        if clean_right:
            r_tab = p.add_run(" \t" + clean_right)
            _set_run_font(r_tab, font_name, body_pt - 0.3, italic=right_italic, color=dark if layout == "id_photo" else muted)
        return p

    def add_bullet(text: str, prefix_bold: str = "", container=None, first_para=None):
        p = first_para if first_para is not None else (container.add_paragraph() if container else doc.add_paragraph())
        p.paragraph_format.left_indent = Inches(0.22)
        p.paragraph_format.first_line_indent = Inches(-0.14)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(1.5)
        _set_run_font(p.add_run("•  "), font_name, body_pt, color=dark)
        clean_prefix = _norm_keep_spaces(prefix_bold)
        if clean_prefix:
            _set_run_font(p.add_run(clean_prefix), font_name, body_pt, bold=True, color=dark)
        _set_run_font(p.add_run(_norm(text)), font_name, body_pt, color=dark)
        return p

    def add_body_line(prefix_bold: str, text: str, space_after: float = 2, container=None, first_para=None):
        p = first_para if first_para is not None else (container.add_paragraph() if container else doc.add_paragraph())
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(space_after)
        clean_prefix = _norm_keep_spaces(prefix_bold)
        if clean_prefix:
            _set_run_font(p.add_run(clean_prefix), font_name, body_pt, bold=True, color=dark)
        _set_run_font(p.add_run(_norm(text)), font_name, body_pt, color=dark)
        return p

    def add_extra_attrs(attrs, container=None, first_para=None):
        valid = [a for a in as_dict_list(attrs) if _norm(a.get("value"))]
        if not valid:
            return None
        p = first_para if first_para is not None else (container.add_paragraph() if container else doc.add_paragraph())
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(1.5)
        for idx, a in enumerate(valid):
            if idx > 0:
                _set_run_font(p.add_run("  |  "), font_name, body_pt - 0.4, color=muted)
            lbl, val = _norm(a.get("label")), _norm(a.get("value"))
            if lbl:
                _set_run_font(p.add_run(f"{lbl}: "), font_name, body_pt - 0.4, bold=True, color=muted)
            _set_run_font(p.add_run(val), font_name, body_pt - 0.4, color=muted)
        return p

    # Header
    full_name = _norm(personal.get("fullName")) or "YOUR NAME"
    headline = _norm(personal.get("headline"))
    contact_line = _norm(join_contact(personal, sep=contact_sep))

    if layout == "id_photo":
        photo_io = decode_profile_photo(personal.get("photo") or "")
        summary_txt = _norm(data.get("summary")) if enabled(data, "summary") else ""

        if photo_io:
            tbl = doc.add_table(rows=1, cols=2)
            tbl.alignment = WD_TABLE_ALIGNMENT.LEFT
            tbl.autofit = False
            _clear_table_borders_and_margins(tbl)
            left_w = Inches(1.22)
            c_left, c_right = tbl.rows[0].cells[0], tbl.rows[0].cells[1]
            c_left.width = left_w
            c_right.width = usable_width - left_w
            _set_cell_padding(c_left, right_dxa=220)

            p_img = c_left.paragraphs[0]
            p_img.paragraph_format.space_after = Pt(0)
            p_img.add_run().add_picture(photo_io, width=Inches(1.06), height=Inches(1.36))

            p_n = c_right.paragraphs[0]
            p_n.paragraph_format.space_after = Pt(2)
            _set_run_font(p_n.add_run(full_name.upper()), font_name, name_pt, bold=True, color=dark)
            if contact_line:
                p_c = c_right.add_paragraph()
                p_c.paragraph_format.space_after = Pt(4)
                _set_run_font(p_c.add_run(contact_line), font_name, body_pt - 0.6, color=gray)
            if summary_txt:
                p_s = c_right.add_paragraph()
                p_s.paragraph_format.space_after = Pt(2)
                _set_run_font(p_s.add_run(summary_txt), font_name, body_pt, color=dark)
        else:
            p_n = doc.add_paragraph()
            p_n.paragraph_format.space_after = Pt(2)
            _set_run_font(p_n.add_run(full_name.upper()), font_name, name_pt, bold=True, color=dark)
            if contact_line:
                p_c = doc.add_paragraph()
                p_c.paragraph_format.space_after = Pt(4)
                _set_run_font(p_c.add_run(contact_line), font_name, body_pt - 0.6, color=gray)
            if summary_txt:
                add_body_line("", summary_txt, space_after=4)
    else:
        p_name = doc.add_paragraph()
        p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER if centered else WD_ALIGN_PARAGRAPH.LEFT
        p_name.paragraph_format.space_after = Pt(1)
        _set_run_font(p_name.add_run(full_name.upper() if layout in ("classic", "harvard", "hybrid") else full_name), font_name, name_pt, bold=True, color=dark)
        if headline and layout in ("classic", "hybrid"):
            p_hl = doc.add_paragraph()
            p_hl.alignment = WD_ALIGN_PARAGRAPH.CENTER if centered else WD_ALIGN_PARAGRAPH.LEFT
            p_hl.paragraph_format.space_after = Pt(1.5)
            _set_run_font(p_hl.add_run(headline), font_name, body_pt + 0.5, bold=(layout == "hybrid"), color=muted)
        if contact_line:
            p_c = doc.add_paragraph()
            p_c.alignment = WD_ALIGN_PARAGRAPH.CENTER if centered else WD_ALIGN_PARAGRAPH.LEFT
            p_c.paragraph_format.space_after = Pt(4)
            _set_run_font(p_c.add_run(contact_line), font_name, body_pt - 0.8, color=muted)
            if layout in ("classic", "harvard", "hybrid"):
                _add_bottom_border(p_c, color_hex="111827", sz="10" if layout != "harvard" else "6")

    def add_summary():
        if layout == "id_photo" or not enabled(data, "summary"):
            return
        summary = _norm(data.get("summary"))
        if not summary:
            return
        add_section_header("Summary")
        add_body_line("", summary, space_after=3)

    def add_experience():
        if not enabled(data, "experience"):
            return
        valid = [e for e in as_dict_list(data.get("experience")) if _norm(e.get("role")) or _norm(e.get("company"))]
        if not valid:
            return
        add_section_header("Experience" if layout in ("harvard", "jakes") else "Work Experience")
        for idx, exp in enumerate(valid):
            role, company = _norm(exp.get("role")), _norm(exp.get("company"))
            loc, period = _norm(exp.get("location")), _norm(exp.get("period"))
            sb = 0 if idx == 0 else 4
            if layout == "harvard":
                add_tab_row([(company.upper(), True, False, dark)], loc, space_before=sb)
                add_tab_row([(role, False, True, muted)], period, right_italic=True, space_before=0, space_after=2)
            elif layout == "jakes":
                add_tab_row([(role, True, False, dark)], period, space_before=sb)
                add_tab_row([(company, False, True, muted)], loc, right_italic=True, space_before=0, space_after=1.5)
            elif layout == "id_photo":
                parts = [(company or role, True, False, dark)] + ([(f" - {loc}", False, False, gray)] if loc else [])
                add_tab_row(parts, period, space_before=sb, space_after=0.5)
                if company and role:
                    p_r = doc.add_paragraph()
                    p_r.paragraph_format.space_after = Pt(1.5)
                    _set_run_font(p_r.add_run(role), font_name, body_pt - 0.2, italic=True, color=muted)
            else:
                parts = [(role, True, False, dark)] + ([(f" - {company}", False, False, dark)] if company else [])
                add_tab_row(parts, period, space_before=sb)
                if loc:
                    p_loc = doc.add_paragraph()
                    p_loc.paragraph_format.space_after = Pt(1.5)
                    _set_run_font(p_loc.add_run(loc), font_name, body_pt - 0.5, italic=True, color=muted)
            add_extra_attrs(exp.get("extraFields"))
            for b in non_empty(exp.get("bullets")):
                add_bullet(b)

    def add_education():
        if not enabled(data, "education"):
            return
        valid = [e for e in as_dict_list(data.get("education")) if _norm(e.get("institution")) or _norm(e.get("degree"))]
        if not valid:
            return
        add_section_header("Education")
        for idx, edu in enumerate(valid):
            inst, deg = _norm(edu.get("institution")), _norm(edu.get("degree"))
            loc, period = _norm(edu.get("location")), _norm(edu.get("period"))
            sb = 0 if idx == 0 else 3
            if layout in ("harvard", "jakes"):
                add_tab_row([(inst.upper() if layout == "harvard" else inst, True, False, dark)], loc, space_before=sb)
                add_tab_row([(deg, False, True, muted)], period, right_italic=True, space_before=0, space_after=1.5)
            elif layout == "id_photo":
                parts = [(inst, True, False, dark)] + ([(f" - {loc}", False, False, gray)] if loc else [])
                add_tab_row(parts, period, space_before=sb, space_after=0.5)
                if deg:
                    p_d = doc.add_paragraph()
                    p_d.paragraph_format.space_after = Pt(1.5)
                    _set_run_font(p_d.add_run(deg), font_name, body_pt - 0.2, italic=True, color=muted)
            else:
                parts = [(inst, True, False, dark)] + ([(f" - {deg}", False, False, dark)] if deg else [])
                add_tab_row(parts, period, space_before=sb, space_after=1)
                if loc:
                    p_loc = doc.add_paragraph()
                    p_loc.paragraph_format.space_after = Pt(1)
                    _set_run_font(p_loc.add_run(loc), font_name, body_pt - 0.5, italic=True, color=muted)
            add_extra_attrs(edu.get("extraFields"))
            for d in non_empty(edu.get("details")):
                if layout in ("harvard", "id_photo"):
                    add_bullet(d)
                else:
                    add_body_line("", d, space_after=1.5)

    def add_projects():
        if not enabled(data, "projects"):
            return
        valid = [p for p in as_dict_list(data.get("projects")) if _norm(p.get("name"))]
        if not valid:
            return
        add_section_header("Projects")
        for idx, proj in enumerate(valid):
            name, stack, period = _norm(proj.get("name")), _norm(proj.get("techStack")), _norm(proj.get("period"))
            parts = [(name, True, False, dark)]
            if stack:
                c_stack = gray if layout == "id_photo" else muted
                parts += [(" | ", False, False, c_stack), (stack, False, True, c_stack)]
            add_tab_row(parts, period, space_before=(0 if idx == 0 else 3), space_after=1.5)
            add_extra_attrs(proj.get("extraFields"))
            for b in non_empty(proj.get("bullets")):
                add_bullet(b)

    def add_org_block(section_key: str, heading: str):
        if not enabled(data, section_key):
            return
        valid = [x for x in as_dict_list(data.get(section_key)) if _norm(x.get("organization")) or _norm(x.get("role"))]
        if not valid:
            return
        add_section_header(heading)
        for idx, item in enumerate(valid):
            org, role = _norm(item.get("organization")), _norm(item.get("role"))
            loc, period = _norm(item.get("location")), _norm(item.get("period"))
            sb = 0 if idx == 0 else 3
            if layout == "harvard":
                add_tab_row([(org.upper(), True, False, dark)], loc, space_before=sb)
                add_tab_row([(role, False, True, muted)], period, right_italic=True, space_before=0, space_after=1.5)
            elif layout == "id_photo":
                parts = [(org or role, True, False, dark)] + ([(f" - {loc}", False, False, gray)] if loc else [])
                add_tab_row(parts, period, space_before=sb, space_after=0.5)
                if org and role:
                    p_r = doc.add_paragraph()
                    p_r.paragraph_format.space_after = Pt(1.5)
                    _set_run_font(p_r.add_run(role), font_name, body_pt - 0.2, italic=True, color=muted)
            else:
                parts = [(role, True, False, dark)] + ([(f" - {org}", False, False, dark)] if org else [])
                add_tab_row(parts, period, space_before=sb, space_after=1.5)
            add_extra_attrs(item.get("extraFields"))
            for b in non_empty(item.get("bullets")):
                add_bullet(b)

    def add_awards():
        if not enabled(data, "awards"):
            return
        valid = [a for a in as_dict_list(data.get("awards")) if _norm(a.get("title"))]
        if not valid:
            return
        add_section_header("Achievements & Awards")
        for idx, item in enumerate(valid):
            title, issuer, year = _norm(item.get("title")), _norm(item.get("issuer")), _norm(item.get("year"))
            parts = [(title, True, False, dark)] + ([(f" - {issuer}", False, False, gray if layout == "id_photo" else dark)] if issuer else [])
            add_tab_row(parts, year, space_before=(0 if idx == 0 else 1.5), space_after=1.5)
            add_extra_attrs(item.get("extraFields"))

    def add_courses():
        if not enabled(data, "courses"):
            return
        valid = [c for c in as_dict_list(data.get("courses")) if _norm(c.get("name"))]
        if not valid:
            return
        add_section_header("Certifications & Training")
        for idx, item in enumerate(valid):
            name, provider, year = _norm(item.get("name")), _norm(item.get("provider")), _norm(item.get("year"))
            parts = [(name, True, False, dark)] + ([(f" - {provider}", False, False, gray if layout == "id_photo" else dark)] if provider else [])
            add_tab_row(parts, year, space_before=(0 if idx == 0 else 1.5), space_after=1.5)
            add_extra_attrs(item.get("extraFields"))

    def add_skills():
        if not enabled(data, "skills"):
            return
        skills = [s for s in as_dict_list(data.get("skills")) if _norm(s.get("items"))]
        languages = _norm(data.get("languages"))
        if not skills and not languages:
            return
        title = "Technical Skills" if layout == "jakes" else "Core Competencies" if layout == "hybrid" else "Skills & Languages"
        add_section_header(title)
        for s in skills:
            cat = _norm(s.get("category")) or "Skills"
            items = _norm(s.get("items"))
            if layout == "id_photo":
                add_bullet(items, prefix_bold=f"{cat}: ")
            else:
                add_body_line(f"{cat}: ", items, space_after=1.5)
        if languages:
            if layout == "id_photo":
                add_bullet(languages, prefix_bold="Languages: ")
            else:
                add_body_line("Languages: ", languages, space_after=1.5)

    def _fill_block_in_cell(cell, b: dict):
        used_first = False

        def next_p():
            nonlocal used_first
            if not used_first:
                used_first = True
                return cell.paragraphs[0]
            return cell.add_paragraph()

        lbl, sub, meta = _norm(b.get("label")), _norm(b.get("sublabel")), _norm(b.get("metaRight"))
        raw_val = _norm(b.get("value"))
        lines = [ln.strip() for ln in raw_val.split("\n") if ln.strip()]

        if lbl:
            p = next_p()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(1)
            _set_run_font(p.add_run(lbl), font_name, body_pt, bold=True, color=dark)
            if meta:
                _set_run_font(p.add_run(f" ({meta})"), font_name, body_pt - 0.5, color=gray)
        if sub:
            p = next_p()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(1)
            _set_run_font(p.add_run(sub), font_name, body_pt - 0.2, italic=True, color=muted)

        valid_attrs = [a for a in as_dict_list(b.get("extraFields")) if _norm(a.get("value"))]
        if valid_attrs:
            add_extra_attrs(valid_attrs, container=cell, first_para=next_p())

        if len(lines) == 1 and not lines[0].startswith("- "):
            add_body_line("", lines[0], space_after=1.5, container=cell, first_para=next_p())
        else:
            for ln in lines:
                txt = ln[2:].strip() if ln.startswith("- ") else ln
                add_bullet(txt, container=cell, first_para=next_p())

    def add_custom_section(cs: dict):
        if not cs.get("enabled", True):
            return
        sec_title = _norm(cs.get("title"))
        raw_blocks = normalize_custom_blocks(cs)
        valid_blocks = [
            b for b in raw_blocks
            if _norm(b.get("label"))
            or _norm(b.get("sublabel"))
            or _norm(b.get("value"))
            or any(_norm(a.get("value")) for a in as_dict_list(b.get("extraFields")))
        ]
        if not sec_title or not valid_blocks:
            return

        add_section_header(sec_title)
        direction = _norm(cs.get("direction") or "vertical").lower()

        if direction == "vertical":
            for idx, b in enumerate(valid_blocks):
                lbl, sub, meta = _norm(b.get("label")), _norm(b.get("sublabel")), _norm(b.get("metaRight"))
                raw_val = _norm(b.get("value"))
                lines = [ln.strip() for ln in raw_val.split("\n") if ln.strip()]
                sb = 0 if idx == 0 else 3
                if lbl or meta:
                    if layout == "harvard" and sub:
                        add_tab_row([(lbl.upper(), True, False, dark)], meta, space_before=sb)
                        p_s = doc.add_paragraph()
                        p_s.paragraph_format.space_after = Pt(1.5)
                        _set_run_font(p_s.add_run(sub), font_name, body_pt - 0.2, italic=True, color=muted)
                    elif layout == "id_photo":
                        parts = [(lbl, True, False, dark)] + ([(f" - {sub}", False, False, gray)] if sub else [])
                        add_tab_row(parts, meta, space_before=sb, space_after=0.5)
                    else:
                        parts = [(lbl, True, False, dark)] + ([(f" - {sub}", False, False, dark)] if sub else [])
                        add_tab_row(parts, meta, space_before=sb, space_after=1)
                elif sub:
                    p_s = doc.add_paragraph()
                    p_s.paragraph_format.space_before = Pt(sb)
                    p_s.paragraph_format.space_after = Pt(1.5)
                    _set_run_font(p_s.add_run(sub), font_name, body_pt - 0.2, italic=True, color=muted)
                add_extra_attrs(b.get("extraFields"))
                if len(lines) == 1 and not lines[0].startswith("- "):
                    add_body_line("", lines[0], space_after=1.5)
                else:
                    for ln in lines:
                        txt = ln[2:].strip() if ln.startswith("- ") else ln
                        add_bullet(txt)
        else:
            rows = pack_12col_rows(valid_blocks)
            for r_idx, row in enumerate(rows):
                total_span = sum(s for _, s in row)
                ncols = len(row) + (1 if total_span < 12 else 0)
                tbl = doc.add_table(rows=1, cols=ncols)
                tbl.alignment = WD_TABLE_ALIGNMENT.LEFT
                tbl.autofit = False
                _clear_table_borders_and_margins(tbl, fixed_width_dxa=int(usable_width // 635))
                for ci, (b, span) in enumerate(row):
                    cell = tbl.rows[0].cells[ci]
                    cell.width = int(usable_width * (span / 12.0))
                    _set_cell_padding(
                        cell,
                        left_dxa=90 if ci > 0 else 0,
                        right_dxa=90 if ci < ncols - 1 else 0,
                        bottom_dxa=60 if r_idx < len(rows) - 1 else 0,
                    )
                    _fill_block_in_cell(cell, b)
                if total_span < 12:
                    filler = tbl.rows[0].cells[-1]
                    filler.width = int(usable_width * ((12 - total_span) / 12.0))

    custom_map = {}
    for cs in as_dict_list(data.get("customSections")):
        cid = sanitize_text(cs.get("id"))
        if cid:
            custom_map[cid] = cs

    dispatch = {
        "summary": add_summary,
        "education": add_education,
        "experience": add_experience,
        "volunteering": lambda: add_org_block("volunteering", "Volunteering & Community Service"),
        "leadership": lambda: add_org_block("leadership", "Leadership & Organizations"),
        "projects": add_projects,
        "awards": add_awards,
        "courses": add_courses,
        "skills": add_skills,
    }

    for sec_key in resolve_order(data, layout):
        if sec_key in dispatch:
            dispatch[sec_key]()
        elif sec_key in custom_map:
            add_custom_section(custom_map[sec_key])

    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()
