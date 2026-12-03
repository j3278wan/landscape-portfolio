#!/usr/bin/env python3
"""Original deterministic elevation artwork for the user's plant-sheet expansion.

Run after scripts/plant-expansion.json exists, then run crop_plant_expansion.cjs.
No downloaded photos, traces, external images, or image-generation output are used.
Only listed expansion files are written; the original 14 assets are untouched.
"""
from pathlib import Path
import math, random, json, html
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist/assets/plants'
TAU=math.pi*2

def f(v): return f'{v:.2f}'.rstrip('0').rstrip('.')
def path(d,fill='none',stroke=None,sw=1,extra=''):
    return f'<path d="{d}" fill="{fill}"'+(f' stroke="{stroke}" stroke-width="{f(sw)}" stroke-linecap="round" stroke-linejoin="round"' if stroke else '')+f' {extra}/>'
def ellipse(x,y,rx,ry,fill,angle=0,extra=''):
    return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}" transform="rotate({f(angle)} {f(x)} {f(y)})" {extra}/>'
def stem(x1,y1,x2,y2,color='#516239',width=2.1,bend=0):
    return path(f'M{f(x1)} {f(y1)} Q{f((x1+x2)/2+bend)} {f((y1+y2)/2)} {f(x2)} {f(y2)}',stroke=color,sw=width)
def leaf(x,y,length=42,width=25,angle=0,fill='url(#leaf)',vein=True):
    l,w=length,width
    d=f'M0 0 C{f(-w*.7)} {f(-l*.24)} {f(-w*.52)} {f(-l*.78)} 0 {f(-l)} C{f(w*.52)} {f(-l*.78)} {f(w*.7)} {f(-l*.24)} 0 0Z'
    result=path(d,fill)
    if vein:
        result+=path(f'M0 -2 Q-1 {f(-l*.5)} 0 {f(-l*.94)}',stroke='#d1d4a6',sw=.65,extra='opacity=".42"')
        for t in [.30,.48,.65]:
            yy=-l*t
            result+=path(f'M0 {f(yy)} Q{f(-w*.22)} {f(yy-l*.08)} {f(-w*.31)} {f(yy-l*.16)} M0 {f(yy)} Q{f(w*.22)} {f(yy-l*.08)} {f(w*.31)} {f(yy-l*.16)}',stroke='#d1d4a6',sw=.5,extra='opacity=".26"')
    return f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">{result}</g>'

def floret(x,y,size,palette,rot,rng):
    color=rng.choice(palette)
    s=f'<g transform="translate({f(x)} {f(y)}) rotate({f(rot)})">'
    for ang in [0,90,180,270]:
        s+=ellipse(0,-size*.47,size*.48,size*.65,color,ang)
    s+=ellipse(0,0,size*.19,size*.19,palette[-1])
    return s+'</g>'

def head(x,y,r,palette,rng):
    s=ellipse(x,y+2,r*.93,r*.85,palette[-2])
    for i in range(64):
        a=i*2.39996; rr=math.sqrt((i+.5)/64)*r
        px=x+math.cos(a)*rr; py=y+math.sin(a)*rr*.85
        size=rng.uniform(4.2,6.6)*(r/36)
        s+=floret(px,py,size,palette,rng.uniform(0,90),rng)
    return s

def panicle(x,y,w,h,palette,rng):
    s=''
    for i in range(96):
        t=math.sqrt((i+.5)/96)
        yy=y-h/2+t*h
        xx=x+rng.uniform(-1,1)*w*.52*t
        s+=floret(xx,yy,rng.uniform(4.0,6.4),palette,rng.uniform(0,90),rng)
    return s

BASE_DEFS='''<defs>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#69824c"/><stop offset=".45" stop-color="#476c40"/><stop offset="1" stop-color="#1f4933"/></linearGradient>
<linearGradient id="leafLight" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#9aab69"/><stop offset=".55" stop-color="#6b844b"/><stop offset="1" stop-color="#3e653b"/></linearGradient>
<linearGradient id="leafBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#779b87"/><stop offset=".55" stop-color="#497864"/><stop offset="1" stop-color="#2d584a"/></linearGradient>
<linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d0d779"/><stop offset=".5" stop-color="#a2b951"/><stop offset="1" stop-color="#718f3e"/></linearGradient>
<linearGradient id="flowerPink" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cf80a4"/><stop offset=".6" stop-color="#b65e8d"/><stop offset="1" stop-color="#9c4d7f"/></linearGradient>
<radialGradient id="cone"><stop stop-color="#c08a3f"/><stop offset=".6" stop-color="#8b542d"/><stop offset="1" stop-color="#4c3a28"/></radialGradient>
</defs>'''

def write(id,name,botanical,body):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320" role="img" aria-labelledby="title desc"><title id="title">{html.escape(name)}</title><desc id="desc">Original vector illustration of {html.escape(botanical)}. Approximate plant silhouette for a visual planting mockup; not to scale.</desc>{BASE_DEFS}{body}</svg>\n'
    (OUT/(id+'.svg')).write_text(s)


def hydrangea(kind):
    rng=random.Random(71+kind)
    s=''
    for x,y in [(55,188),(81,138),(120,108),(169,90),(211,131),(261,180),(105,214),(215,220)]:
        s+=stem(160+rng.uniform(-10,10),304,x,y,'#6d6848',rng.uniform(2.1,3.1),rng.uniform(-10,10))

    for i in range(86):
        a=rng.uniform(0,TAU);rr=math.sqrt(rng.random());x=160+math.cos(a)*113*rr;y=257+math.sin(a)*46*rr
        s+=leaf(x,y,rng.uniform(30,51),rng.uniform(23,35),rng.uniform(-118,118),rng.choice(['#294f38','#38603c','#345a36']),False)
    for i in range(91):
        a=rng.uniform(0,TAU); rr=math.sqrt(rng.random())
        x=160+math.cos(a)*116*rr; y=229+math.sin(a)*57*rr
        s+=leaf(x,y,rng.uniform(30,56),rng.uniform(22,37),rng.uniform(-115,115),rng.choice(['url(#leaf)','url(#leaf)','url(#leafLight)']))
    if kind==0:
        p=['#f3f1db','#e7e9cb','#d5dfb9','#f7f4e7','#bfcea2']
        heads=[(76,158,34),(119,112,37),(171,105,40),(228,153,36),(267,205,31),(62,220,36),(157,188,42)]
        for x,y,r in sorted(heads,key=lambda v:v[1]):s+=head(x,y,r,p,rng)
    elif kind==1:
        p=['#dfe7ae','#edf0cc','#f2f1d8','#c9d596','#b9c98d']
        for x,y,w,h in [(75,149,55,66),(124,111,62,82),(180,78,61,91),(233,138,64,84),(267,205,50,68),(163,181,70,90)]:
            s+=panicle(x,y,w,h,p,rng)
    else:
        p=['#9da7d8','#b4bce6','#8696cf','#c1b8df','#7181b2']
        for x,y,r in [(72,170,36),(129,116,43),(211,142,44),(252,216,34),(133,208,46)]:s+=head(x,y,r,p,rng)
    return s


