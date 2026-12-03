#!/usr/bin/env python3
"""Generate the original fictional perspective garden used by the Playground.
No client photos or external artwork. Run from the repository root.
"""
from pathlib import Path
from random import Random
r=Random(718)
s=['''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" role="img" aria-labelledby="title desc"><title id="title">A fictional courtyard for planting ideas</title><desc id="desc">Original eye-level garden illustration with a cedar screen, pergola, stone terrace and open lawn. It is not a client project or photograph.</desc><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d7e3df"/><stop offset="1" stop-color="#f4eee0"/></linearGradient>
<linearGradient id="lawn" x2=".25" y2="1"><stop stop-color="#889c63"/><stop offset=".6" stop-color="#6d864e"/><stop offset="1" stop-color="#536c40"/></linearGradient>
<linearGradient id="timber" x2="1" y2=".15"><stop stop-color="#b6a185"/><stop offset=".5" stop-color="#c2ad90"/><stop offset="1" stop-color="#9b8a73"/></linearGradient>
<linearGradient id="stone" x2=".6" y2="1"><stop stop-color="#cecbbd"/><stop offset="1" stop-color="#b5b5a5"/></linearGradient>
<linearGradient id="deck" x2="0" y2="1"><stop stop-color="#9f886c"/><stop offset="1" stop-color="#c4aa84"/></linearGradient>
<radialGradient id="sun"><stop stop-color="#f7f2d5" stop-opacity=".75"/><stop offset="1" stop-color="#f7f2d5" stop-opacity="0"/></radialGradient>
<linearGradient id="bed" x2="0" y2="1"><stop stop-color="#625a46"/><stop offset="1" stop-color="#454b38"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>
<pattern id="wood-grain" width="19" height="100" patternUnits="userSpaceOnUse"><path d="M4 0Q1 35 5 65T3 100M13 0Q16 40 12 62T14 100" fill="none" stroke="#7a6e59" stroke-width=".65" opacity=".2"/></pattern>
<clipPath id="grass-clip"><path d="M0 596L1150 558L1600 780V1000H0Z"/></clipPath>
<clipPath id="paving-clip"><path d="M0 620L265 594L642 1000H0Z"/></clipPath>
</defs>
<path fill="url(#sky)" d="M0 0h1600v1000H0z"/>
<ellipse cx="490" cy="165" rx="540" ry="250" fill="url(#sun)"/>
''']
def add(x):s.append(x)
# Distant tree crowns, varied small foliage instead of flat circles.
for cx,cy,rx,ry in [(-60,240,230,190),(215,240,200,170),(493,245,130,170),(735,260,155,155),(990,250,190,190),(1410,270,260,210),(1640,290,190,200)]:
 add(f'<path d="M{cx} 465L{cx-8} {cy-80}M{cx} 330L{cx-rx*.5} {cy}M{cx} 325L{cx+rx*.5} {cy-25}" stroke="#6e7662" stroke-width="10" fill="none"/>')
 for _ in range(90):
  x=cx+r.uniform(-rx,rx); y=cy+r.uniform(-ry,ry)
  if ((x-cx)/rx)**2+((y-cy)/ry)**2>1:continue
  a=r.uniform(19,45); col=r.choice(['#647c61','#71896a','#849575','#8e9f7c','#566f59'])
  add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a:.1f}" ry="{a*.72:.1f}" fill="{col}" opacity=".84"/>')
# Back cedar boundary: regular joins, subtle grain, darker recess.
add('<path d="M0 395L1600 365V616L0 656Z" fill="#776f5b"/>')
for i in range(80):
 x=i*20; top=395-x*30/1600; bottom=656-x*40/1600
 add(f'<path d="M{x+1} {top:.1f}l18 -.34V{bottom:.1f}l-18 .45Z" fill="url(#timber)"/>')
add('<path d="M0 395L1600 365V616L0 656Z" fill="url(#wood-grain)"/>')
add('<path d="M0 391L1600 361v7L0 398Z" fill="#d0bfa0"/>')
for x in [0,320,640,960,1280,1590]:
 top=391-x*30/1600
 add(f'<path d="M{x} {top}h10v266h-10Z" fill="#93846c"/>')
# Wide bare planting strip with warm coping.
add('<path d="M0 601L1135 562L1600 692V824L0 743Z" fill="url(#bed)"/>')
add('<path d="M0 634L1133 588L1600 747V777L1128 608L0 655Z" fill="#c5c1af"/>')
add('<path d="M0 634L1133 588L1600 747v7L1132 597L0 641Z" fill="#e6dfcb"/>')
# Main green plane; fine grass texture seeded and understated.
add('<path d="M0 650L1130 607L1600 777V1000H0Z" fill="url(#lawn)"/>')
add('<g clip-path="url(#grass-clip)">')
for i in range(3900):
 x=r.uniform(0,1600);y=r.uniform(610,1000);q=(y-600)/400
 add(f'<path d="M{x:.1f} {y:.1f}l{r.uniform(-2,2):.1f} {-r.uniform(1.5,4)*(q+.5):.1f}" stroke="{r.choice(["#bdc496","#3f6240","#a2ae77"])}" stroke-opacity="{r.uniform(.1,.25):.2f}" stroke-width=".8"/>')
