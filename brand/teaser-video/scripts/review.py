# Render a set of frames and tile them into contact sheets for review.
# usage: python3 scripts/review.py <sheet-prefix> <frame> [frame ...]
import subprocess, sys, glob, os, shutil
from PIL import Image, ImageDraw
prefix, frames = sys.argv[1], sys.argv[2:]
out = 'out/review'
shutil.rmtree(out, ignore_errors=True)
r = subprocess.run(['npx', 'remotion', 'render', 'Teaser', out, '--frames=' + ','.join(frames), '--image-format=jpeg', '--log=error'], capture_output=True, text=True)
print((r.stdout + r.stderr)[-1500:])
files = sorted(glob.glob(out + '/*.jpeg') + glob.glob(out + '/*.jpg'))
cols, tw, th = 3, 640, 360
for s in range(0, len(files), 12):
    chunk = files[s:s + 12]
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * th), (255, 0, 255))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        im = Image.open(f).resize((tw, th), Image.LANCZOS)
        x, y = (i % cols) * tw, (i // cols) * th
        sheet.paste(im, (x, y))
        d.rectangle((x, y, x + 150, y + 14), fill=(0, 0, 0)); d.text((x + 3, y + 1), os.path.basename(f), fill=(255, 255, 0))
    name = f'{prefix}-{s // 12}.jpg'
    sheet.save(name, quality=82); print(name, len(chunk))
