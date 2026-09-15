"""Render the Rough.js vector data to a PDF with embedded selectable text.
Run node polo-intro-timeline.js first, then this script (requires reportlab).
"""
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor

root=Path(__file__).resolve().parent
scene=json.loads((root/'polo-intro-timeline.json').read_text())
H=scene['height']
fonts={'Message':Path('/System/Library/Fonts/Supplemental/Arial.ttf'),'Emphasis':Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf'),'LabelRegular':Path('/System/Library/Fonts/Supplemental/Times New Roman.ttf'),'LabelBold':Path('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf'),'LabelItalic':Path('/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf'),'Mono':root/'IBMPlexMono-Regular.ttf'}
for name,file in fonts.items():
    pdfmetrics.registerFont(TTFont(name,str(file)))
c=canvas.Canvas(str(root/'polo-intro-timeline.pdf'),pagesize=(scene['width'],H))
c.setTitle('POLO: persistent objects and state-as-variables')
c.setAuthor('')
c.translate(0,-scene.get('translateY',0))
for item in scene['items']:
    c.saveState()
    if item['type']=='text':
        value=item['text']; size=item['size']; x=item['x']; font=item['font']
        width=pdfmetrics.stringWidth(value,font,size)
        if item['anchor']=='middle': x-=width/2
        elif item['anchor']=='end': x-=width
        c.setFillColor(HexColor(item['color']))
        c.setStrokeColor(HexColor(item['color']))
        c.setLineWidth(.12)
        t=c.beginText(x,H-item['y']); t.setFont(font,size)
        t.textOut(value); c.drawText(t)
    else:
        opts=item['options']
        for s in item['sets']:
            p=c.beginPath()
            for op in s['ops']:
                v=op['data']
                if op['op']=='move': p.moveTo(v[0],H-v[1])
                elif op['op']=='lineTo': p.lineTo(v[0],H-v[1])
                elif op['op']=='bcurveTo': p.curveTo(v[0],H-v[1],v[2],H-v[3],v[4],H-v[5])
                else: raise ValueError(op['op'])
            if s['type']=='fillPath':
                c.setFillColor(HexColor(opts['fill']));c.drawPath(p,stroke=0,fill=1,fillMode=1)
            elif s['type']=='path' and opts['stroke']!='none':
                c.setStrokeColor(HexColor(opts['stroke']));c.setLineWidth(opts['strokeWidth'])
                c.setDash(opts.get('strokeLineDash',[]));c.drawPath(p,stroke=1,fill=0)
            elif s['type']!='path': raise ValueError(s['type'])
    c.restoreState()
c.showPage();c.save()
print('Wrote vector PDF with embedded Times New Roman and IBM Plex Mono fonts.')