def boxwood():
    rng=random.Random(9);s=''
    for x in [125,147,169,191]:s+=stem(160,307,x,228,'#735d40',4)
    s+=ellipse(160,213,98,75,'#244b34')
    for i in range(620):
        a=rng.uniform(0,TAU);rr=math.sqrt(rng.random());x=160+math.cos(a)*116*rr;y=211+math.sin(a)*90*rr
        s+=ellipse(x,y,rng.uniform(3,5.1),rng.uniform(5.3,8.4),rng.choice(['#385d38','#557947','#749456','#416a3c','#618249','#2e5736']),rng.uniform(-80,80))
    return s

def dogwood():
    rng=random.Random(181);s='';tops=[(52,125),(86,76),(123,55),(162,75),(197,48),(238,88),(271,130)]
    for i,(x,y) in enumerate(tops):
        s+=stem(145+i*5,306,x,y,'#873d38',3.7,rng.uniform(-10,10))
        for t in [.28,.47,.65,.83]:
            bx=(155*(1-t)+x*t);by=306*(1-t)+y*t
            for sign in [-1,1]:
                ex=bx+sign*rng.uniform(21,40);ey=by-rng.uniform(14,27)
                s+=stem(bx,by,ex,ey,'#97554a',1.4)
                s+=leaf(ex,ey,rng.uniform(27,39),rng.uniform(15,22),sign*rng.uniform(35,74),rng.choice(['url(#leafLight)','url(#leaf)']))
    for x,y in [(81,99),(131,86),(207,82),(245,122)]:
        for i in range(14):
            a=i*2.4; rr=math.sqrt(i/14)*15
            s+=floret(x+math.cos(a)*rr,y+math.sin(a)*rr*.45,2.8,['#e8e9d7','#f2f2df','#c5d3a9'],i*17,rng)
    return s

def spirea():
    rng=random.Random(54);s=''
    for x in [65,100,135,175,220,260]:s+=stem(160,305,x,166,'#756d39',1.9)

    for i in range(260):
        a=rng.uniform(0,TAU);rr=math.sqrt(rng.random());x=160+math.cos(a)*128*rr;y=232+math.sin(a)*70*rr
        s+=leaf(x,y,rng.uniform(15,25),rng.uniform(7,12),rng.uniform(-145,145),'url(#goldLeaf)',False)
    for cx,cy in [(56,218),(92,180),(143,157),(204,179),(261,223),(163,222),(103,260),(224,267)]:
        for i in range(26):
            a=i*2.4;rr=math.sqrt(i/26)*19
            s+=floret(cx+math.cos(a)*rr,cy+math.sin(a)*rr*.42,rng.uniform(2,3.2),['#d77f9b','#e49cb0','#bd6285','#edb2c0'],rng.random()*90,rng)
    return s

def daisy(cx,cy,r,petals,palette,rng,cone=True):
    s=''
    for i in range(petals):
        a=i*TAU/petals
        # Downward swept rays create a three-quarter flower, rather than a flat icon.
        px=cx+math.cos(a)*r*.67;py=cy+math.sin(a)*r*.32+7
        angle=math.degrees(a)+90
        s+=ellipse(px,py,r*.19,r*.57,rng.choice(palette),angle)
        if cone:s+=path(f'M{f(px)} {f(py)} l{f(math.cos(a)*r*.24)} {f(math.sin(a)*r*.12+2)}',stroke='#e7b3c8',sw=.7,extra='opacity=".45"')
    s+=ellipse(cx,cy-2,r*.37,r*.31,'url(#cone)' if cone else '#453b25')
    for i in range(18):
        a=i*2.4;rr=math.sqrt(i/18)*r*.29
        s+=ellipse(cx+math.cos(a)*rr,cy-2+math.sin(a)*rr*.7,.8,1.2,'#dfaf5a' if cone else '#a17d35')
    return s

def flower_clump(kind):
    rng=random.Random(46+kind);s='';xs=[70,112,161,205,254,91,181,229];ys=[154,98,127,76,145,217,190,219]

    for i in range(18):
        s+=leaf(158+rng.uniform(-20,20),303,rng.uniform(24,52),rng.uniform(10,22),rng.uniform(-89,89),rng.choice(['url(#leaf)','url(#leafLight)']))
    for i,(x,y) in enumerate(zip(xs,ys)):
        s+=stem(145+i*3,307,x,y,'#4f6a3c',2.2,bend=rng.uniform(-9,9))
        for t in [.4,.66,.83]:
            bx=(150*(1-t)+x*t);by=306*(1-t)+y*t
            s+=leaf(bx,by,rng.uniform(24,43),rng.uniform(10,18),(-1 if i%2 else 1)*rng.uniform(45,80),rng.choice(['url(#leaf)','url(#leafLight)']))
    palette=['#c86b99','#d98caf','#bd5d8a','#e4a0bc'] if kind==0 else ['#e8bd39','#efd05a','#daa629','#f0cc43']
    for x,y in sorted(zip(xs,ys),key=lambda v:v[1]):s+=daisy(x,y,25 if kind==0 else 23,12 if kind==0 else 13,palette,rng,kind==0)
    return s

def hosta():
    rng=random.Random(65);s=''
    for x,y in [(139,87),(195,107)]:
        s+=stem(164,296,x,y,'#78875c',2.1)
        for i in range(6):
            yy=y+i*15;xx=x+(-1 if i%2 else 1)*8
            s+=path(f'M{f(x)} {f(yy-4)}Q{f(xx)} {f(yy)} {f(xx)} {f(yy+7)}',stroke='#8b9474',sw=1)
            s+=path(f'M{f(xx-4)} {f(yy+4)}Q{f(xx)} {f(yy-1)} {f(xx+4)} {f(yy+4)}L{f(xx+7)} {f(yy+15)}Q{f(xx)} {f(yy+21)} {f(xx-7)} {f(yy+15)}Z','#b6aed6')
    for i,ang in enumerate([-76,-55,-33,-13,12,34,56,77,-64,-28,24,66]):
        l=[133,147,159,147,159,147,139,127,106,118,121,103][i]
        x=160+rng.uniform(-8,8);y=302-rng.uniform(0,10);w=52 if i<8 else 61
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({ang})">'
        s+=leaf(0,0,l,w,0,'url(#leafBlue)',False)
        s+=leaf(0,-4,l*.84,w*.63,0,'#b3c787',False)
        for k in [-2,-1,0,1,2]:
            x=k*7
            s+=path(f'M0 -4 Q{f(x*2)} {f(-l*.45)} 0 {f(-l*.92)}',stroke='#5d8053',sw=.8,extra='opacity=".45"')
        s+='</g>'
    return s

