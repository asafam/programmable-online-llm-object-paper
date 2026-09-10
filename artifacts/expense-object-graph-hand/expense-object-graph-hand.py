"""Render the Rough.js vector data to a PDF with embedded handwritten text.
Run node expense-object-graph-hand.js first, then this script (requires reportlab).
"""
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor

root=Path(__file__).resolve().parent
scene=json.loads((root/'expense-object-graph-hand.json').read_text())
H=scene['height']
pdfmetrics.registerFont(TTFont('ArchitectHand',str(root/'ArchitectsDaughter.ttf')))
c=canvas.Canvas(str(root/'expense-object-graph-hand.pdf'),pagesize=(scene['width'],H))
c.setTitle('Expense approvals: nine LLM-objects and their private state')
c.setAuthor('POLO')
for item in scene['items']:
    c.saveState()
    if item['type']=='text':
        value=item['text']; size=item['size']; x=item['x']
        width=pdfmetrics.stringWidth(value,'ArchitectHand',size)
        if item['anchor']=='middle': x-=width/2
        elif item['anchor']=='end': x-=width
        c.setFillColor(HexColor(item['color']))
        c.setStrokeColor(HexColor(item['color']))
        c.setLineWidth(.25)
        t=c.beginText(x,H-item['y']); t.setFont('ArchitectHand',size)
        if item['bold']: t.setTextRenderMode(2)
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
                c.setFillColor(HexColor(opts['fill']));c.drawPath(p,stroke=0,fill=1)
            elif s['type']=='path' and opts['stroke']!='none':
                c.setStrokeColor(HexColor(opts['stroke']));c.setLineWidth(opts['strokeWidth'])
                c.setDash(opts.get('strokeLineDash',[]));c.drawPath(p,stroke=1,fill=0)
            elif s['type']!='path': raise ValueError(s['type'])
    c.restoreState()
c.showPage();c.save()
print('Wrote vector PDF with embedded Architects Daughter font.')
