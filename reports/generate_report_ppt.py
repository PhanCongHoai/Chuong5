# -*- coding: utf-8 -*-
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.enum.text import MSO_VERTICAL_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt


OUTPUT_PATH = Path(__file__).with_name("Bao_cao_Chuong_5_Transformation_Based_Retrieval.pptx")

W = 13.333
H = 7.5

SERIF = "Georgia"
SANS = "Aptos"

BG = RGBColor(245, 241, 232)
PAPER = RGBColor(251, 248, 242)
PANEL = RGBColor(236, 228, 216)
PANEL_DARK = RGBColor(225, 214, 198)
INK = RGBColor(54, 42, 34)
MUTED = RGBColor(118, 101, 88)
LINE = RGBColor(193, 176, 159)
ACCENT = RGBColor(138, 110, 88)
ACCENT_SOFT = RGBColor(231, 221, 208)
ACCENT_ALT = RGBColor(213, 201, 186)
SUCCESS = RGBColor(96, 120, 96)
WHITE = RGBColor(255, 255, 255)


def style_run(run, *, size=18, color=INK, font=SANS, bold=False, italic=False):
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color


def add_textbox(
    slide,
    left,
    top,
    width,
    height,
    text="",
    *,
    size=18,
    color=INK,
    font=SANS,
    bold=False,
    italic=False,
    align=PP_ALIGN.LEFT,
    vertical=MSO_VERTICAL_ANCHOR.TOP,
):
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.vertical_anchor = vertical
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    style_run(run, size=size, color=color, font=font, bold=bold, italic=italic)
    return box


def add_rule(slide, left, top, width, *, color=LINE, height=0.02):
    rule = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.RECTANGLE,
        Inches(left),
        Inches(top),
        Inches(width),
        Inches(height),
    )
    rule.fill.solid()
    rule.fill.fore_color.rgb = color
    rule.line.fill.background()
    return rule


def add_panel(slide, left, top, width, height, *, fill=PAPER, line=LINE):
    panel = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(left),
        Inches(top),
        Inches(width),
        Inches(height),
    )
    panel.fill.solid()
    panel.fill.fore_color.rgb = fill
    panel.line.color.rgb = line
    return panel


def add_arch_panel(slide, left, top, width, height, *, fill=PANEL, line=LINE):
    arch_height = min(height, width * 1.1)
    oval = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.OVAL,
        Inches(left),
        Inches(top),
        Inches(width),
        Inches(arch_height),
    )
    oval.fill.solid()
    oval.fill.fore_color.rgb = fill
    oval.line.fill.background()

    body_top = top + arch_height / 2
    body_height = max(0.4, height - arch_height / 2)
    body = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.RECTANGLE,
        Inches(left),
        Inches(body_top),
        Inches(width),
        Inches(body_height),
    )
    body.fill.solid()
    body.fill.fore_color.rgb = fill
    body.line.fill.background()

    outline = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(left),
        Inches(top + 0.02),
        Inches(width),
        Inches(height - 0.02),
    )
    outline.fill.background()
    outline.line.color.rgb = line
    return outline


def set_base(slide, title, subtitle="", *, section="Chapter 5", page="01"):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG

    add_rule(slide, 0.72, 0.52, 1.3, color=ACCENT)
    add_textbox(
        slide,
        0.72,
        0.62,
        3.2,
        0.28,
        section.upper(),
        size=9,
        color=MUTED,
        font=SANS,
        bold=True,
    )
    add_textbox(
        slide,
        11.95,
        0.56,
        0.7,
        0.24,
        page,
        size=9,
        color=MUTED,
        font=SANS,
        align=PP_ALIGN.RIGHT,
    )
    add_rule(slide, 11.35, 0.66, 0.45, color=ACCENT, height=0.015)
    add_textbox(
        slide,
        0.82,
        0.92,
        8.8,
        0.86,
        title,
        size=27,
        color=INK,
        font=SERIF,
        bold=True,
    )
    if subtitle:
        add_textbox(
            slide,
            0.84,
            1.72,
            8.9,
            0.42,
            subtitle,
            size=12,
            color=MUTED,
            font=SANS,
            italic=True,
        )
    add_rule(slide, 0.82, 2.16, 11.7)