def spikes(kind):
    rng=random.Random(77+kind);s='';n=15 if kind==0 else 23
    for i in range(23):
        s+=leaf(158+rng.uniform(-18,18),303,rng.uniform(23,48),rng.uniform(9,17),rng.uniform(-87,87),'url(#leaf)' if kind==0 else 'url(#leafBlue)',False)
    centers=[]
    for i in range(n):
        x=55+i*(210/(n-1))+rng.uniform(-6,6)
        y=(110 if kind==0 else 174)+rng.uniform(-45,34)
        centers.append((x,y))
        s+=stem(151+rng.uniform(-25,25),307,x,y,'#5c5961' if kind==0 else '#69836b',1.6)
        for t in [.3,.5,.7,.88]:
            bx=151*(1-t)+x*t;by=307*(1-t)+(y+15)*t
            s+=leaf(bx,by,rng.uniform(15,27),rng.uniform(8,13),rng.choice([-65,65]),'url(#leaf)' if kind==0 else 'url(#leafBlue)',False)
    for x,y in centers:
        count=13 if kind==0 else 7
        for j in range(count):
            yy=y+j*4.4
            wide=(1-j/count)*3.5+1.3
            for sign in [-1,1]:
                s+=ellipse(x+sign*wide,yy,rng.uniform(2,3.1),2.6,rng.choice(['#77669e','#9380b8','#62538b','#b09bc9']),sign*35)
        s+=stem(x,y+count*4.4,x,y,'#65516f',.9)
    return s

def grass(kind):
    rng=random.Random(109+kind);s='';colors=['#5c7949','#759154','#99a564','#496b42'] if kind==0 else ['#497967','#63907c','#82a18b','#406c5d']
    for i in range(66):
        base=160+rng.uniform(-30,30);endx=160+rng.uniform(-110,110);endy=rng.uniform(99,217) if kind==0 else rng.uniform(80,190)
        ctrlx=base+(endx-base)*.38;ctrly=endy-rng.uniform(0,38)
        s+=path(f'M{f(base)} 308Q{f(ctrlx)} {f(ctrly)} {f(endx)} {f(endy)}Q{f(ctrlx+3)} {f(ctrly+30)} {f(base+3)} 308Z',rng.choice(colors))
    for i in range(17 if kind==0 else 14):
        x=95+i*(130/(16 if kind==0 else 13))+rng.uniform(-9,9);y=rng.uniform(34,101) if kind==0 else rng.uniform(25,98)
        s+=stem(160+rng.uniform(-22,22),308,x,y,'#a89763' if kind==0 else '#81926b',1.05)
        if kind==0:
            for j in range(30):
                t=j/30; yy=y+t*83; spread=math.sin(t*math.pi)*5+1
                s+=ellipse(x+rng.uniform(-spread,spread),yy,1.2,rng.uniform(2.5,4.7),rng.choice(['#c3af78','#b49d67','#d3c18f','#9b8c61']),rng.uniform(-30,30))
        else:
            for j in range(8):
                yy=y+j*8.4;sign=(-1)**j;ex=x+sign*rng.uniform(11,24);ey=yy-rng.uniform(7,18)
                s+=stem(x,yy,ex,ey,'#9c9a78',.55)
                for k in range(3):
                    s+=ellipse(ex+sign*k*2,ey+k*3,1.0,1.8,rng.choice(['#b6a18b','#c1ae95','#9e947d']))
    return s

def cedar():
    rng=random.Random(220);s=stem(160,308,160,45,'#826d48',6)
    s+=path('M160 15C153 52 140 67 140 88C124 106 113 125 116 141C100 164 94 180 98 199C80 229 79 266 105 287C125 302 192 307 215 286C243 265 240 235 223 208C226 182 208 158 206 141C209 123 188 107 184 86C184 58 169 40 160 15Z','#204d37')
    for i in range(170):
        y=rng.uniform(43,292);maxw=(y/320)*78;x=160+rng.uniform(-maxw,maxw);l=rng.uniform(14,33)
        # Layered overlapping fan sprays, characteristic of cedar foliage.
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({f(rng.uniform(-35,35))})">'
        c=rng.choice(['#346448','#407653','#568461','#285a40','#6b9470'])
        s+=path(f'M0 8L-7 -1L-4 -8L-9 -13L-3 -19L0 {f(-l)}L4 -18L9 -12L5 -6L8 0Z',c)
        s+=path(f'M0 7L0 {f(-l*.88)}M0 -2L-5 -8M0 -10L5 -15',stroke='#8da87b',sw=.5,extra='opacity=".5"')
        s+='</g>'
    return s

# Expansion primitives: distinct botanical habits, drawn in elevation.
def palette(hexes): return hexes.split()
GREEN=palette('#32553b #497043 #66864d #7d965c #31573d')
PURPLE=palette('#715593 #9b75b3 #b299ce #83619f')
WHITE=palette('#f5f1df #e5e8d3 #fff8e9 #cbd6b8')
PINK=palette('#c86791 #dc8fae #efb7c9 #a94f7e')

def lobed_leaf(x,y,length,width,angle,color,rng):
    pts=[]
    for i in range(22):
        a=-math.pi/2+i*TAU/22
        r=1 if i%2==0 else .65
        pts.append((math.cos(a)*width*r,math.sin(a)*length*.47*r-length*.48))
    d='M'+ 'L'.join(f'{f(px)} {f(py)}' for px,py in pts)+'Z'
    return f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'+path(d,color)+path(f'M0 0L0 {f(-length*.9)}M0 {f(-length*.3)}L{f(-width*.6)} {f(-length*.65)}M0 {f(-length*.3)}L{f(width*.6)} {f(-length*.65)}',stroke='#d0c8a1',sw=.55,extra='opacity=".38"')+'</g>'

