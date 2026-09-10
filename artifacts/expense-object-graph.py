"""Render the expense-program figure as vector PDF and SVG.

Requires reportlab. Run: python expense-object-graph.py --output-dir artifacts
An optional --font-dir can point to a directory containing LiberationSans fonts.
"""
from __future__ import annotations

import argparse
import math
from pathlib import Path

from reportlab.graphics import renderPDF, renderSVG
from reportlab.graphics.shapes import Drawing, Rect, Line, Polygon, String, Circle
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas


WIDTH, HEIGHT = 900, 585
INK = HexColor('#203247')
EDGE = HexColor('#42556A')
MUTED = HexColor('#526173')
NOTICE = HexColor('#8995A3')
FRAME = HexColor('#B9C3CE')
FILL = HexColor('#F6F8FA')
UNIVERSITY = HexColor('#66716D')

OBJECTS = {
    'intake': (104, 348, ['Expense Intake'], ['incomplete submissions']),
    'approver': (280, 348, ['Expense Approver'], ['queue; active checks']),
    'allowance': (280, 480, ['Student', 'Allowance'], ['approved totals', 'per student / conference']),
    'funding': (620, 480, ['University', 'Funding Check'], ['unfinished', 'university queries']),
    'budget': (280, 205, ['Lab Budget'], ['month; approved total']),
    'review': (104, 205, ['Travel and', 'Reimbursements'], ['pending reviews;', 'deadlines; reminder flags']),
    'payments': (448, 348, ['Payment', 'Coordinator'], ['pending payments;', 'references; current status']),
    'erp': (620, 348, ['Finance ERP'], ['unresolved ERP requests']),
    'notifications': (448, 75, ['Student', 'Notifications'], ['undelivered messages']),
}

# Bidirectional paths show requests with replies; notification acknowledgments
# are omitted. All object state is drawn inside its owning object's box.
PRINCIPAL_EDGES = [
    ('intake', 'approver'), ('approver', 'allowance'),
    ('allowance', 'funding'), ('approver', 'budget'),
    ('approver', 'review'), ('approver', 'payments'), ('payments', 'erp'),
]
NOTIFICATION_SENDERS = ['intake', 'approver', 'review', 'payments']


