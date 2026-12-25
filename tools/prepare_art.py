"""Generate the small paper-grain tile used by the page (deterministic).

Requires numpy + Pillow (both are available in the bundled runtime).
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"
SIZE = 236


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(1225)

    fine = rng.normal(0.0, 1.0, (SIZE, SIZE)).astype(np.float32)
    # A softly blurred field makes the grain feel more like fibres than TV static.
    coarse_img = Image.fromarray(
        np.clip(128 + rng.normal(0.0, 30.0, (SIZE, SIZE)), 0, 255).astype(np.uint8)
    ).filter(ImageFilter.GaussianBlur(2.2))
    coarse = (np.asarray(coarse_img, dtype=np.float32) - 128) / 30.0

    alpha = 10.0 + fine * 7.0 + coarse * 4.5
    # A few tiny paper flecks.
    flecks = rng.random((SIZE, SIZE)) < 0.007
    alpha = np.where(flecks, alpha + rng.uniform(9.0, 21.0, (SIZE, SIZE)), alpha)
    alpha = np.clip(alpha, 0, 34).astype(np.uint8)

    rgba = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    rgba[..., 0] = 112
    rgba[..., 1] = 82
    rgba[..., 2] = 55
    rgba[..., 3] = alpha

    Image.fromarray(rgba, "RGBA").save(OUT / "paper-grain.png", optimize=True)
    print(f"wrote {OUT / 'paper-grain.png'}")


if __name__ == "__main__":
    main()
