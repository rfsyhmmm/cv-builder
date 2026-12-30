# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

import base64
from io import BytesIO
from typing import Optional

from PIL import Image, ImageOps

MAX_B64_LEN = 6000000
MAX_IMAGE_BYTES = 4500000
MAX_DIM = 4096
MAX_PIXELS = 16000000
ALLOWED_FORMATS = frozenset({"JPEG", "PNG", "WEBP"})

Image.MAX_IMAGE_PIXELS = MAX_PIXELS


def decode_profile_photo(data_url: str, target_ratio: float = 0.78, max_w: int = 420) -> Optional[BytesIO]:
    """Safely decode a base64 image, center-crop to 3:4 portrait, strip EXIF/metadata, and return JPEG BytesIO."""
    if not data_url or not isinstance(data_url, str):
        return None
    raw = data_url.strip()
    if len(raw) > MAX_B64_LEN:
        return None
    if raw.startswith("data:"):
        if not raw.lower().startswith(("data:image/jpeg;base64,", "data:image/jpg;base64,", "data:image/png;base64,", "data:image/webp;base64,")):
            return None
        raw = raw.split(",", 1)[1]

    try:
        img_bytes = base64.b64decode(raw, validate=False)
        if not img_bytes or len(img_bytes) > MAX_IMAGE_BYTES:
            return None

        with Image.open(BytesIO(img_bytes)) as opened:
            if opened.format not in ALLOWED_FORMATS:
                return None
            w0, h0 = opened.size
            if w0 <= 0 or h0 <= 0 or w0 > MAX_DIM or h0 > MAX_DIM or (w0 * h0) > MAX_PIXELS:
                return None

            img = ImageOps.exif_transpose(opened)
            # Downscale early to keep RAM footprint tiny on 4GB RAM systems before RGBA flattening
            if img.width > max_w * 2 or img.height > max_w * 3:
                img.thumbnail((max_w * 2, max_w * 3), Image.Resampling.LANCZOS)

            if img.mode in ("RGBA", "LA", "P"):
                rgba = img.convert("RGBA")
                bg = Image.new("RGB", rgba.size, (255, 255, 255))
                bg.paste(rgba, mask=rgba.split()[3])
                img = bg
            else:
                img = img.convert("RGB")

        w, h = img.size
        if w <= 0 or h <= 0:
            return None
        cur_ratio = w / h
        if cur_ratio > target_ratio:
            new_w = max(1, int(h * target_ratio))
            left = (w - new_w) // 2
            img = img.crop((left, 0, left + new_w, h))
        elif cur_ratio < target_ratio:
            new_h = max(1, int(w / target_ratio))
            top = max(0, int((h - new_h) * 0.25))  # slightly favor head/top framing
            img = img.crop((0, top, w, min(h, top + new_h)))

        if img.width > max_w:
            new_h = max(1, int(img.height * (max_w / img.width)))
            img = img.resize((max_w, new_h), Image.Resampling.LANCZOS)

        # Strip EXIF/GPS/camera metadata explicitly before export
        img.info.clear()
        out = BytesIO()
        img.save(out, format="JPEG", quality=90, optimize=True)
        out.seek(0)
        return out
    except Exception:
        return None
