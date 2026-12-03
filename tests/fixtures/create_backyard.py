"""Regenerate the synthetic test backyard. No photographs or external assets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

folder = Path(__file__).resolve().parent
image = Image.new('RGB', (1600, 1000), '#a8cbd5')
draw = ImageDraw.Draw(image)
# An intentionally simple, fictional yard: sky, lawn, fence, patio and planting.
draw.rectangle((0, 430, 1599, 999), fill='#71915c')
draw.rectangle((0, 370, 1599, 540), fill='#ad926e')
for x in range(0, 1600, 55):
    draw.line((x, 370, x, 540), fill='#786d51', width=5)
draw.rectangle((45, 220, 440, 600), fill='#d2c9ad')
draw.polygon(((15, 220), (240, 60), (475, 220)), fill='#68716b')
draw.rectangle((105, 290, 215, 435), fill='#62818b')
draw.rectangle((280, 335, 385, 600), fill='#676b56')
draw.polygon(((0, 1000), (0, 700), (580, 610), (840, 1000)), fill='#b3b5a8')
for x in range(-200, 850, 110):
    draw.line((x, 610, x+210, 1000), fill='#d9d5c5', width=5)
for y in range(660, 1000, 85):
    draw.line((0, y, 850, y), fill='#d9d5c5', width=5)
for x, y, radius in [(1240, 445, 95), (1390, 440, 80), (1090, 465, 75)]:
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill='#425e3d')
draw.rectangle((30, 925, 700, 978), fill='#f0efe5')
try:
    font = ImageFont.truetype('DejaVuSans.ttf', 27)
except OSError:
    font = ImageFont.load_default()
draw.text((48, 936), 'SYNTHETIC TEST GARDEN — NOT A REAL SITE', fill='#183c2b', font=font)
image.save(folder/'synthetic-backyard.png')
image.save(folder/'synthetic-backyard.jpg', quality=88)
image.save(folder/'synthetic-backyard.webp', quality=88)
# A portrait crop of this same synthetic scene exercises uncropped image layout.
image.crop((0, 0, 750, 1000)).save(folder/'synthetic-backyard-portrait.png')
