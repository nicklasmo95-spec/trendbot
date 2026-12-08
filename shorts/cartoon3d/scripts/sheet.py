import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + "/f*.png")); ims = [Image.open(f).convert("RGB").resize((270, 480)) for f in fs]
cols = 5; rows = (len(ims) + cols - 1) // cols; s = Image.new("RGB", (270 * cols, 480 * rows))
for i, im in enumerate(ims): s.paste(im, ((i % cols) * 270, (i // cols) * 480))
s.save(sys.argv[2], quality=88)
