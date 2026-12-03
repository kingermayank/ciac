# Pull frames out of a rendered video and tile them into contact sheets.
# usage: python3 scripts/sheet-from-video.py <video> <sheet-prefix> <frame> [frame ...]
import subprocess, sys, os, tempfile
from PIL import Image, ImageDraw
video, prefix, frames = sys.argv[1], sys.argv[2], [int(f) for f in sys.argv[3:]]
tmp = tempfile.mkdtemp()
cols, tw, th = 3, 640, 360
ims = []
for f in frames:
    p = os.path.join(tmp, f'{f}.jpg')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{f / 30:.4f}', '-i', video, '-frames:v', '1', '-q:v', '3', p], check=True)
    ims.append((f, Image.open(p).resize((tw, th), Image.LANCZOS)))
for s in range(0, len(ims), 12):
    chunk = ims[s:s + 12]
    sheet = Image.new('RGB', (cols * tw, ((len(chunk) + cols - 1) // cols) * th), (255, 0, 255))
    d = ImageDraw.Draw(sheet)
    for i, (f, im) in enumerate(chunk):
        x, y = (i % cols) * tw, (i // cols) * th
        sheet.paste(im, (x, y)); d.rectangle((x, y, x + 60, y + 14), fill=(0, 0, 0)); d.text((x + 3, y + 1), str(f), fill=(255, 255, 0))
    sheet.save(f'{prefix}-{s // 12}.jpg', quality=82); print(f'{prefix}-{s // 12}.jpg')
