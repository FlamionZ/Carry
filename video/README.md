# CARRY demo video

The Remotion composition combines three recordings of the production PWA with English narration and captions. The camera fixture presents the app's own QR images to CARRY's scanner. Each profile goes offline before any community is created.

The published render uses Google narration and runs for 2:19. [Full MP4](../docs/submission/demo/carry-kiroween-demo-google-tts.mp4) · [English subtitles](../docs/submission/demo/carry-kiroween-demo-google-tts.en.srt)

## Make the video

Install the app dependencies and build production from the repository root. Install Chromium and its FFmpeg helper using the root Playwright dependency. The video project also needs FFmpeg and FFprobe on PATH. The narration script uses the Windows Microsoft Zira voice.

```powershell
npm ci
npm run build
npx playwright install chromium
cd video
npm ci
npm run capture
powershell -NoProfile -File capture/voice.ps1
npm run assets
npm run typecheck
npm run render
```

Remotion renders the layouts and timed captions. FFmpeg places the app clips under those layouts and encodes the narration and final video.

The render and English SRT go to `out/`. Edit the story in `src/story.json`, regenerate the narration and run the asset and render steps again. The capture script uses fictional demo data in isolated browser profiles.

The footage is a browser rehearsal with a virtual camera. For a Devpost video with physical hardware footage, the same story is available in [the phone recording script](../docs/submission/video-script.md).