def add_cover(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG

    add_rule(slide, 0.74, 0.6, 1.55, color=ACCENT)
    add_textbox(
        slide,
        0.74,
        0.74,
        3.5,
        0.3,
        "BÁO CÁO HỌC PHẦN",
        size=10,
        color=MUTED,
        font=SANS,
        bold=True,
    )
    add_textbox(
        slide,
        0.74,
        1.28,
        6.9,
        1.85,
        "Chương 5\nTruy hồi ảnh dựa trên biến đổi",
        size=28,
        color=INK,
        font=SERIF,
        bold=True,
    )
    add_textbox(
        slide,
        0.78,
        3.18,
        5.5,
        0.7,
        "Transformation-Based Similarity Retrieval cho ví dụ TS1 và TS2",
        size=14,
        color=MUTED,
        font=SANS,
        italic=True,
    )
    add_rule(slide, 0.78, 4.02, 4.3)
    add_textbox(
        slide,
        0.78,
        4.18,
        4.95,
        1.15,
        "Nguồn: Principles of Multimedia Database Systems\nTrọng tâm: lý thuyết, công thức, thuật toán, kết quả.",
        size=12,
        color=INK,
        font=SANS,
    )
    add_textbox(
        slide,
        0.78,
        6.45,
        3.0,
        0.28,
        "Editorial brand presentation style",
        size=9,
        color=MUTED,
        font=SANS,
    )

    add_arch_panel(slide, 8.45, 0.92, 3.65, 5.72, fill=PANEL, line=LINE)
    add_textbox(
        slide,
        8.9,
        1.5,
        2.7,
        0.28,
        "TS1 vs TS2",
        size=10,
        color=MUTED,
        font=SANS,
        bold=True,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        slide,
        8.86,
        2.15,
        2.8,
        1.15,
        "Hệ thống chọn chuỗi có tổng cost nhỏ nhất.",
        size=18,
        color=INK,
        font=SERIF,
        italic=True,
        align=PP_ALIGN.CENTER,
    )
    add_rule(slide, 9.2, 3.48, 2.05, color=ACCENT)
    add_textbox(
        slide,
        8.98,
        3.75,
        2.55,
        1.45,
        "TS1 = 4\nTS2 = 3\nTS2 là phương án tối ưu.",
        size=13,
        color=INK,
        font=SANS,
        align=PP_ALIGN.CENTER,
    )
    dot = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.OVAL,
        Inches(11.55),
        Inches(0.82),
        Inches(0.22),
        Inches(0.22),
    )
    dot.fill.solid()
    dot.fill.fore_color.rgb = ACCENT
    dot.line.fill.background()


def add_bullet_panel(slide, left, top, width, height, title, bullets):
    add_panel(slide, left, top, width, height, fill=PAPER, line=LINE)
    add_textbox(
        slide,
        left + 0.26,
        top + 0.22,
        width - 0.52,
        0.35,
        title,
        size=14,
        color=INK,
        font=SERIF,
        bold=True,
    )
    add_rule(slide, left + 0.26, top + 0.63, width - 0.52, color=ACCENT_SOFT)

    box = slide.shapes.add_textbox(
        Inches(left + 0.26),
        Inches(top + 0.78),
        Inches(width - 0.52),
        Inches(height - 1.0),
    )
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True

    for index, bullet in enumerate(bullets):
        p = tf.paragraphs[0] if index == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        run = p.add_run()
        run.text = f"• {bullet}"
        style_run(run, size=13, color=INK, font=SANS)
        p.space_after = Pt(8)


def add_formula_panel(slide, left, top, width, height, label, formula, note):
    add_panel(slide, left, top, width, height, fill=ACCENT_SOFT, line=LINE)
    add_textbox(
        slide,
        left + 0.28,
        top + 0.22,
        width - 0.56,
        0.3,
        label,
        size=12,
        color=MUTED,
        font=SANS,
        bold=True,
    )
    add_textbox(
        slide,
        left + 0.28,
        top + 0.72,
        width - 0.56,
        0.62,
        formula,
        size=20,
        color=INK,
        font=SERIF,
        italic=True,
        bold=True,
    )
    add_textbox(
        slide,
        left + 0.28,
        top + 1.42,
        width - 0.56,
        height - 1.62,
        note,
        size=12,
        color=INK,
        font=SANS,
    )


