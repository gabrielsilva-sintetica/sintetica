import pymupdf, re, os
from PIL import Image, ImageDraw, ImageFont
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A=os.path.join(S,"assets"); F=os.path.join(S,"fontes")
SVG=open(r"C:/dev/sintetica_site/public/SINTETICA-PRETO.svg",encoding="utf-8").read()
PRETO="#0D0F12"; OFF=(243,241,236); LAV=(184,177,232); LAVD=(96,84,156); CHAMP=(167,131,60); GRAF=(26,29,33)

def svg_png(color, out, dpi=600, crop_tagline=False):
    s=SVG.replace("#231f20",color)
    d=pymupdf.open(stream=s.encode(),filetype="svg"); p=d[0]
    clip=pymupdf.Rect(0,0,p.rect.width,88.5) if crop_tagline else None
    pix=p.get_pixmap(dpi=dpi,alpha=True,clip=clip); pix.save(out); return pix.width,pix.height
print("wordmark", svg_png(PRETO, f"{A}/wordmark_preto.png", 600, True))
print("logo_tag", svg_png(PRETO, f"{A}/logo_tagline_preto.png", 600, False))
print("logo_tag_champ", svg_png("#A7833C", f"{A}/logo_tagline_champagne.png", 600, False))

def mono(size, color, alpha, width_ratio=0.026, out=None, bg=None):
    """Simbolo de quatro tracos (geometria medida no 'Elemento 2 BW.png', canvas 400)."""
    k=4; W=size*k
    im=Image.new("RGBA",(W,W),bg or (0,0,0,0)); d=ImageDraw.Draw(im)
    sc=W/400; w=max(2,int(round(size*k*width_ratio)))
    col=color+(alpha,)
    segs=[((128,126),(272,126)),((190,150),(118,268)),((212,150),(282,268)),((200,180),(200,268))]
    for (x1,y1),(x2,y2) in segs:
        a=(x1*sc,y1*sc); b=(x2*sc,y2*sc)
        d.line([a,b],fill=col,width=w)
        for (x,y) in (a,b): d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=col)
    im=im.resize((size,size),Image.LANCZOS)
    if out: im.save(out)
    return im
# marca d'agua: monograma grande, lavanda, alfa baixo (nas paginas internas)
m=mono(1600,LAV,46,out=f"{A}/watermark_monograma.png")
# monograma pequeno escuro (rodape/capa)
mono(400,(13,15,18),255,out=f"{A}/monograma_preto.png")

def bars(w,h,color,alpha=255,out=None):
    k=4; im=Image.new("RGBA",(w*k,h*k),(0,0,0,0)); d=ImageDraw.Draw(im)
    bh=h*k/5; gap=bh  # 3 barras com 2 espacos iguais
    for i in range(3):
        y=i*(bh+gap); d.rounded_rectangle([0,y,w*k-1,y+bh],radius=bh/2,fill=color+(alpha,))
    im=im.resize((w,h),Image.LANCZOS)
    if out: im.save(out)
    return im
bars(300,60,LAVD,out=f"{A}/tres_barras_lavanda.png")

# fundo da capa A4 a 200 dpi (1654 x 2339)
W,H=1654,2339
cap=Image.new("RGB",(W,H),OFF)
big=mono(2100,LAV,70,width_ratio=0.022)
cap.paste(big,(W-1250,H-1700),big)
d=ImageDraw.Draw(cap)
logo=Image.open(f"{A}/logo_tagline_preto.png"); lw=760; logo=logo.resize((lw,int(logo.height*lw/logo.width)),Image.LANCZOS)
cap.paste(logo,(150,170),logo)
b=bars(84,17,LAVD); cap.paste(b,(150,1060),b)
# linha champagne e rodape da capa
d.line([(150,H-250),(W-150,H-250)],fill=CHAMP,width=3)
fnt=ImageFont.truetype(f"{F}/Montserrat-Medium.ttf",25)
txt="SINTETICA SOLUTIONS   ·   BELO HORIZONTE · MG   ·   SINTETICASOLUTIONS.COM.BR"
def spaced(draw,xy,t,font,fill,sp=4):
    x,y=xy
    for ch in t:
        draw.text((x,y),ch,font=font,fill=fill); x+=draw.textlength(ch,font=font)+sp
spaced(d,(150,H-215),txt,fnt,GRAF+(255,) if False else GRAF,4)
cap.save(f"{A}/capa_fundo.png",optimize=True)
# a logo sai a 600 dpi; reduz para 2000 px de largura (peso do .docx)
for f in ("wordmark_preto", "logo_tagline_preto", "logo_tagline_champagne"):
    im = Image.open(f"{A}/{f}.png"); im.resize((2000, int(im.height * 2000 / im.width)), Image.LANCZOS).save(f"{A}/{f}.png", optimize=True)
print("ok", os.listdir(A))