def foliage(rng,rx=112,ry=64,cy=242,n=100,colors=GREEN,ls=28,lobed=False):
    s=''
    positions=[]
    for i in range(n):
        a=rng.uniform(0,TAU);r=math.sqrt(rng.random());positions.append((160+math.cos(a)*rx*r,cy+math.sin(a)*ry*r))
    for x,y in sorted(positions,key=lambda p:p[1]):
        l=ls*rng.uniform(.75,1.35);angle=rng.uniform(-130,130);c=rng.choice(colors)
        s+=lobed_leaf(x,y,l,l*.45,angle,c,rng) if lobed else leaf(x,y,l,l*.45,angle,c,False)
    return s

def straps(rng,height=150,spread=125,colors=GREEN,n=36,width=5):
    s=''
    for i in range(n):
        bx=160+rng.uniform(-21,21);ex=160+rng.uniform(-spread,spread);ey=310-height*rng.uniform(.55,1)
        cx=bx+(ex-bx)*.45;cy=ey-rng.uniform(15,52);w=width*rng.uniform(.6,1.3)
        s+=path(f'M{f(bx)} 310Q{f(cx)} {f(cy)} {f(ex)} {f(ey)}Q{f(cx+w)} {f(cy+26)} {f(bx+w)} 310Z',rng.choice(colors))
    return s

def rose_flower(x,y,r,colors,rng):
    s=ellipse(x,y,r,r*.74,colors[-1])
    for ring,n,scale in [(1,7,.65),(.65,6,.48),(.3,5,.3)]:
        for j in range(n):
            a=j*TAU/n+rng.uniform(-.2,.2);px=x+math.cos(a)*r*ring*.53;py=y+math.sin(a)*r*ring*.36
            s+=ellipse(px,py,r*scale*.55,r*scale*.69,rng.choice(colors),math.degrees(a))
    s+=path(f'M{f(x-3)} {f(y)}q4 -6 7 0q-2 5 -6 2',stroke=colors[-1],sw=.8)
    return s

def bloom(x,y,r,colors,rng,kind='simple'):
    if kind=='rose':return rose_flower(x,y,r,colors,rng)
    if kind=='daisy':return daisy(x,y,r,17,colors,rng,False)+ellipse(x,y-2,r*.32,r*.25,'#d9b549')+ellipse(x-1,y-3,r*.18,r*.12,'#edcc65')
    if kind=='cone':return daisy(x,y,r,11,colors,rng,True)
    if kind=='star':
        s=''
        for j in range(6):s+=leaf(x,y,r,r*.45,j*60,rng.choice(colors),False)
        return s+ellipse(x,y,2.5,2,colors[-1])
    return floret(x,y,r,colors,rng.uniform(0,90),rng)

def shrub_art(rng,colors=GREEN,flowers=None,flower_kind='simple',shape='round',berries=False,lobed=False):
    s='';rx,ry,cy=(108,93,197) if shape=='upright' else (132,62,239) if shape=='low' else (117,80,219)
    for x in [65,101,135,179,219,261]:s+=stem(160+rng.uniform(-16,16),309,x,cy-ry*.65,'#74664c',rng.uniform(2,3.5))
    s+=foliage(rng,rx,ry,cy,210,colors,20 if shape=='low' else 28,lobed)
    if flowers:
        n=14 if flower_kind=='rose' else 29
        for i in range(n):
            a=i*2.4;r=math.sqrt((i+.4)/n);x=160+math.cos(a)*rx*.88*r;y=cy-ry*.28+math.sin(a)*ry*.78*r
            s+=bloom(x,y,rng.uniform(9,15) if flower_kind=='rose' else rng.uniform(5,8),flowers,rng,flower_kind)
    if berries:
        for i in range(30):
            a=i*2.4;r=math.sqrt((i+.5)/30);x=160+math.cos(a)*rx*.88*r;y=cy+math.sin(a)*ry*.75*r
            for j in range(3):s+=ellipse(x+j*3,y+j%2*3,2.7,3.1,berries)
    return s

def perennial_art(rng,flowers=PURPLE,kind='daisy',height=190,lobed=False,basal=False,n=10):
    s=foliage(rng,112,38,270,55,GREEN,35,lobed);heads=[]
    for i in range(n):
        x=53+i*214/max(1,n-1)+rng.uniform(-12,12);y=310-height*rng.uniform(.55,1);heads.append((x,y))
        s+=stem(150+rng.uniform(-22,22),309,x,y,'#5c7447',1.5)
        if not basal:
            for t in [.26,.48,.72]:
                bx=160*(1-t)+x*t;by=309*(1-t)+y*t;angle=rng.choice([-65,65])
                s+=lobed_leaf(bx,by,27,13,angle,rng.choice(GREEN),rng) if lobed else leaf(bx,by,31,14,angle,rng.choice(GREEN),False)
    for x,y in sorted(heads,key=lambda p:p[1]):s+=bloom(x,y,rng.uniform(24,32) if kind=='rose' else rng.uniform(14,22),flowers,rng,kind)
    return s

def spike_art(rng,flowers=PURPLE,height=220,n=15,leafcolor=GREEN,plume=False):
    s=foliage(rng,95,35,275,68,leafcolor,31);heads=[]
    for i in range(n):
        x=62+i*195/max(1,n-1)+rng.uniform(-9,9);y=310-height*rng.uniform(.62,1);heads.append((x,y))
        s+=stem(160+rng.uniform(-30,30),309,x,y,'#6d6f4d',1.5)
        for t in [.35,.58,.78]:s+=leaf(160*(1-t)+x*t,309*(1-t)+y*t,21,9,rng.choice([-60,60]),rng.choice(leafcolor),False)
    for x,y in heads:
        count=20 if plume else 14
        for j in range(count):
            t=j/count;spread=(t*13 if plume else math.sin(t*math.pi)*4)+1
            for sign in [-1,1]:
                xx=x+sign*rng.uniform(1,spread);yy=y+j*3.8
                s+=ellipse(xx,yy,2.4 if plume else 3.5,2.1,rng.choice(flowers),sign*32)
        s+=stem(x,y,x,y+count*3.8,'#746970',.65)
    return s

def flathead_art(rng,flowers=PINK,sedum=False):
    s=foliage(rng,120,48,262,125,palette('#70916f #8aa38a #4f795d') if sedum else GREEN,27)
    for i in range(11):
        x=55+i*21+rng.uniform(-8,8);y=165+rng.uniform(-35,65)
        s+=stem(150+rng.uniform(-25,25),309,x,y,'#65805b',3 if sedum else 1.5)
        for t in [.4,.65,.82]:s+=leaf(155*(1-t)+x*t,309*(1-t)+y*t,25,18 if sedum else 8,rng.choice([-68,68]),'#7b9a72',False)
        for j in range(48):
            a=j*2.4;r=math.sqrt(j/48)*25
            s+=floret(x+math.cos(a)*r,y+math.sin(a)*r*.34,2.2,flowers,j*13,rng)
    return s

