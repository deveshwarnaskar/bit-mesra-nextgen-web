# Remaining watermark outline correction

Replaces the complete small star footprint rather than trying to reverse its translucency. The 90 × 88 bounding box contains a sparse 2,968-pixel mask. Clean neighboring palm texture is copied with fixed source maps, with a harmonic fill during the blank-canvas stage and smooth stage crossfades. No blur filter is used. All other source RGB pixels pass unchanged into the pre-existing Mission icon correction and the final encode.

Source: `public/media/cinematic/campus-blueprint-v15.mp4`. Output: `campus-blueprint-v23.mp4` and its final-frame poster. Original structure, 240 frames, 24 fps, 1920 × 1080, and 10-second duration are preserved.

To reproduce the committed correction patch, run `python qa-v23/prepare_correction.py` from the repository root with ffmpeg, NumPy, SciPy, and Pillow available. Encode its `correction.rgb` using `ffmpeg -f rawvideo -pix_fmt rgb24 -s 90x88 -r 24 -i qa-v23/correction.rgb -c:v ffv1 -pix_fmt bgr0 qa-v23/watermark-patch.mkv`. The lossless patch and sparse mask are committed, so Python is not required to regenerate the site media: run `node qa-v23/clean-campus.mjs <ffmpeg-path>`.

Verification: isolated headless Chrome checked seven scroll stages, desktop and mobile pad alignment, and the reduced-motion poster. All browser assertions, lint, TypeScript, and production build passed. Screenshots and JSON reports are included. Comparing the unchanged left 1680 pixels of v22/v23 yielded 59.40 dB average PSNR after encoding. Final-frame corner inspection confirms the faint star outline from v22 is absent.
