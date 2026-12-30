# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4, LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    HRFlowable,
    Image as RLImage,
    LayoutError,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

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


def _norm_pdf(val) -> str:
    return sanitize_text(val, winansi_only=True)


def _clean(val) -> str:
    return escape(_norm_pdf(val))


def _clean_upper(val) -> str:
    return escape(_norm_pdf(val).upper())


def _split_row(
    left_html: str,
    right_plain: str,
    left_style,
    right_style,
    usable_width: float,
    right_italic: bool = False,
    space_after: float = 0,
):
    """Align left & right text flush to exact Frame width (0pt left/right drift)."""
    right_text = _norm_pdf(right_plain)
    right_html = f"<i>{_clean(right_text)}</i>" if (right_italic and right_text) else _clean(right_text)

    if right_text:
        measured = stringWidth(right_text, right_style.fontName, right_style.fontSize) + 10
        right_w = min(max(measured, 52), usable_width * 0.34)
    else:
        right_w = 1
    left_w = usable_width - right_w

    t = Table(
        [[Paragraph(left_html, left_style), Paragraph(right_html, right_style)]],
        colWidths=[left_w, right_w],
        hAlign="LEFT",
    )
    t.setStyle(
        TableStyle(
            [
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), space_after),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return t


def _section_heading(
    title: str,
    style,
    usable_width: float,
    rule_color=colors.HexColor("#222222"),
    rule_thickness=0.75,
    uppercase: bool = True,
):
    text = _clean_upper(title) if uppercase else _clean(title)
    hr = HRFlowable(width=usable_width, thickness=rule_thickness, color=rule_color, spaceBefore=1.5, spaceAfter=3.5, hAlign="LEFT")
    hr.keepWithNext = True
    return [Spacer(1, 6), Paragraph(text, style), hr]


def generate_pdf_bytes(data: dict) -> bytes:
    """Generate a 100% vector, text-searchable PDF with exact 0.00pt margins, dynamic sectionOrder, and 12-col custom grids."""
    data = as_dict(data)
    layout = resolve_layout(data)
    paper = LETTER if resolve_paper_size(data) == "LETTER" else A4
    personal = as_dict(data.get("personal"))

    if layout == "jakes":
        margin_x, margin_y = 0.5 * inch, 0.44 * inch
        base_font, bold_font, italic_font = "Times-Roman", "Times-Bold", "Times-Italic"
        body_size, leading, name_size, sec_size = 9.8, 12.6, 17.5, 10.5
        centered_header, contact_sep = True, "  |  "
        rule_color, rule_thick, upper_sec = colors.black, 0.8, True
    elif layout == "harvard":
        margin_x, margin_y = 0.62 * inch, 0.47 * inch
        base_font, bold_font, italic_font = "Times-Roman", "Times-Bold", "Times-Italic"
        body_size, leading, name_size, sec_size = 10.0, 12.4, 16.0, 10.0
        centered_header, contact_sep = True, "  •  "
        rule_color, rule_thick, upper_sec = colors.black, 0.75, True
    elif layout == "hybrid":
        margin_x, margin_y = 0.7 * inch, 0.55 * inch
        base_font, bold_font, italic_font = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
        body_size, leading, name_size, sec_size = 10.0, 13.5, 18, 10.2
        centered_header, contact_sep = False, "  •  "
        rule_color, rule_thick, upper_sec = colors.HexColor("#374151"), 0.75, True
    elif layout == "id_photo":
        margin_x, margin_y = 0.62 * inch, 0.47 * inch
        base_font, bold_font, italic_font = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
        body_size, leading, name_size, sec_size = 9.5, 12.6, 16.5, 11.2
        centered_header, contact_sep = False, " | "
        rule_color, rule_thick, upper_sec = colors.HexColor("#111827"), 1.0, False
    else:  # classic
        margin_x, margin_y = 0.72 * inch, 0.56 * inch
        base_font, bold_font, italic_font = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
        body_size, leading, name_size, sec_size = 10.0, 13.5, 17.5, 10.2
        centered_header, contact_sep = False, "  |  "
        rule_color, rule_thick, upper_sec = colors.HexColor("#4B5563"), 0.6, True

    usable_width = paper[0] - (2 * margin_x)
    usable_height = paper[1] - (2 * margin_y)
    align_hdr = TA_CENTER if centered_header else TA_LEFT

    s_name = ParagraphStyle("Name", fontName=bold_font, fontSize=name_size, leading=name_size + 3.5, alignment=align_hdr, textColor=colors.HexColor("#111827"), splitLongWords=1)
    s_headline = ParagraphStyle("Headline", fontName=bold_font if layout == "hybrid" else base_font, fontSize=body_size + 0.5, leading=leading, alignment=align_hdr, textColor=colors.HexColor("#374151"), spaceBefore=1, splitLongWords=1)
    s_contact = ParagraphStyle("Contact", fontName=base_font, fontSize=body_size - 0.6, leading=leading - 0.8, alignment=align_hdr, textColor=colors.HexColor("#6B7280") if layout == "id_photo" else colors.HexColor("#374151"), spaceBefore=2, spaceAfter=4, splitLongWords=1)
    s_sec = ParagraphStyle("Section", fontName=bold_font, fontSize=sec_size, leading=sec_size + 2.5, textColor=colors.HexColor("#111827"), keepWithNext=True, splitLongWords=1)
    s_bold = ParagraphStyle("Bold", fontName=bold_font, fontSize=body_size, leading=leading, textColor=colors.HexColor("#111827"), splitLongWords=1)
    s_italic = ParagraphStyle("Italic", fontName=italic_font, fontSize=body_size - 0.2, leading=leading - 0.4, textColor=colors.HexColor("#374151"), splitLongWords=1)
    s_right = ParagraphStyle("Right", fontName=base_font, fontSize=body_size - 0.3, leading=leading, alignment=TA_RIGHT, textColor=colors.HexColor("#111827") if layout == "id_photo" else colors.HexColor("#374151"), splitLongWords=1)
    s_right_italic = ParagraphStyle("RightItalic", fontName=italic_font, fontSize=body_size - 0.4, leading=leading - 0.5, alignment=TA_RIGHT, textColor=colors.HexColor("#4B5563"), splitLongWords=1)
    s_body = ParagraphStyle("Body", fontName=base_font, fontSize=body_size, leading=leading, textColor=colors.HexColor("#1F2937"), spaceAfter=2, splitLongWords=1)
    s_meta = ParagraphStyle("Meta", fontName=base_font, fontSize=body_size - 0.4, leading=leading - 0.5, textColor=colors.HexColor("#374151"), spaceAfter=1.5, splitLongWords=1)
    s_bullet = ParagraphStyle("Bullet", fontName=base_font, fontSize=body_size, leading=leading, leftIndent=15, firstLineIndent=-10, textColor=colors.HexColor("#1F2937"), spaceAfter=1.5, splitLongWords=1)

    full_name = _norm_pdf(personal.get("fullName")) or "YOUR NAME"
    headline = _norm_pdf(personal.get("headline"))
    contact_line = join_contact(personal, sep=contact_sep, fmt_fn=escape, winansi_only=True)

    def _build_story(flatten_horizontal_grids: bool = False):
        story = []

        def add_extra_attrs(attrs, target_list=None):
            valid = [a for a in as_dict_list(attrs) if _norm_pdf(a.get("value"))]
            if not valid:
                return
            chunks = []
            for a in valid:
                lbl = _norm_pdf(a.get("label"))
                val = _norm_pdf(a.get("value"))
                chunks.append(f"<b>{escape(lbl)}:</b> {escape(val)}" if lbl else escape(val))
            dest = target_list if target_list is not None else story
            dest.append(Paragraph("  |  ".join(chunks), s_meta))

        if layout == "id_photo":
            right_flow = [Paragraph(_clean_upper(full_name), s_name)]
            if contact_line:
                right_flow.append(Paragraph(contact_line, s_contact))
            if enabled(data, "summary"):
                summary_txt = _norm_pdf(data.get("summary"))
                if summary_txt:
                    right_flow.append(Paragraph(escape(summary_txt), s_body))

            photo_io = decode_profile_photo(personal.get("photo") or "")
            if photo_io:
                photo_w, photo_h, gap = 1.06 * inch, 1.36 * inch, 12
                img = RLImage(photo_io, width=photo_w, height=photo_h)
                hdr_tbl = Table([[img, right_flow]], colWidths=[photo_w + gap, usable_width - (photo_w + gap)], hAlign="LEFT")
                hdr_tbl.setStyle(TableStyle([
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (0, 0), gap),
                    ("RIGHTPADDING", (1, 0), (1, 0), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ]))
                story.append(hdr_tbl)
            else:
                story.extend(right_flow)
                story.append(Spacer(1, 3))
        else:
            story.append(Paragraph(_clean_upper(full_name) if layout in ("classic", "harvard", "hybrid") else _clean(full_name), s_name))
            if headline and layout in ("classic", "hybrid"):
                story.append(Paragraph(escape(headline), s_headline))
            if contact_line:
                story.append(Paragraph(contact_line, s_contact))
            if layout in ("classic", "harvard", "hybrid"):
                story.append(HRFlowable(width=usable_width, thickness=1.2 if layout != "harvard" else 0.9, color=colors.HexColor("#111827"), spaceBefore=2, spaceAfter=4, hAlign="LEFT"))

        def add_summary():
            if layout == "id_photo" or not enabled(data, "summary"):
                return
            summary = _norm_pdf(data.get("summary"))
            if not summary:
                return
            story.extend(_section_heading("Summary", s_sec, usable_width, rule_color, rule_thick, upper_sec))
            story.append(Paragraph(escape(summary), s_body))

        def add_experience():
            if not enabled(data, "experience"):
                return
            valid = [e for e in as_dict_list(data.get("experience")) if _norm_pdf(e.get("role")) or _norm_pdf(e.get("company"))]
            if not valid:
                return
            title = "Experience" if layout in ("harvard", "jakes") else "Work Experience"
            story.extend(_section_heading(title, s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for idx, exp in enumerate(valid):
                role_raw, company_raw = _norm_pdf(exp.get("role")), _norm_pdf(exp.get("company"))
                role, company = escape(role_raw), escape(company_raw)
                location, period = _norm_pdf(exp.get("location")), _norm_pdf(exp.get("period"))
                if layout == "harvard":
                    story.append(_split_row(f"<b>{escape(company_raw.upper())}</b>", location, s_bold, s_right, usable_width, False, 0))
                    story.append(_split_row(f"<i>{role}</i>", period, s_italic, s_right_italic, usable_width, True, 2))
                elif layout == "jakes":
                    story.append(_split_row(f"<b>{role}</b>", period, s_bold, s_right, usable_width, False, 0))
                    story.append(_split_row(f"<i>{company}</i>", location, s_italic, s_right_italic, usable_width, True, 2))
                elif layout == "id_photo":
                    loc_html = f'<font color="#6B7280"> - {escape(location)}</font>' if location else ""
                    story.append(_split_row(f"<b>{company or role}</b>{loc_html}", period, s_body, s_right, usable_width, False, 0.5))
                    if company and role:
                        story.append(Paragraph(f"<i>{role}</i>", s_italic))
                else:
                    left = f"<b>{role}</b>" + (f" - {company}" if company else "")
                    story.append(_split_row(left, period, s_bold, s_right, usable_width, False, 0))
                    if location:
                        story.append(Paragraph(f"<i>{escape(location)}</i>", s_italic))
                add_extra_attrs(exp.get("extraFields"))
                for b in non_empty(exp.get("bullets"), winansi_only=True):
                    story.append(Paragraph(f"•&nbsp; {escape(b)}", s_bullet))
                if idx < len(valid) - 1:
                    story.append(Spacer(1, 4))

        def add_education():
            if not enabled(data, "education"):
                return
            valid = [e for e in as_dict_list(data.get("education")) if _norm_pdf(e.get("institution")) or _norm_pdf(e.get("degree"))]
            if not valid:
                return
            story.extend(_section_heading("Education", s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for idx, edu in enumerate(valid):
                inst_raw, deg_raw = _norm_pdf(edu.get("institution")), _norm_pdf(edu.get("degree"))
                inst, deg = escape(inst_raw), escape(deg_raw)
                loc, period = _norm_pdf(edu.get("location")), _norm_pdf(edu.get("period"))
                if layout in ("harvard", "jakes"):
                    inst_disp = escape(inst_raw.upper()) if layout == "harvard" else inst
                    story.append(_split_row(f"<b>{inst_disp}</b>", loc, s_bold, s_right, usable_width, False, 0))
                    story.append(_split_row(f"<i>{deg}</i>", period, s_italic, s_right_italic, usable_width, True, 1.5))
                elif layout == "id_photo":
                    loc_html = f'<font color="#6B7280"> - {escape(loc)}</font>' if loc else ""
                    story.append(_split_row(f"<b>{inst}</b>{loc_html}", period, s_body, s_right, usable_width, False, 0.5))
                    if deg:
                        story.append(Paragraph(f"<i>{deg}</i>", s_italic))
                else:
                    left = f"<b>{inst}</b>" + (f" - {deg}" if deg else "")
                    story.append(_split_row(left, period, s_bold, s_right, usable_width, False, 1))
                    if loc:
                        story.append(Paragraph(f"<i>{escape(loc)}</i>", s_italic))
                add_extra_attrs(edu.get("extraFields"))
                for d in non_empty(edu.get("details"), winansi_only=True):
                    if layout in ("harvard", "id_photo"):
                        story.append(Paragraph(f"•&nbsp; {escape(d)}", s_bullet))
                    else:
                        story.append(Paragraph(escape(d), s_body))
                if idx < len(valid) - 1:
                    story.append(Spacer(1, 3))

        def add_projects():
            if not enabled(data, "projects"):
                return
            valid = [p for p in as_dict_list(data.get("projects")) if _norm_pdf(p.get("name"))]
            if not valid:
                return
            story.extend(_section_heading("Projects", s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for idx, proj in enumerate(valid):
                name, stack = _clean(proj.get("name")), _clean(proj.get("techStack"))
                period = _norm_pdf(proj.get("period"))
                if layout == "id_photo":
                    stack_html = f'<font color="#6B7280"> | <i>{stack}</i></font>' if stack else ""
                    left = f"<b>{name}</b>{stack_html}"
                else:
                    left = f"<b>{name}</b>" + (f" | <i>{stack}</i>" if stack else "")
                story.append(_split_row(left, period, s_body, s_right, usable_width, False, 1.5))
                add_extra_attrs(proj.get("extraFields"))
                for b in non_empty(proj.get("bullets"), winansi_only=True):
                    story.append(Paragraph(f"•&nbsp; {escape(b)}", s_bullet))
                if idx < len(valid) - 1:
                    story.append(Spacer(1, 3))

        def add_org_section(key: str, heading: str):
            if not enabled(data, key):
                return
            valid = [x for x in as_dict_list(data.get(key)) if _norm_pdf(x.get("organization")) or _norm_pdf(x.get("role"))]
            if not valid:
                return
            story.extend(_section_heading(heading, s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for idx, item in enumerate(valid):
                org_raw, role_raw = _norm_pdf(item.get("organization")), _norm_pdf(item.get("role"))
                org, role = escape(org_raw), escape(role_raw)
                loc, period = _norm_pdf(item.get("location")), _norm_pdf(item.get("period"))
                if layout == "harvard":
                    story.append(_split_row(f"<b>{escape(org_raw.upper())}</b>", loc, s_bold, s_right, usable_width, False, 0))
                    story.append(_split_row(f"<i>{role}</i>", period, s_italic, s_right_italic, usable_width, True, 1.5))
                elif layout == "id_photo":
                    loc_html = f'<font color="#6B7280"> - {escape(loc)}</font>' if loc else ""
                    story.append(_split_row(f"<b>{org or role}</b>{loc_html}", period, s_body, s_right, usable_width, False, 0.5))
                    if org and role:
                        story.append(Paragraph(f"<i>{role}</i>", s_italic))
                else:
                    left = f"<b>{role}</b>" + (f" - {org}" if org else "")
                    story.append(_split_row(left, period, s_bold, s_right, usable_width, False, 1.5))
                add_extra_attrs(item.get("extraFields"))
                for b in non_empty(item.get("bullets"), winansi_only=True):
                    story.append(Paragraph(f"•&nbsp; {escape(b)}", s_bullet))
                if idx < len(valid) - 1:
                    story.append(Spacer(1, 3))

        def add_awards():
            if not enabled(data, "awards"):
                return
            valid = [a for a in as_dict_list(data.get("awards")) if _norm_pdf(a.get("title"))]
            if not valid:
                return
            story.extend(_section_heading("Achievements & Awards", s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for item in valid:
                title, issuer = _clean(item.get("title")), _clean(item.get("issuer"))
                year = _norm_pdf(item.get("year"))
                issuer_html = f'<font color="#6B7280"> - {issuer}</font>' if (issuer and layout == "id_photo") else (f" - {issuer}" if issuer else "")
                story.append(_split_row(f"<b>{title}</b>{issuer_html}", year, s_body, s_right, usable_width, False, 1.5))
                add_extra_attrs(item.get("extraFields"))

        def add_courses():
            if not enabled(data, "courses"):
                return
            valid = [c for c in as_dict_list(data.get("courses")) if _norm_pdf(c.get("name"))]
            if not valid:
                return
            story.extend(_section_heading("Certifications & Training", s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for item in valid:
                name, provider = _clean(item.get("name")), _clean(item.get("provider"))
                year = _norm_pdf(item.get("year"))
                prov_html = f'<font color="#6B7280"> - {provider}</font>' if (provider and layout == "id_photo") else (f" - {provider}" if provider else "")
                story.append(_split_row(f"<b>{name}</b>{prov_html}", year, s_body, s_right, usable_width, False, 1.5))
                add_extra_attrs(item.get("extraFields"))

        def add_skills():
            if not enabled(data, "skills"):
                return
            skills = [s for s in as_dict_list(data.get("skills")) if _norm_pdf(s.get("items"))]
            languages = _norm_pdf(data.get("languages"))
            if not skills and not languages:
                return
            title = "Technical Skills" if layout == "jakes" else "Core Competencies" if layout == "hybrid" else "Skills & Languages"
            story.extend(_section_heading(title, s_sec, usable_width, rule_color, rule_thick, upper_sec))
            for s in skills:
                cat = _clean(s.get("category") or "Skills")
                items = _clean(s.get("items"))
                if layout == "id_photo":
                    story.append(Paragraph(f"•&nbsp; <b>{cat}:</b> {items}", s_bullet))
                else:
                    story.append(Paragraph(f"<b>{cat}:</b> {items}", s_body))
            if languages:
                if layout == "id_photo":
                    story.append(Paragraph(f"•&nbsp; <b>Languages:</b> {escape(languages)}", s_bullet))
                else:
                    story.append(Paragraph(f"<b>Languages:</b> {escape(languages)}", s_body))

        def _render_block_flowables(b: dict, cell_width: float, is_horizontal: bool):
            flow = []
            lbl_raw = _norm_pdf(b.get("label"))
            lbl = escape(lbl_raw)
            sub = _clean(b.get("sublabel"))
            meta = _norm_pdf(b.get("metaRight"))
            raw_val = _norm_pdf(b.get("value"))
            lines = [ln.strip() for ln in raw_val.split("\n") if ln.strip()]

            if not is_horizontal and (lbl or meta):
                if layout == "harvard" and sub:
                    flow.append(_split_row(f"<b>{escape(lbl_raw.upper())}</b>", meta, s_bold, s_right, cell_width, False, 0))
                    flow.append(Paragraph(f"<i>{sub}</i>", s_italic))
                elif layout == "id_photo":
                    sub_html = f'<font color="#6B7280"> - {sub}</font>' if sub else ""
                    flow.append(_split_row(f"<b>{lbl}</b>{sub_html}", meta, s_body, s_right, cell_width, False, 0.5))
                else:
                    left = f"<b>{lbl}</b>" + (f" - {sub}" if sub else "")
                    flow.append(_split_row(left, meta, s_body, s_right, cell_width, False, 0.5))
            else:
                if lbl:
                    meta_part = f' <font color="#6B7280">({escape(meta)})</font>' if meta else ""
                    flow.append(Paragraph(f"<b>{lbl}</b>{meta_part}", s_body))
                if sub:
                    flow.append(Paragraph(f"<i>{sub}</i>", s_italic))

            add_extra_attrs(b.get("extraFields"), target_list=flow)

            if len(lines) == 1 and not lines[0].startswith("- "):
                flow.append(Paragraph(escape(lines[0]), s_body))
            else:
                for ln in lines:
                    txt = ln[2:].strip() if ln.startswith("- ") else ln
                    flow.append(Paragraph(f"•&nbsp; {escape(txt)}", s_bullet))
            return flow

        def add_custom_section(cs: dict):
            if not cs.get("enabled", True):
                return
            sec_title = _norm_pdf(cs.get("title"))
            raw_blocks = normalize_custom_blocks(cs, winansi_only=True)
            valid_blocks = [
                b for b in raw_blocks
                if _norm_pdf(b.get("label"))
                or _norm_pdf(b.get("sublabel"))
                or _norm_pdf(b.get("value"))
                or any(_norm_pdf(a.get("value")) for a in as_dict_list(b.get("extraFields")))
            ]
            if not sec_title or not valid_blocks:
                return

            story.extend(_section_heading(sec_title, s_sec, usable_width, rule_color, rule_thick, upper_sec))
            direction = _norm_pdf(cs.get("direction") or "vertical").lower()

            if direction == "vertical" or flatten_horizontal_grids:
                for idx, b in enumerate(valid_blocks):
                    story.extend(_render_block_flowables(b, usable_width, is_horizontal=False))
                    if idx < len(valid_blocks) - 1:
                        story.append(Spacer(1, 3))
            else:
                rows = pack_12col_rows(valid_blocks)
                for r_idx, row in enumerate(rows):
                    total_span = sum(s for _, s in row)
                    col_widths = [usable_width * (s / 12.0) for _, s in row]
                    cells = [_render_block_flowables(b, cw, is_horizontal=True) for (b, _), cw in zip(row, col_widths)]
                    if total_span < 12:
                        col_widths.append(usable_width * ((12 - total_span) / 12.0))
                        cells.append([Paragraph("", s_body)])
                    tbl = Table([cells], colWidths=col_widths, hAlign="LEFT")
                    style_cmds = [
                        ("TOPPADDING", (0, 0), (-1, -1), 0),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 3 if r_idx < len(rows) - 1 else 0),
                        ("VALIGN", (0, 0), (-1, -1), "TOP"),
                        ("LEFTPADDING", (0, 0), (0, 0), 0),
                        ("RIGHTPADDING", (-1, 0), (-1, 0), 0),
                    ]
                    for ci in range(len(cells)):
                        if ci > 0:
                            style_cmds.append(("LEFTPADDING", (ci, 0), (ci, 0), 5))
                        if ci < len(cells) - 1:
                            style_cmds.append(("RIGHTPADDING", (ci, 0), (ci, 0), 5))
                    tbl.setStyle(TableStyle(style_cmds))
                    story.append(tbl)

        custom_map = {}
        for cs in as_dict_list(data.get("customSections")):
            cid = sanitize_text(cs.get("id"))
            if cid:
                custom_map[cid] = cs

        dispatch = {
            "summary": add_summary,
            "education": add_education,
            "experience": add_experience,
            "volunteering": lambda: add_org_section("volunteering", "Volunteering & Community Service"),
            "leadership": lambda: add_org_section("leadership", "Leadership & Organizations"),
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

        return story

    def _render_doc(flatten_horizontal_grids: bool = False) -> bytes:
        buf = BytesIO()
        doc = BaseDocTemplate(
            buf,
            pagesize=paper,
            leftMargin=margin_x,
            rightMargin=margin_x,
            topMargin=margin_y,
            bottomMargin=margin_y,
            title=f"{full_name} - ATS Resume",
            author=_norm_pdf(personal.get("fullName")),
        )
        frame = Frame(margin_x, margin_y, usable_width, usable_height, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0, id="main")
        doc.addPageTemplates([PageTemplate(id="page", frames=[frame])])
        doc.build(_build_story(flatten_horizontal_grids=flatten_horizontal_grids))
        return buf.getvalue()

    try:
        return _render_doc(flatten_horizontal_grids=False)
    except LayoutError:
        return _render_doc(flatten_horizontal_grids=True)