add('</g>')
# Paving fans toward the foreground, with visible joints.
add('<path d="M0 620L265 594L642 1000H0Z" fill="url(#stone)"/>')
add('<g clip-path="url(#paving-clip)" stroke="#e3dfce" stroke-width="3" fill="none">')
for y in [641,701,783,890]:add(f'<path d="M0 {y}L700 {y-26}"/>')
for x in [-600,-200,200,600,1000]:add(f'<path d="M{x} 1020L175 575"/>')
add('</g><path d="M265 594L642 1000" fill="none" stroke="#888e72" stroke-width="8"/>')
# Step pads in the open garden. No pre-planted specimens in the editable zone.
for path in ['M730 666L846 662L871 693L741 698Z','M743 732L899 730L935 775L760 780Z','M761 826L973 824L1027 888L784 895Z']:
 add(f'<path d="{path}" fill="#b0b29a" opacity=".45" transform="translate(7 9)"/><path d="{path}" fill="#d9d5c2"/>')
# Timber terrace and modern cedar pergola on the right.
add('<path d="M1128 531L1536 514L1600 642V788L1072 624Z" fill="#74664e"/>')
add('<path d="M1128 523L1536 507L1600 630V766L1072 614Z" fill="url(#deck)"/>')
for i in range(18):
 t=i/18; add(f'<path d="M{1128-56*t:.1f} {523+91*t:.1f}L1600 {533+233*t:.1f}" stroke="#796d55" stroke-opacity=".55"/>')
# Sunlit slat shadows on the terrace and lawn.
add('<g opacity=".17" fill="#233b2b">')
for i in range(9):
 x=1100+i*35; add(f'<path d="M{x} 590l20 0 150 290-26 0Z"/>')
add('</g>')
add('<path d="M1132 245L1530 225L1575 282L1105 306Z" fill="#1e342c"/>')
for i in range(12):
 x=1132+i*35; add(f'<path d="M{x} {245-(x-1132)*.05:.1f}l13 -.7 46 59-15 1Z" fill="#3d5146"/>')
add('<path d="M1105 300L1575 276v18L1105 320Z" fill="#263c31"/>')
add('<path d="M1112 310h14v305l-14-4ZM1550 288h17v448l-17-5Z" fill="#2e4438"/>')
# Light linen sofa under the pergola, readable scale cues.
add('<path d="M1212 475L1475 463L1532 533L1260 553Z" fill="#5a5d4c"/>')
add('<path d="M1226 448L1450 441L1479 487L1256 497Z" fill="#ddd7c3"/>')
add('<path d="M1256 497L1479 487L1507 526L1281 542Z" fill="#eee7d3"/>')
add('<path d="M1212 470L1236 468L1281 542V565L1259 564ZM1490 484l20-1 33 43v24l-21 1Z" fill="#beb89f"/>')
add('<path d="M1267 560v18M1518 545v18" stroke="#354438" stroke-width="7"/>')
add('<path d="M1289 454l43-3 13 37-42 3Z" fill="#859779"/><path d="M1393 448l37-1 23 35-39 2Z" fill="#c2ab83"/>')
add('<ellipse cx="1366" cy="575" rx="65" ry="19" fill="#6c6c56" opacity=".3"/><path d="M1318 563v40M1403 559v34" stroke="#536152" stroke-width="7"/><ellipse cx="1357" cy="554" rx="67" ry="18" fill="#ded9c7"/>')
# A modest stone water vessel, distant accent; foreground remains blank.
add('<ellipse cx="1027" cy="558" rx="33" ry="9" fill="#4f5846"/><path d="M1000 537q1 32 27 32t27-32Z" fill="#858e7e"/><ellipse cx="1027" cy="537" rx="27" ry="8" fill="#c3c6b3"/><ellipse cx="1027" cy="537" rx="21" ry="5" fill="#819d94"/>')
# Dappled, soft canopy shadows.
add('<g opacity=".12" fill="#1b432e" filter="url(#blur)"><path d="M0 730Q205 720 330 1000H0Z"/>')
for i in range(30):
 add(f'<ellipse cx="{r.uniform(0,300):.1f}" cy="{r.uniform(650,1000):.1f}" rx="{r.uniform(15,55):.1f}" ry="{r.uniform(4,15):.1f}" transform="rotate(24)"/>')
add('</g><path d="M0 0H1600V1000H0Z" fill="#e5ddbc" opacity=".035"/></svg>')
Path('dist/assets/playground/example-backyard.svg').write_text(''.join(s))
print('Original SVG',Path('dist/assets/playground/example-backyard.svg').stat().st_size,'bytes')
