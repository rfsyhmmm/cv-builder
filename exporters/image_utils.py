import base64
from io import BytesIO
from typing import Optional

from PIL import Image, ImageOps


def decode_profile_photo(data_url: str, target_ratio: float = 0.78, max_w: int = 420) -> Optional[BytesIO]:
    """Decode a base64 image data URL, center-crop to clean 3:4 portrait, and return PNG BytesIO."""
    if not data_url or not isinstance(data_url, str):
        return None
    raw_b64 = data_url.strip()
    if "," in raw_b64 and raw_b64.startswith("data:image"):
        raw_b64 = raw_b64.split(",", 1)[1]
    try:
        img_bytes = base64.b64decode(raw_b64)
        img = Image.open(BytesIO(img_bytes))
        img = ImageOps.exif_transpose(img)
    except Exception:
        return None

    # Flatten transparency onto white background
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        rgba = img.convert("RGBA")
        bg.paste(rgba, mask=rgba.split()[3])
        img = bg
    else:
        img = img.convert("RGB")

    # Center-crop to target portrait ratio (width / height)
    w, h = img.size
    if w <= 0 or h <= 0:
        return None
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        img = img.crop((left, 0, left + new_w, h))
    elif cur_ratio < target_ratio:
        new_h = int(w / target_ratio)
        top = max(0, int((h - new_h) * 0.25))  # slightly favor head/top framing
        img = img.crop((0, top, w, min(h, top + new_h)))

    if img.width > max_w:
        new_h = int(img.height * (max_w / img.width))
        img = img.resize((max_w, new_h), Image.Resampling.LANCZOS)

    out = BytesIO()
    img.save(out, format="PNG", optimize=True)
    out.seek(0)
    return out