def fonts(font_dir: Path | None):
    candidates = [font_dir] if font_dir else []
    candidates += [
        Path.home() / '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pdfjs-dist/standard_fonts',
        Path('/usr/share/fonts/truetype/liberation2'),
        Path('/usr/share/fonts/truetype/liberation'),
    ]
    for directory in candidates:
        if directory and (directory / 'LiberationSans-Regular.ttf').exists():
            pdfmetrics.registerFont(TTFont('FigureSans', str(directory / 'LiberationSans-Regular.ttf')))
            pdfmetrics.registerFont(TTFont('FigureSansBold', str(directory / 'LiberationSans-Bold.ttf')))
            return 'FigureSans', 'FigureSansBold'
    return 'Helvetica', 'Helvetica-Bold'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output-dir', type=Path, default=Path(__file__).parent)
    parser.add_argument('--font-dir', type=Path)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    regular, bold = fonts(args.font_dir)
    d = Drawing(WIDTH, HEIGHT)
    d.add(Rect(0, 0, WIDTH, HEIGHT, fillColor=white, strokeColor=None))

    def text(x, y, value, size=13, weight=False, color=INK, anchor='middle'):
        d.add(String(x, y, value, fontName=bold if weight else regular,
                     fontSize=size, fillColor=color, textAnchor=anchor))

    def segment(x1, y1, x2, y2, color=EDGE, width=1.5, dashed=False):
        d.add(Line(x1, y1, x2, y2, strokeColor=color, strokeWidth=width,
                   strokeDashArray=[4, 3] if dashed else None))

    def head(tip, previous, color, length=5.4, half_width=2.7):
        dx, dy = tip[0] - previous[0], tip[1] - previous[1]
        norm = math.hypot(dx, dy)
        ux, uy = dx / norm, dy / norm
        bx, by = tip[0] - length * ux, tip[1] - length * uy
        d.add(Polygon([tip[0], tip[1], bx - half_width * uy, by + half_width * ux,
                       bx + half_width * uy, by - half_width * ux],
                      fillColor=color, strokeColor=None))

    def path(points, color=EDGE, width=1.5, both=False, arrow=True, dashed=False):
        for a, b in zip(points, points[1:]):
            segment(*a, *b, color=color, width=width, dashed=dashed)
        if arrow:
            head(points[-1], points[-2], color)
        if both:
            head(points[0], points[1], color)

    # A program boundary distinguishes nine objects from university services.
    d.add(Rect(12, 25, 692, 545, rx=5, ry=5, fillColor=white,
               strokeColor=FRAME, strokeWidth=0.9))
    text(29, 548, 'LLM-object program', size=15, weight=True, anchor='start')
    text(810, 548, 'University systems', size=15, weight=True)

    # Main message paths, kept separate from the notification collection rail.
    path([(179, 348), (205, 348)])
    path([(280, 390), (280, 438)], both=True)
    path([(355, 480), (545, 480)], both=True)
    path([(280, 306), (280, 247)], both=True)
    path([(205, 330), (191, 330), (191, 219), (179, 219)], both=True)
    path([(355, 348), (373, 348)])
    path([(523, 348), (545, 348)], both=True)

    # The light fan-in represents messages to one object, not shared state.
    path([(29, 334), (22, 334), (22, 142), (448, 142)], color=NOTICE, width=1.1, arrow=False)
    path([(179, 188), (191, 188), (191, 142)], color=NOTICE, width=1.1, arrow=False)
    path([(337, 306), (365, 306), (365, 142)], color=NOTICE, width=1.1, arrow=False)
    path([(448, 306), (448, 117)], color=NOTICE, width=1.1)
    for x in (191, 365, 448):
        d.add(Circle(x, 142, 2, fillColor=NOTICE, strokeColor=None))

    # Tool interfaces to systems outside the program.
    path([(695, 480), (735, 480)], color=UNIVERSITY, dashed=True, both=True)
    path([(695, 348), (735, 348)], color=UNIVERSITY, dashed=True, both=True)

    def object_box(key):
        x, y, title, state = OBJECTS[key]
        w, h = 150, 84
        left, bottom = x - w / 2, y - h / 2
        d.add(Rect(left, bottom, w, h, rx=3, ry=3, fillColor=FILL,
                   strokeColor=EDGE, strokeWidth=1.2))
        if len(title) == 1:
            text(x, y + 17, title[0], size=15.5, weight=True)
        else:
            text(x, y + 23, title[0], size=15.5, weight=True)
            text(x, y + 6, title[1], size=15.5, weight=True)
        segment(left + 1, y - 2, left + w - 1, y - 2, color=FRAME, width=0.7)
        positions = [y - 25] if len(state) == 1 else [y - 19, y - 34]
        for line, baseline in zip(state, positions):
            assert pdfmetrics.stringWidth(line, regular, 12) < w - 9, (key, line)
            text(x, baseline, line, size=12, color=MUTED)
        for line in title:
            assert pdfmetrics.stringWidth(line, bold, 15.5) < w - 9, (key, line)

    for key in OBJECTS:
        object_box(key)

    def external_box(x, y, title, detail):
        d.add(Rect(x - 75, y - 36, 150, 72, fillColor=white,
                   strokeColor=UNIVERSITY, strokeWidth=1, strokeDashArray=[4, 3]))
        for i, line in enumerate(title):
            text(x, y + 15 - 17 * i, line, size=14, weight=True)
        text(x, y - 23, detail, size=12, color=MUTED)

    external_box(810, 480, ['Academic records', 'and funding policy'], 'current allowance')
    external_box(810, 348, ['University', 'finance ERP'], 'payments and status')

    text(292, 411, 'check / record', size=11.5, color=MUTED, anchor='start')
    text(450, 493, 'current allowance', size=12, color=MUTED)
    text(292, 272, 'check / record', size=11.5, color=MUTED, anchor='start')
    text(104, 266, 'review / decision', size=11.5, color=MUTED)
    text(302, 125, 'notification requests', size=11.5, color=MUTED)

    # Compact legend remains readable when the figure spans both paper columns.
    path([(28, 10), (59, 10)], width=1.3)
    text(68, 6, 'Object messages', size=11.5, anchor='start')
    path([(215, 10), (246, 10)], color=NOTICE, width=1.1)
    text(255, 6, 'Notifications', size=11.5, anchor='start')
    path([(385, 10), (416, 10)], color=UNIVERSITY, dashed=True, width=1.3)
    text(425, 6, 'External tools', size=11.5, anchor='start')
    text(617, 6, 'Below each divider: private state', size=11.5, anchor='start')

    pdf = args.output_dir / 'expense-object-graph.pdf'
    canvas = Canvas(str(pdf), pagesize=(WIDTH, HEIGHT), pageCompression=1)
    canvas.setTitle('POLO expense program: objects, private state, and university systems')
    renderPDF.draw(d, canvas, 0, 0)
    canvas.showPage()
    canvas.save()
    svg = args.output_dir / 'expense-object-graph.svg'
    renderSVG.drawToFile(d, str(svg))
    # Keep editable SVG text portable outside the PDF's embedded font subset.
    xml = svg.read_text().replace('font-family: FigureSansBold;', 'font-family: Arial; font-weight: bold;').replace('font-family: FigureSans;', 'font-family: Arial;')
    xml = xml.replace('<title>...</title>', '<title>POLO expense program</title>')
    xml = xml.replace('<desc>...</desc>', '<desc>Nine LLM-objects with private state communicate through messages. University Funding Check and Finance ERP connect to external university systems.</desc>')
    svg.write_text(xml)
    print(pdf)
    print(svg)


if __name__ == '__main__':
    main()