def grass_art(rng,colors=GREEN,habit='arching',plumes=True):
    s=straps(rng,170 if habit=='arching' else 220,143 if habit=='arching' else 76,colors,88,3.4)
    if plumes:
        for i in range(17):
            x=70+i*11+rng.uniform(-8,8);y=rng.uniform(46,122)
            s+=stem(160+rng.uniform(-25,25),309,x,y,'#9b8c66',.9,bend=(x-160)*.15)
            for j in range(27):
                t=j/27;spread=math.sin(t*math.pi)*9+1
                s+=ellipse(x+rng.uniform(-spread,spread),y+j*2.1,1.1,3,rng.choice(['#c4ac87','#ddc8a2','#ae9877']),rng.uniform(-28,28))
    return s

def fern_art(rng,silver=False):
    s='';colors=palette('#90a58a #b8beb1 #788e7c #a8aea0') if silver else GREEN
    for i in range(13):
        ang=-78+i*13;length=rng.uniform(140,220);x=160+rng.uniform(-7,7);y=310-rng.uniform(0,7)
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({ang})">'+stem(0,0,0,-length,'#7a705b' if silver else '#5d773e',1.3)
        for j in range(15):
            t=(j+1)/17;yy=-length*t;pin=math.sin(t*math.pi)*28
            for sign in [-1,1]:
                s+=stem(0,yy,sign*pin,yy-16,'#72835c',.6)
                for k in range(5):
                    xx=sign*pin*k/5;ly=yy-16*k/5
                    s+=leaf(xx,ly,9*(1-k/7),3,sign*48,rng.choice(colors),False)
        s+='</g>'
    return s

def conifer_art(rng,colors=GREEN,shape='cone',needles=False):
    s=stem(160,310,160,29,'#78634a',5)
    if shape=='globe': return shrub_art(rng,colors,shape='low')
    for level in range(20):
        y=40+level*13;width=(level/19)**.78*(97 if shape=='cone' else 47)
        for sign in [-1,1]:
            s+=stem(160,y,160+sign*width,y+14,'#6c7350',2)
            for j in range(12):
                t=j/12;x=160+sign*width*t;yy=y+14*t
                c=rng.choice(colors)
                if needles:
                    for k in range(5):s+=path(f'M{f(x)} {f(yy)}l{f(sign*(4+k))} {f(-9+k*2)}',stroke=c,sw=1.35)
                else:s+=leaf(x,yy,18,8,sign*38,c,False)
    return s

def bulb_art(rng,flowers=PINK,kind='tulip'):
    s=straps(rng,155,120,palette('#386d4e #538657 #72996a #356849'),24,12)
    for i in range(7):
        x=75+i*29+rng.uniform(-6,6);y=rng.uniform(95,183);s+=stem(150+rng.uniform(-25,25),309,x,y,'#68894c',2.1)
        if kind=='tulip':
            for dx,col in [(-7,flowers[-1]),(7,flowers[0]),(0,flowers[1])]:s+=path(f'M{f(x)} {f(y+19)}C{f(x+dx-24)} {f(y+12)} {f(x+dx-15)} {f(y-17)} {f(x+dx)} {f(y-22)}C{f(x+dx+15)} {f(y-14)} {f(x+dx+22)} {f(y+12)} {f(x)} {f(y+19)}Z',col)
        elif kind=='iris':
            for angle in [-42,0,42]:s+=leaf(x,y,31,20,angle,rng.choice(flowers),False)
            for angle in [-110,110,180]:s+=leaf(x,y,34,19,angle,rng.choice(flowers),False)
            s+=path(f'M{f(x-4)} {f(y+3)}l4 15l4 -15',stroke='#e5ca75',sw=3)
        else:s+=bloom(x,y,29,flowers,rng,'star')
    return s

def groundcover_art(rng,colors=GREEN,flowers=None,lobed=False):
    s=foliage(rng,143,29,276,215,colors,18,lobed)
    if flowers:
        for i in range(36):
            a=i*2.4;r=math.sqrt((i+.5)/36);x=160+math.cos(a)*132*r;y=262+math.sin(a)*24*r
            s+=bloom(x,y,5.5,flowers,rng,'simple')
    return s
def five_flower(x,y,r,colors,rng):
    s=''
    for j in range(5):
        a=j*TAU/5;s+=ellipse(x+math.cos(a)*r*.45,y+math.sin(a)*r*.4,r*.46,r*.46,rng.choice(colors))
    return s+ellipse(x,y,r*.14,r*.14,'#e5d698')

def lace_head(x,y,r,colors,rng,double=False):
    s=''
    for i in range(65):
        a=i*2.4;rr=math.sqrt(i/65)*r*.7;s+=ellipse(x+math.cos(a)*rr,y+math.sin(a)*rr*.42,1.7,1.45,rng.choice(colors))
    for j in range(9):
        a=j*TAU/9;xx=x+math.cos(a)*r;yy=y+math.sin(a)*r*.5
        s+=floret(xx,yy,rng.uniform(7,10),colors,j*23,rng)
        if double:s+=floret(xx,yy,5,colors,j*23+45,rng)
    return s

def hydrangea_art(rng,colors,kind='mop',compact=False,dark=False):
    s='';heads=[(70,168,32),(117,113,38),(179,98,41),(243,160,36),(87,230,33),(180,198,42),(260,236,29)]
    if compact:heads=[(65,208,25),(119,174,30),(186,168,29),(248,212,26),(159,240,29)]
    for x,y,r in heads:s+=stem(160+rng.uniform(-22,22),310,x,y,'#292a31' if dark else '#7b7650',3.1)
    s+=foliage(rng,127,56,253,130,GREEN,34 if not compact else 26)
    for x,y,r in heads:
        if kind=='lace':s+=lace_head(x,y,r,colors,rng)
        elif kind=='double':
            for i in range(35):
                a=i*2.4;rr=math.sqrt(i/35)*r;xx=x+math.cos(a)*rr;yy=y+math.sin(a)*rr*.7
                s+=floret(xx,yy,7,colors,i*17,rng)+floret(xx,yy,4.1,colors,i*17+45,rng)
        elif kind=='panicle':s+=panicle(x,y,r*1.6,r*2.4,colors,rng)
        else:s+=head(x,y,r,colors,rng)
    return s

