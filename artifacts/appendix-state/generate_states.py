"""Render selectable-text state figures for the usage appendix."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase.pdfmetrics import stringWidth

OUT = Path(__file__).parent
INK = HexColor('#202b36')
MUTED = HexColor('#546371')
PAPER = HexColor('#f4f6f8')
LINE = HexColor('#d3dbe2')
HIGHLIGHT = HexColor('#dceee4')
GREEN = HexColor('#246547')
WIDTH = 432

def text(c, x, y, value, font='Helvetica', size=10, color=INK):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(x, y, value)

def arrow(c, x1, y1, x2, y2):
    import math
    c.setStrokeColor(MUTED)
    c.setFillColor(MUTED)
    c.setLineWidth(.9)
    c.line(x1,y1,x2,y2)
    a=math.atan2(y2-y1,x2-x1)
    p=c.beginPath();p.moveTo(x2,y2)
    for sign in [-1,1]:
        p.lineTo(x2-4*math.cos(a)+sign*2*math.sin(a),y2-4*math.sin(a)-sign*2*math.cos(a))
    p.close();c.drawPath(p,stroke=0,fill=1)

def card(c,x,y,w,h,title,lines,highlight=(),size=9.2):
    c.setFillColor(PAPER);c.setStrokeColor(LINE);c.setLineWidth(.6)
    c.roundRect(x,y,w,h,4,fill=1,stroke=1)
    text(c,x+10,y+h-17,title,'Helvetica-Bold',10)
    c.setStrokeColor(LINE);c.line(x+10,y+h-25,x+w-10,y+h-25)
    start=y+h-40
    for i,line in enumerate(lines):
        assert stringWidth(line,'Courier',size)<=w-20,(title,line)
        by=start-12*i
        if i in highlight:
            c.setFillColor(HIGHLIGHT);c.rect(x+5,by-2,w-10,12,stroke=0,fill=1)
        text(c,x+10,by,line,'Courier-Bold' if i in highlight else 'Courier',size)

def spending():
    c=canvas.Canvas(str(OUT/'spending-state.pdf'),pagesize=(WIDTH,302))
    c.setTitle('Spending state after two expense decisions')
    text(c,0,288,'3 March | Event17','Helvetica-Bold',11)
    text(c,222,288,'26 March | Event18','Helvetica-Bold',11)
    text(c,0,271,'$200 approved','Helvetica-Bold',10,GREEN)
    text(c,222,271,'$200 held for review','Helvetica-Bold',10)
    left=['{','  "approved": {','    "Maya": {"Conference A": 380}','  },','  "pending_checks": {}','}']
    card(c,0,132,210,128,'Student Allowance',left,[2])
    card(c,222,132,210,128,'Student Allowance',left)
    text(c,10,116,'180',size=9,color=MUTED);arrow(c,31,119,47,119)
    text(c,53,116,'380',font='Helvetica-Bold',size=9,color=GREEN)
    text(c,232,116,'380 unchanged',size=9,color=MUTED)
    card(c,0,6,210,101,'Lab Budget',['{','  "month": "2026-03",','  "limit": 3000,','  "spent": 940','}'],[3])
    card(c,222,6,210,101,'Lab Budget',['{','  "month": "2026-03",','  "limit": 3000,','  "spent": 2900','}'])
    # The before values are placed inside the margin below the last JSON line.
    text(c,113,18,'740 to 940','Helvetica',8,MUTED)
    text(c,321,18,'unchanged','Helvetica',8,MUTED)
    c.showPage();c.save()

def payment():
    c=canvas.Canvas(str(OUT/'payment-state.pdf'),pagesize=(WIDTH,283))
    c.setTitle('Payment Coordinator state from approval to completion')
    text(c,0,270,'Payment Coordinator','Helvetica-Bold',11)
    text(c,0,253,'ERP accepts payment','Helvetica',10)
    text(c,222,253,'ERP confirms payment','Helvetica',10)
    pending=['{','  "pending": {','    "Event17": {','      "amount": 200,','      "payment_ref": "P904",','      "status": "pending"','    }','  }','}']
    paid=['{','  "pending": {','    "Event17": {','      "amount": 200,','      "payment_ref": "P904",','      "status": "paid",','      "notification": "pending"','    }','  }','}']
    card(c,0,76,210,166,'Waiting for payment',pending)
    card(c,222,76,210,166,'Waiting for notification',paid,[5,6])
    arrow(c,212,159,220,159)
    arrow(c,327,72,327,54)
    text(c,6,59,'Delivery confirmed: remove the entry','Helvetica-Bold',10)
    c.setFillColor(PAPER);c.setStrokeColor(LINE);c.roundRect(0,20,432,30,4,fill=1,stroke=1)
    text(c,10,30,'{"pending": {}}','Courier',10)
    text(c,148,30,'No payment remains pending.','Helvetica',9,MUTED)
    text(c,0,4,'Approved spending stays unchanged: Maya $380, lab $940.','Helvetica',9,MUTED)
    c.showPage();c.save()

if __name__ == '__main__':
    spending()
    payment()
