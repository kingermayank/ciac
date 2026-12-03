# Thermal Signal teaser

A 63-second brand film for the Jon Lamb × AutoTech Insights identity, built with [Remotion](https://www.remotion.dev).
It sells one consistent personal brand rather than a set of design parts: Jon first, what he writes about (his own
published headlines), the two marks, AutoTech Insights on Substack before and after, the new covers, LinkedIn before and
after, every other place he shows up, his website and the guidelines, and a close on "One brand, everywhere."

The signal scan in the video is not footage. `src/brand/shader.ts` is the same WebGL shader the guidelines site runs,
drawn frame by frame, and `src/components/ScreenPhoto.tsx` is the site's 45° photo screen.

## Run it

```bash
npm install
node scripts/sync-assets.mjs     # copies logos, fonts, pieces and covers from ../autotech-insights-guidelines
npm run dev                      # Remotion Studio: the full film is "Teaser", each scene is under "Scenes"
npm run render                   # writes out/thermal-signal-teaser.mp4 (1920×1080, 30 fps)
```

Rendering takes about 15 minutes on a machine without a GPU, because the scan is drawn in software.

## Music

The edit is cut to "Zeno's Paradox" by Oh the City (Epidemic Sound, 118.2 BPM). The track is licensed, so it is not in
this repository. Download the MP3 from Epidemic Sound and build the edit the film expects:

```bash
mkdir -p public/audio
ffmpeg -i "ES_Zeno's Paradox - Oh the City.mp3" -filter_complex \
"[0]atrim=0:46.687,asetpts=PTS-STARTPTS,afade=t=out:st=46.681:d=0.006[a];\
[0]atrim=190.847:204.0,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.006[b];\
[0]atrim=206.4:209.9,asetpts=PTS-STARTPTS[c];\
[a][b]concat=n=2:v=0:a=1[ab];\
[ab][c]acrossfade=d=0.5:c1=tri:c2=tri,afade=t=out:st=62.3:d=0.5[o]" \
-map "[o]" -b:a 256k public/audio/teaser-music.mp3
```

That is the intro and first section, a jump on a bar line to the last section, and the track's own ending.
Scene cuts sit on its beats (`CUTS` in `src/brand/tokens.ts`). To use a different track, change `BEAT` and `CUTS` there.

## Updating

- **Website shots** are captured pages in `public/sites`. After a site change, serve both sites locally and run
  `node scripts/capture-sites.mjs http://localhost:8770/ http://localhost:8772/` (guidelines first, then Jon's site).
  Scroll stops are at the top of `src/scenes/Sites.tsx`.
- **Substack before and after** is two captures of the live publication, taken at the same layout by
  `node scripts/capture-substack.mjs`: the page as it is, then the same page with the new covers and marks swapped in.
  They live in `public/substack`.
- **LinkedIn before and after** is drawn in `src/scenes/LinkedIn.tsx`. LinkedIn does not serve profiles to scripts, so
  "today" is rebuilt from Jon's current photo, his current headline and three of his current article images
  (`public/today`), on a placeholder banner. Replace it with a screenshot of the real profile if one is to hand.
- **Collateral** is listed in `src/scenes/Work.tsx`, covers in `src/scenes/Covers.tsx`.
- **Copy** is Jon's own: article titles from AutoTech Insights and lines from his bio. Each scene file holds its own
  text. No hosting address appears anywhere in the film.