def add_feature_panel(slide, left, top, width, height, title, items):
    add_panel(slide, left, top, width, height, fill=PAPER, line=LINE)
    add_textbox(
        slide,
        left + 0.28,
        top + 0.22,
        width - 0.56,
        0.36,
        title,
        size=16,
        color=INK,
        font=SERIF,
        bold=True,
    )
    add_rule(slide, left + 0.28, top + 0.7, width - 0.56, color=ACCENT_SOFT)

    for idx, item in enumerate(items):
        item_top = top + 0.92 + idx * 0.67
        add_textbox(
            slide,
            left + 0.32,
            item_top,
            width - 0.64,
            0.24,
            item[0],
            size=10,
            color=MUTED,
            font=SANS,
            bold=True,
        )
        add_textbox(
            slide,
            left + 0.32,
            item_top + 0.18,
            width - 0.64,
            0.3,
            item[1],
            size=13,
            color=INK,
            font=SANS,
        )


def add_table(slide, headers, rows, *, left, top, col_widths, row_h=0.56):
    x = left
    for header, width in zip(headers, col_widths):
        add_panel(slide, x, top, width, row_h, fill=PANEL_DARK, line=LINE)
        add_textbox(
            slide,
            x + 0.08,
            top + 0.11,
            width - 0.16,
            row_h - 0.16,
            header,
            size=11,
            color=INK,
            font=SANS,
            bold=True,
            align=PP_ALIGN.CENTER,
            vertical=MSO_VERTICAL_ANCHOR.MIDDLE,
        )
        x += width

    for row_idx, row in enumerate(rows, start=1):
        x = left
        row_fill = PAPER if row_idx % 2 else ACCENT_SOFT
        for value, width in zip(row, col_widths):
            add_panel(slide, x, top + row_h * row_idx, width, row_h, fill=row_fill, line=LINE)
            add_textbox(
                slide,
                x + 0.08,
                top + row_h * row_idx + 0.08,
                width - 0.16,
                row_h - 0.12,
                value,
                size=10.5,
                color=INK,
                font=SANS,
                align=PP_ALIGN.CENTER,
                vertical=MSO_VERTICAL_ANCHOR.MIDDLE,
            )
            x += width


def add_number_list(slide, items, *, left, top, width, start=1):
    for idx, text in enumerate(items, start=start):
        y = top + (idx - start) * 0.8
        circle = slide.shapes.add_shape(
            MSO_AUTO_SHAPE_TYPE.OVAL,
            Inches(left),
            Inches(y),
            Inches(0.42),
            Inches(0.42),
        )
        circle.fill.solid()
        circle.fill.fore_color.rgb = PAPER
        circle.line.color.rgb = ACCENT
        tf = circle.text_frame
        tf.clear()
        tf.vertical_anchor = MSO_VERTICAL_ANCHOR.MIDDLE
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        run = p.add_run()
        run.text = str(idx)
        style_run(run, size=11, color=ACCENT, font=SANS, bold=True)

        add_textbox(
            slide,
            left + 0.6,
            y - 0.02,
            width - 0.6,
            0.5,
            text,
            size=13,
            color=INK,
            font=SANS,
        )


def add_pull_quote(slide, left, top, width, height, title, text, *, tone=ACCENT_SOFT):
    add_panel(slide, left, top, width, height, fill=tone, line=LINE)
    add_textbox(
        slide,
        left + 0.28,
        top + 0.22,
        width - 0.56,
        0.24,
        title,
        size=10,
        color=MUTED,
        font=SANS,
        bold=True,
    )
    add_textbox(
        slide,
        left + 0.28,
        top + 0.56,
        width - 0.56,
        height - 0.84,
        text,
        size=19,
        color=INK,
        font=SERIF,
        italic=True,
        bold=True,
        align=PP_ALIGN.CENTER,
        vertical=MSO_VERTICAL_ANCHOR.MIDDLE,
    )


def add_metrics_grid(slide, metrics, *, left, top, col_width=2.7, row_h=1.15, gap=0.24):
    for idx, (label, value) in enumerate(metrics):
        row = idx // 2
        col = idx % 2
        x = left + col * (col_width + gap)
        y = top + row * (row_h + gap)
        add_panel(slide, x, y, col_width, row_h, fill=PAPER, line=LINE)
        add_textbox(
            slide,
            x + 0.2,
            y + 0.18,
            col_width - 0.4,
            0.22,
            label,
            size=10,
            color=MUTED,
            font=SANS,
            bold=True,
        )
        add_textbox(
            slide,
            x + 0.2,
            y + 0.48,
            col_width - 0.4,
            0.4,
            value,
            size=18,
            color=INK,
            font=SERIF,
            bold=True,
        )