def needle_globe(rng,standard=False):
    cy=121 if standard else 228;ry=69 if standard else 72;rx=108 if standard else 124
    s=stem(160,310,160,cy,'#857052',7 if standard else 5)
    colors=palette('#779b9d #a2b8ba #517c83 #8ca9ad #658e94')
    for i in range(340):
        a=i*2.4;r=math.sqrt((i+.4)/340);x=160+math.cos(a)*rx*r;y=cy+math.sin(a)*ry*r
        angle=rng.uniform(-110,110);c=rng.choice(colors)
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'
        s+=stem(0,7,0,-14,c,1.4)
        for j in range(5):s+=path(f'M0 {7-j*4}l-5 -6M0 {7-j*4}l5 -6',stroke=c,sw=1.2)
        s+='</g>'
    return s

def rounded_hosta(rng,variegated=False):
    s=''
    for x,y in [(123,75),(192,87)]:
        s+=stem(160,308,x,y,'#89977b',1.7)
        for j in range(7):s+=ellipse(x+(-1)**j*5,y+j*14,4,7,'#edeedf' if variegated else '#d7d1e4',(-1)**j*20)
    for i,angle in enumerate([-76,-55,-34,-12,15,38,61,79,-52,-18,22,57]):
        l=rng.uniform(99,158);w=l*.46;x=160+rng.uniform(-8,8);y=309-rng.uniform(0,9)
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({angle})">'
        outer='#dce0b3' if variegated else rng.choice(['#8ca8a7','#7f9d9d','#a3b8b5','#6d9698'])
        d=f'M0 0C{f(-w*.9)} {f(-l*.18)} {f(-w)} {f(-l*.67)} {f(-w*.45)} {f(-l*.86)}Q0 {f(-l*1.08)} {f(w*.45)} {f(-l*.86)}C{f(w)} {f(-l*.67)} {f(w*.9)} {f(-l*.18)} 0 0Z'
        s+=path(d,outer)
        if variegated:s+=f'<g transform="scale(.77 .9)">'+path(d,rng.choice(['#91af63','#81a25b','#a8bd73']))+'</g>'
        for k in [-2,-1,0,1,2]:s+=path(f'M0 -3Q{f(k*w*.44)} {f(-l*.5)} 0 {f(-l*.94)}',stroke='#c5d4b7' if not variegated else '#d3dfab',sw=.65,extra='opacity=".52"')
        s+='</g>'
    return s

def maple_art(rng):
    s=path('M146 310Q158 267 155 222L144 168L149 135L160 203L170 160L187 120L183 161L167 226L171 309Z','#71534a')
    for x,y in [(48,104),(80,63),(124,42),(194,38),(244,72),(277,129)]:s+=stem(160,230,x,y,'#75524b',3.6,bend=rng.uniform(-15,15))
    colors=palette('#702c3d #96384b #b24958 #662c3c #854052')
    for i in range(245):
        a=i*2.4;r=math.sqrt((i+.5)/245);x=160+math.cos(a)*128*r;y=111+math.sin(a)*74*r
        s+=lobed_leaf(x,y,rng.uniform(17,27),rng.uniform(9,15),rng.uniform(-140,140),rng.choice(colors),rng)
    return s

def elderberry_art(rng):
    s='';colors=palette('#302d3b #483549 #51394d #674657')
    for i in range(16):
        x=47+i*15;y=130+rng.uniform(-55,65);s+=stem(160,310,x,y,'#68504d',2)
        for t in [.3,.45,.6,.75,.9]:
            bx=160*(1-t)+x*t;by=310*(1-t)+y*t
            for sign in [-1,1]:
                s+=stem(bx,by,bx+sign*33,by-22,'#59404b',.7)
                for k in range(5):s+=lobed_leaf(bx+sign*k*7,by-k*4,20,6,sign*55,rng.choice(colors),rng)
    for x,y in [(65,133),(126,95),(201,107),(251,160),(159,185)]:
        for j in range(40):
            a=j*2.4;r=math.sqrt(j/40)*28;s+=five_flower(x+math.cos(a)*r,y+math.sin(a)*r*.3,2.4,palette('#dca4bc #bd7fa3 #edc3cf'),rng)
    return s

def delphinium_art(rng,mixed=False,airy=False):
    s=foliage(rng,102,38,274,90,GREEN,28,True)
    for i in range(8 if airy else 11):
        x=65+i*(190/(7 if airy else 10));y=rng.uniform(104,164) if airy else rng.uniform(55,135)
        s+=stem(160,309,x,y,'#657e51',1.5)
        colors=rng.choice([palette('#769ccf #93b4e2 #627cbd'),PURPLE,WHITE]) if mixed else palette('#85a9d7 #abc6ea #6b92ca')
        for j in range(7 if airy else 12):
            yy=y+j*(13 if airy else 9);xx=x+(-1)**j*(8 if airy else 4)+rng.uniform(-4,4)
            s+=stem(x,yy+5,xx,yy,'#678052',.6)+five_flower(xx,yy,7.3 if airy else 7,colors,rng)
    return s

def heuchera_art(rng,amber=False):
    colors=palette('#c18b4f #dba168 #b97842 #e1ae75 #a97b4c') if amber else palette('#597443 #79944d #42663e #8b9e5b')
    s=''
    for x,y in [(97,116),(164,91),(218,134)]:
        s+=stem(160,310,x,y,'#8b6654',1.2)
        for j in range(9):s+=ellipse(x+(-1)**j*rng.uniform(3,8),y+j*10,2.2,3.1,'#e5c3b4')
    return s+scalloped_clump(rng,colors)

def daffodil_art(rng):
    s=straps(rng,165,105,GREEN,24,7)
    for x,y in [(68,170),(109,100),(151,139),(203,84),(245,158),(181,212)]:
        s+=stem(160,310,x,y,'#6b874b',1.8)
        s+=bloom(x,y,29,WHITE,rng,'star')
        s+=path(f'M{f(x-6)} {f(y-8)}L{f(x-12)} {f(y+9)}Q{f(x)} {f(y+19)} {f(x+12)} {f(y+9)}L{f(x+6)} {f(y-8)}Z','#e7c746')
        s+=ellipse(x,y+8,11,4.5,'#b99528')+ellipse(x,y+7,8,2.4,'#e1b636')
    return s

def phlox_carpet(rng,colors):
    s=foliage(rng,145,24,278,190,palette('#3d6849 #547f51 #72915d'),13)
    for i in range(100):
        a=i*2.4;r=math.sqrt((i+.5)/100);x=160+math.cos(a)*140*r;y=267+math.sin(a)*26*r
        s+=five_flower(x,y,rng.uniform(4.5,6.8),colors,rng)
    return s

