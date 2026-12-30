"""Create chronological review sheets from the lossless renderer captures."""

from pathlib import Path

from PIL import Image, ImageDraw

previews = Path('previews/v7.1')
frames = sorted((previews / 'frames').glob('*.png'), key=lambda file: float(file.stem.rsplit('-', 1)[1]))
if not frames:
    raise SystemExit('No frames. Run npm run test:release first.')

tile_width, tile_height = 360, 230
columns, rows = 4, 4
for start in range(0, len(frames), columns * rows):
    batch = frames[start:start + columns * rows]
    sheet = Image.new('RGB', (columns * tile_width, ((len(batch) + columns - 1) // columns) * tile_height), '#111b25')
    labels = ImageDraw.Draw(sheet)
    for index, frame in enumerate(batch):
        x, y = (index % columns) * tile_width, (index // columns) * tile_height
        with Image.open(frame) as image:
            image.thumbnail((tile_width - 12, 204), Image.Resampling.LANCZOS)
            sheet.paste(image, (x + 6, y + 5))
        labels.text((x + 6, y + 208), frame.stem + ' s', fill='#f2f6fb')
    sheet.save(previews / f'review-{start // (columns * rows) + 1:02}.jpg', quality=91)