def build_presentation():
    prs = Presentation()
    prs.slide_width = Inches(W)
    prs.slide_height = Inches(H)

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_cover(slide)

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Mục tiêu báo cáo",
        "Giữ đúng tinh thần Chương 5, nhưng trình bày gọn và sáng hơn.",
        page="02",
    )
    add_bullet_panel(
        slide,
        0.82,
        2.62,
        7.2,
        3.88,
        "Mục tiêu chính",
        [
            "Đo độ tương tự bằng chuỗi biến đổi thay vì khoảng cách tĩnh.",
            "Cho phép nhiều route ứng viên từ o1 sang o2.",
            "Tính cost rõ cho từng bước và chọn route nhỏ nhất.",
            "Trình bày kết quả đủ trực quan để demo và bảo vệ.",
        ],
    )
    add_pull_quote(
        slide,
        8.34,
        2.62,
        4.1,
        3.88,
        "Editorial note",
        "Ít chữ hơn, ý rõ hơn,\nvà vẫn giữ toàn bộ logic học thuật.",
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Cơ sở lý thuyết",
        "Transformation-based similarity retrieval",
        page="03",
    )
    add_bullet_panel(
        slide,
        0.82,
        2.62,
        5.58,
        3.96,
        "Ý tưởng cốt lõi",
        [
            "Độ giống nhau được đo bằng chi phí biến đổi nhỏ nhất.",
            "Mỗi operator trong TR đi kèm một cost function trong CF.",
            "Phải xét toàn bộ chuỗi hợp lệ, không chọn cảm tính.",
            "TS2 rẻ hơn TS1 vì cần tô ít pixel hơn.",
        ],
    )
    add_pull_quote(
        slide,
        6.7,
        2.62,
        5.74,
        1.74,
        "Concept",
        "Similarity = minimum transformation cost",
        tone=PANEL,
    )
    add_bullet_panel(
        slide,
        6.7,
        4.58,
        5.74,
        2.0,
        "Ngữ cảnh ví dụ",
        [
            "Cả TS1 và TS2 đều đưa o1 đến o2.",
            "Khác biệt nằm ở số bước paint và painted area.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Công thức lý thuyết",
        "Hai công thức cần nhớ khi đọc toàn bộ slide.",
        page="04",
    )
    add_formula_panel(
        slide,
        0.82,
        2.62,
        5.65,
        2.35,
        "Cost of a transformation sequence",
        "cost(TS) = Σ cost(to_i)",
        "Tổng cost bằng tổng cost của từng phép biến đổi trong chuỗi.",
    )
    add_formula_panel(
        slide,
        6.79,
        2.62,
        5.65,
        2.35,
        "Dissimilarity between objects",
        "dis(o, o') = min cost(TS)",
        "Lấy route có cost thấp nhất trong toàn bộ chuỗi hợp lệ.",
    )
    add_bullet_panel(
        slide,
        0.82,
        5.26,
        11.62,
        1.34,
        "Ý nghĩa triển khai",
        [
            "Hệ thống duyệt candidate routes, tính cost cho từng route, rồi xếp route rẻ nhất lên đầu.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Cost của từng operator",
        "Đọc đúng theo code: rawValue, weight và weightedValue.",
        page="05",
    )
    add_formula_panel(
        slide,
        0.82,
        2.62,
        5.65,
        2.52,
        "Nonuniform scaling",
        "weightedValue = 1 * 1 = 1",
        "expression = 1, weight = 1. Mỗi lần co giãn tốn đúng 1 đơn vị.",
    )
    add_formula_panel(
        slide,
        6.79,
        2.62,
        5.65,
        2.52,
        "Paint",
        "weightedValue = painted_area * 1",
        "rawValue lấy từ params.painted_area. Tô bao nhiêu pixel thì tốn bấy nhiêu.",
    )
    add_bullet_panel(
        slide,
        0.82,
        5.4,
        11.62,
        1.2,
        "Kết luận",
        [
            "weightedValue = rawValue * costFunction.weight, nên TS1 = 4 còn TS2 = 3; hệ thống chọn TS2.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Biểu diễn đối tượng",
        "o1 và o2 được mô hình hóa bằng tập feature đủ gọn để suy luận route.",
        page="06",
    )
    add_feature_panel(
        slide,
        0.82,
        2.62,
        5.65,
        3.95,
        "Đối tượng nguồn o1",
        [
            ("mediaType", "shape/o1"),
            ("span_x", "2"),
            ("left_stub", "1"),
            ("right_stub", "1"),
            ("painted_cells", "0"),
        ],
    )
    add_feature_panel(
        slide,
        6.79,
        2.62,
        5.65,
        3.95,
        "Đối tượng đích o2",
        [
            ("mediaType", "shape/o2"),
            ("span_x", "2"),
            ("left_stub", "0"),
            ("right_stub", "2"),
            ("painted_cells", "2"),
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Các phép biến đổi đã áp dụng",
        "Giữ lại cả TS1 và TS2 để hệ thống tự so sánh thay vì gán sẵn đáp án.",
        page="07",
    )
    add_table(
        slide,
        ["Phép biến đổi", "Input", "Output", "Ý nghĩa"],
        [
            ["nonuniform_scaling", "shape/o1", "shape/scaled_top", "Co giãn phần bên trái"],
            ["nonuniform_scaling", "shape/scaled_top", "shape/scaled_bottom_right", "TS1: kéo phần phải xuống"],
            ["paint", "shape/scaled_bottom_right", "shape/o2", "TS1: tô 2 pixel"],
            ["paint", "shape/scaled_top", "shape/painted_top_right", "TS2: tô 1 pixel"],
            ["nonuniform_scaling", "shape/painted_top_right", "shape/o2", "TS2: kéo phần đã tô xuống"],
        ],
        left=0.82,
        top=2.72,
        col_widths=[2.55, 2.15, 2.5, 4.62],
        row_h=0.62,
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Các công thức chi phí",
        "Được viết lại để bám đúng ví dụ TS1 và TS2 trong sách.",
        page="08",
    )
    add_formula_panel(
        slide,
        0.82,
        2.62,
        5.65,
        2.2,
        "Scaling cost",
        "cost(nonuniform_scaling) = 1",
        "Đây là chi phí cố định cho mỗi lần co giãn không đồng nhất.",
    )
    add_formula_panel(
        slide,
        6.79,
        2.62,
        5.65,
        2.2,
        "Paint cost",
        "cost(paint) = painted_area",
        "Paint cost tăng trực tiếp theo số pixel được tô trong bước đó.",
    )
    add_bullet_panel(
        slide,
        0.82,
        5.12,
        11.62,
        1.46,
        "Suy ra ngay",
        [
            "Route nào phải paint nhiều hơn sẽ đắt hơn; vì vậy TS2 rẻ hơn TS1 trong Hình 5.10.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "So sánh TS1 và TS2",
        "Một slide ngắn để thấy ngay logic chọn route tối ưu.",
        page="09",
    )
    add_table(
        slide,
        ["Chuỗi", "Bước 1", "Bước 2", "Bước 3", "Tổng"],
        [
            ["TS1", "scale = 1", "scale = 1", "paint = 2", "4"],
            ["TS2", "scale = 1", "paint = 1", "scale = 1", "3"],
        ],
        left=1.56,
        top=2.85,
        col_widths=[1.5, 2.05, 2.05, 2.05, 1.4],
        row_h=0.7,
    )
    add_pull_quote(
        slide,
        2.45,
        5.08,
        8.45,
        1.1,
        "Winner",
        "TS2 = 1 + 1 + 1 = 3, nên đây là phương án tối ưu.",
        tone=ACCENT_ALT,
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Thuật toán đã sử dụng",
        "Các khối kỹ thuật chính đứng sau quá trình truy hồi.",
        page="10",
    )
    add_number_list(
        slide,
        [
            "TransformationLibraryManager / TLMsearch",
            "Uniform-Cost Search trên đồ thị trạng thái",
            "Parser DSL cho transformations.dsl và costs.dsl",
            "Expression evaluation cho source, target và params",
        ],
        left=0.98,
        top=2.72,
        width=5.2,
    )
    add_bullet_panel(
        slide,
        6.76,
        2.62,
        5.68,
        3.05,
        "Vai trò của Uniform-Cost Search",
        [
            "Luôn mở rộng trạng thái có tổng cost nhỏ nhất trước.",
            "Có thể liệt kê nhiều candidate routes tới đích.",
            "Đưa route rẻ nhất lên đầu để phục vụ truy hồi tương tự.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Luồng xử lý của hệ thống",
        "Từ dữ liệu đầu vào đến danh sách route và route tối ưu.",
        page="11",
    )
    add_number_list(
        slide,
        [
            "Người dùng nhập dữ liệu cho o1 và o2.",
            "Backend nạp transformation rules và cost rules từ DSL.",
            "Hệ thống sinh các phép biến đổi hợp lệ ở từng trạng thái.",
            "Mỗi bước được chấm cost theo operator tương ứng.",
            "Uniform-Cost Search so sánh toàn bộ candidate routes.",
            "Frontend hiển thị mọi phương án và route rẻ nhất.",
        ],
        left=1.02,
        top=2.55,
        width=10.5,
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Kết quả triển khai",
        "Sau khi viết lại hệ thống theo đúng logic Chương 5.",
        page="12",
    )
    add_metrics_grid(
        slide,
        [
            ("Số route ứng viên", "2 routes"),
            ("Route tối ưu", "TS2"),
            ("Chi phí TS1", "4"),
            ("Chi phí TS2", "3"),
            ("Kiểm thử backend", "6 tests passed"),
            ("Build frontend", "Thành công"),
        ],
        left=0.96,
        top=2.62,
    )
    add_pull_quote(
        slide,
        6.92,
        2.62,
        5.52,
        3.93,
        "Key takeaway",
        "Hệ thống không chỉ tìm được route,\nmà còn giải thích được vì sao route đó tối ưu.",
        tone=PANEL,
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Đánh giá và hướng phát triển",
        "Ưu điểm rõ ràng, đồng thời vẫn còn không gian để mở rộng.",
        page="13",
    )
    add_bullet_panel(
        slide,
        0.82,
        2.62,
        5.65,
        3.95,
        "Ưu điểm",
        [
            "Bám đúng mô hình transformation-based similarity.",
            "Giải thích được từng bước và từng công thức cost.",
            "So sánh nhiều route trước khi chọn phương án tốt nhất.",
        ],
    )
    add_bullet_panel(
        slide,
        6.79,
        2.62,
        5.65,
        3.95,
        "Hướng phát triển",
        [
            "Thêm operator và thêm object đích ngoài o2.",
            "Cho phép nhập ma trận trực tiếp thay vì chỉ feature.",
            "Mở rộng từ ví dụ toy sang ảnh thực tế nhiều vùng hơn.",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_base(
        slide,
        "Câu hỏi thảo luận",
        "Gói lại các ý có thể dùng khi bảo vệ hoặc trao đổi trên lớp.",
        page="14",
    )
    add_bullet_panel(
        slide,
        0.82,
        2.62,
        11.62,
        3.95,
        "Các câu hỏi gợi ý",
        [
            "Vì sao mô hình biến đổi linh hoạt hơn metric thuần túy?",
            "Nếu thêm operator mới, hệ thống cần sửa ở những phần nào?",
            "Trong điều kiện nào TS1 có thể tối ưu hơn TS2?",
            "Làm sao mở rộng mô hình này sang dữ liệu ảnh thực tế?",
        ],
    )

    slide = prs.slides.add_slide(prs.slide_layouts[6])
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG
    add_arch_panel(slide, 4.48, 0.86, 4.36, 5.85, fill=PANEL, line=LINE)
    add_textbox(
        slide,
        4.92,
        1.72,
        3.48,
        0.4,
        "XIN CẢM ƠN",
        size=24,
        color=INK,
        font=SERIF,
        bold=True,
        align=PP_ALIGN.CENTER,
    )
    add_rule(slide, 5.42, 2.38, 2.5, color=ACCENT)
    add_textbox(
        slide,
        5.18,
        2.74,
        2.95,
        0.44,
        "Questions?",
        size=18,
        color=MUTED,
        font=SANS,
        italic=True,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        slide,
        5.06,
        3.52,
        3.2,
        1.1,
        "Sẵn sàng trao đổi thêm về lý thuyết,\nchuỗi biến đổi, cost và thuật toán.",
        size=12,
        color=INK,
        font=SANS,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        slide,
        11.42,
        6.72,
        1.0,
        0.2,
        "15",
        size=9,
        color=MUTED,
        font=SANS,
        align=PP_ALIGN.RIGHT,
    )

    prs.save(OUTPUT_PATH)


if __name__ == "__main__":
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    build_presentation()
    print(OUTPUT_PATH)