def rosette_saxifrage(rng):
    s=''
    for x,y in [(70,281),(112,264),(162,282),(211,269),(256,286)]:
        for j in range(12):s+=leaf(x,y,rng.uniform(16,24),7,j*30,'#d9ddc7',False)+leaf(x,y,rng.uniform(13,20),5,j*30,'#729478',False)
    for x,y in [(88,163),(157,110),(218,150)]:
        s+=stem(160,292,x,y,'#9a8065',1.3)
        for j in range(8):
            yy=y+j*14;xx=x+(-1)**j*(12+j)
            s+=stem(x,yy+10,xx,yy,'#9b8065',.7)+five_flower(xx,yy,4.6,WHITE,rng)
    return s

def tall_phlox(rng):
    s=foliage(rng,95,32,276,55,GREEN,30)
    for x,y in [(68,126),(113,85),(165,113),(214,67),(259,148),(182,197)]:
        s+=stem(160,310,x,y,'#6a7e4e',2)
        for t in [.3,.5,.7,.85]:
            for sign in [-1,1]:s+=leaf(160*(1-t)+x*t,310*(1-t)+y*t,33,13,sign*47,rng.choice(GREEN),False)
        for j in range(22):
            a=j*2.4;r=math.sqrt(j/22)*24;s+=five_flower(x+math.cos(a)*r,y+math.sin(a)*r*.7,6.3,PINK,rng)
    return s

def climbing_rose(rng):
    s='';colors=palette('#f0d7d0 #f4e9dc #e5b9c1 #cf8f9e')
    for ex,ey in [(35,78),(83,38),(144,20),(209,48),(278,99)]:
        s+=path(f'M160 310Q{ex} 226 {ex} {ey}',stroke='#6a7850',sw=3)
        for j in range(10):
            t=(j+1)/11;x=160*(1-t)+ex*t;y=310*(1-t)+ey*t
            for sign in [-1,1]:s+=leaf(x,y,26,13,sign*62,rng.choice(GREEN),False)
        s+=rose_flower(ex,ey,22,colors,rng)
    for x,y in [(69,157),(218,159),(127,212),(246,238),(161,114)]:s+=rose_flower(x,y,23,colors,rng)
    return s

def double_tulip(rng):
    s=straps(rng,155,112,GREEN,23,13)
    colors=palette('#e0a3bb #f1d2d9 #f9eee6 #c5779e')
    for x,y in [(73,165),(112,94),(162,138),(214,101),(255,180)]:
        s+=stem(160,309,x,y,'#6b8750',2.1)+rose_flower(x,y,25,colors,rng)
        for j in range(34):
            a=j*TAU/34;xx=x+math.cos(a)*24;yy=y+math.sin(a)*17
            s+=path(f'M{f(xx)} {f(yy)}l{f(math.cos(a)*3)} {f(math.sin(a)*3-1)}',stroke='#f7e6e4',sw=.8)
    return s

def sedum_mat(rng):
    s='';colors=palette('#b9c841 #d4db58 #93b336 #e0db66')
    for i in range(120):
        a=i*2.4;r=math.sqrt((i+.5)/120);x=160+math.cos(a)*139*r;y=281+math.sin(a)*25*r
        for j in range(6):s+=leaf(x,y,12,3,j*60,rng.choice(colors),False)
    return s

def draw_expansion(plant):
    ident=plant['id'];rng=random.Random(sum((i+1)*ord(c) for i,c in enumerate(ident)))
    blue=palette('#7098c9 #8eb6df #a2bce6 #587eb4');lilac=palette('#bd9acb #d6badc #a37cba #dfc6e4')
    if ident=='english-lavender':return spike_art(rng,PURPLE,190,18,palette('#819486 #9baa91 #627c71'))
    if ident=='all-gold-hakone-grass':return fountain_grass(rng,True)
    if ident in ['green-gem-boxwood','suffruticosa-boxwood']:
        return dense_boxwood(rng,'low' if ident.startswith('suff') else 'round')
    if ident=='green-mountain-boxwood':return dense_boxwood(rng,'pyramid')
    if ident=='blue-globe-spruce':return needle_globe(rng)
    if ident=='standard-blue-globe-spruce':return needle_globe(rng,True)
    if ident=='lets-dance-diva-hydrangea':return hydrangea_art(rng,lilac,'lace')
    if ident=='incrediball-hydrangea':return hydrangea_art(rng,WHITE)
    if ident in ['lets-dance-sky-view-hydrangea','big-daddy-hydrangea']:return hydrangea_art(rng,blue)
    if ident=='endless-summer-hydrangea':return hydrangea_art(rng,palette('#98a6d6 #c398c9 #a29ad0 #cfacd3'))
    if ident=='eternity-hydrangea':return hydrangea_art(rng,lilac,'double')
    if ident=='zorro-hydrangea':return hydrangea_art(rng,blue,'lace',dark=True)
    if ident=='tiny-tuff-stuff-hydrangea':return hydrangea_art(rng,palette('#b3c8df #c7cee8 #92b5cf #a9add6'),'lace',True)
    if ident=='windermere-rose':return shrub_art(rng,flowers=palette('#f1ebd6 #e5dfbe #fff7df #c3b79b'),flower_kind='rose')
    if ident=='desdemona-rose':return shrub_art(rng,flowers=palette('#f5e7e1 #ead0d0 #fff2e6 #d5b2b8'),flower_kind='rose',shape='upright')
    if ident=='mini-stars-delphinium':return delphinium_art(rng,True)
    if ident=='fireglow-japanese-maple':return maple_art(rng)
    if ident=='black-lace-elderberry':return elderberry_art(rng)
    if ident in ['erica-astilbe','white-astilbe','younique-pink-astilbe']:
        colors=WHITE if ident=='white-astilbe' else palette('#c66d9d #df97bd #ad548d #e7b0cb') if ident.startswith('younique') else palette('#d8a4b6 #e9bfcc #be839f #dca4bd')
        return spike_art(rng,colors,180 if ident.startswith('younique') else 235,17,plume=True)
    if ident=='whoops-a-daisy':return perennial_art(rng,WHITE,'daisy',165,n=17)
    if ident=='charming-billy-iris':return bulb_art(rng,palette('#8166a2 #9f83b5 #67528e #bea6c8'),'iris')
    if ident=='golden-irish-yew':return columnar_yew(rng,True)
    if ident=='hicks-yew':return columnar_yew(rng)
    if ident=='silver-bullet-hosta':return rounded_hosta(rng)
    if ident=='fragrant-bouquet-hosta':return rounded_hosta(rng,True)
    if ident=='northern-exposure-heuchera':return heuchera_art(rng)
    if ident=='amber-waves-heuchera':return heuchera_art(rng,True)
    if ident=='ostrich-fern':return fern_art(rng)
    if ident=='goblet-daffodil':return daffodil_art(rng)
    if ident=='moss-phlox':return phlox_carpet(rng,PINK)
    if ident=='blue-emerald-phlox':return phlox_carpet(rng,palette('#9c9bd0 #b6b1df #868ac0 #c5bfe9'))
    if ident=='rose-quartz-phlox':return phlox_carpet(rng,palette('#e5b5c6 #f0d0d8 #d59eb7 #efc2d2'))
    if ident=='blue-fescue':return fountain_grass(rng)
    if ident=='purple-mountain-saxifrage':return phlox_carpet(rng,palette('#a75b9a #c177b1 #b664aa #db96c8'))
    if ident=='lifelong-saxifrage':return rosette_saxifrage(rng)
    if ident=='frikarts-aster':return perennial_art(rng,palette('#9a9dd0 #b1afde #848fc4 #c1bde8'),'daisy',198,n=19)
    if ident=='coronation-gold-yarrow':return flathead_art(rng,palette('#d2b338 #e2c34b #c39e2b #ead05b'))
    if ident=='garden-phlox':return tall_phlox(rng)
    if ident=='summer-blues-delphinium':return delphinium_art(rng,airy=True)
    if ident=='bleu-aimable-tulip':return bulb_art(rng,lilac)
    if ident=='cool-crystal-tulip':return double_tulip(rng)
    if ident=='single-late-tulip':return bulb_art(rng,palette('#d98da7 #e6aac0 #c57394 #f0bfcd'))
    if ident=='angel-face-rose':return shrub_art(rng,flowers=palette('#a677b5 #c299cd #d6b2dd #8d5c9f'),flower_kind='rose')
    if ident=='lavender-ice-rose':return shrub_art(rng,flowers=palette('#c2accc #ddcddd #e7dde7 #a98fb6'),flower_kind='rose',shape='low')
    if ident=='eden-climbing-rose':return climbing_rose(rng)
    if ident=='angelinas-teacup-sedum':return sedum_mat(rng)
    if ident=='panicle-hydrangea':return hydrangea_art(rng,WHITE,'panicle')
    if ident=='pink-peony':return perennial_art(rng,palette('#d388a4 #e9b1c4 #bf6b91 #f1c8d6'),'rose',195,lobed=True,n=7)
    raise ValueError('No illustration profile: '+ident)

