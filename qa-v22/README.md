# Campus watermark removal

The marked four-point watermark over the right-side palm is removed throughout all 240 video frames and in the reduced-motion/video poster. No cropping, cover badge or blur overlay is used. Video duration (10 seconds), 1920x1080 canvas, 24fps, camera motion and the campus/button geometry are preserved. The original v15 and v17 assets remain available.

Only 2,339 pixels per frame in an 84x82 bounding region (x1699, y859) are newly corrected. The translucent centre is recovered through inverse compositing calibrated against the blank opening frames. Its narrow bright rim is reconstructed using nearby texture with a consistent mapping over time; the outline stage and full-colour stage blend smoothly. The surrounding crop pixels are unchanged before encoding. The existing Mission-symbol correction is reproduced from the original source in the same encode, avoiding another full-frame lossy generation.

Reproduction on Windows: node qa-v22/clean-campus.mjs <installed-ffmpeg-path>. The lossless watermark-patch.mkv and sparse watermark-mask.json are the cached local correction data; the source remains public/media/cinematic/campus-blueprint-v15.mp4. The patch SHA-256 is 23cda74833286f059b9bd4c1cc12948470fdb2c293591ef3b4db37d86ecf6552.

Unmarked-image comparison against v17 over x0–1679 for all 240 frames gives average PSNR 58.923 dB, demonstrating no broad image degradation. See quality-comparison.txt. Headless Chrome verifies source dimensions/duration, six actual scroll/seek stages from blank to colour, desktop/mobile pad alignment (maximum desktop error 1.02 CSS pixels) and the cleaned reduced-motion poster. ESLint, TypeScript and production build pass. No desktop input or active browser session was used.