def dense_boxwood(rng,shape='round'):
    s='';colors=palette('#2b5034 #42683b #648247 #365c35 #7a9555')
    for x in [141,158,174]:s+=stem(160,310,x,232,'#716347',3)
    for i in range(1050):
        a=rng.uniform(0,TAU);r=math.sqrt(rng.random())
        if shape=='pyramid':
            y=rng.uniform(48,297);rx=(y-25)*.32; x=160+rng.uniform(-rx,rx)
        else:
            x=160+math.cos(a)*124*r;y=(240 if shape=='low' else 218)+math.sin(a)*(62 if shape=='low' else 83)*r
        s+=ellipse(x,y,rng.uniform(3,5),rng.uniform(5,7.5),rng.choice(colors),rng.uniform(-80,80))
    return s

def columnar_yew(rng,gold=False):
    s=stem(160,310,160,43,'#756447',5)
    colors=palette('#7c9146 #b6b556 #d1bf64 #617d3e #a6ad51') if gold else palette('#294d36 #42663e #52784a #345d3b #65834b')
    for i in range(630):
        y=rng.uniform(35,303);t=(y-35)/268;rx=(45 if gold else 63)*math.sin(t*math.pi)**.25;x=160+rng.uniform(-rx,rx)
        angle=rng.uniform(-60,60);c=rng.choice(colors)
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'
        s+=stem(0,6,0,-13,c,.7)
        for j in range(5):
            s+=leaf(0,4-j*4,10,2.4,-54,c,False)+leaf(0,4-j*4,10,2.4,54,c,False)
        s+='</g>'
    return s

def fountain_grass(rng,gold=False):
    s='';colors=palette('#b4b94f #dbcf64 #c9c958 #a3ad48 #e3d87b') if gold else palette('#6e96a4 #90aeb9 #a3bbc4 #5c8596 #7da1ae')
    for i in range(140 if gold else 225):
        bx=160+rng.uniform(-50 if gold else -30,50 if gold else 30)
        by=rng.uniform(265,310) if gold else rng.uniform(302,310)
        ex=160+rng.uniform(-139,139);dx=ex-160
        if gold:
            ey=265+rng.uniform(-28,29);peak=185+rng.uniform(-27,35)
        else:
            ey=302-math.sqrt(max(0,140**2-dx**2))*rng.uniform(.67,1.14);peak=ey-18
        cx=bx+(ex-bx)*.45;w=rng.uniform(3.6,6.5) if gold else rng.uniform(.65,1.4)
        s+=path(f'M{f(bx)} {f(by)}Q{f(cx)} {f(peak)} {f(ex)} {f(ey)}Q{f(cx+w)} {f(peak+15)} {f(bx+w)} {f(by)}Z',rng.choice(colors))
    return s

def scalloped_clump(rng,colors):
    s=''
    for i in range(64):
        a=i*2.4;r=math.sqrt((i+.5)/64);x=160+math.cos(a)*103*r;y=270+math.sin(a)*31*r;size=rng.uniform(21,33)
        pts=[]
        for j in range(70):
            ang=j*TAU/70;rad=size*(.85+.15*math.cos(ang*7));pts.append((math.cos(ang)*rad,math.sin(ang)*rad*.7))
        d='M'+'L'.join(f'{f(px)} {f(py)}' for px,py in pts)+'Z'
        s+=f'<g transform="translate({f(x)} {f(y)}) rotate({f(rng.uniform(-25,25))})">'+path(d,rng.choice(colors))
        for j in range(7):
            a=j*TAU/7;s+=path(f'M0 4L{f(math.cos(a)*size*.72)} {f(math.sin(a)*size*.5)}',stroke='#dfc3a0',sw=.55,extra='opacity=".4"')
        s+='</g>'
    return s

if __name__=='__main__':
    manifest=json.loads((ROOT/'scripts/plant-expansion.json').read_text())
    for plant in manifest['plants']:
        write(plant['id'],plant['commonName'],plant['botanicalName'],draw_expansion(plant))
    print('Generated '+str(len(manifest['plants']))+' original elevation SVGs. Run crop_plant_expansion.cjs next.')
