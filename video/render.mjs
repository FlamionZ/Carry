import {spawnSync} from "node:child_process";
import {mkdir, readFile, rename, writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const work = join(root, ".capture", "export");
const framesDir = join(work, "frames");
const assets = join(root, "public", "generated");
const target = join(root, "out", "carry-kiroween-demo.mp4");
const {scenes, fps, frames: totalFrames} = JSON.parse(await readFile(join(assets, "timeline.json"), "utf8"));
const layouts = JSON.parse(await readFile(join(root, "src", "screen-layout.json"), "utf8"));
await mkdir(framesDir, {recursive: true});

function run(program, args) {
  const child = spawnSync(program, args, {cwd: root, stdio: "inherit", windowsHide: true});
  if (child.error) throw child.error;
  if (child.status !== 0) throw new Error(program + " failed with exit code " + child.status);
}

function concatPath(path) {
  return "file '" + path.replaceAll("\\", "/").replaceAll("'", "'\\''") + "'";
}

const cuts = scenes.map((scene) => {
  const frames = new Set([scene.from]);
  for (const cue of scene.captions) {
    frames.add(scene.from + cue.from);
    const end = cue.from + cue.frames;
    if (end < scene.frames) frames.add(scene.from + end);
  }
  return [...frames].sort((a, b) => a - b);
});

const props = join(work, "design-only.json");
await writeFile(props, JSON.stringify({ designOnly: true }));
const cliRoot = join(root, "node_modules", "@remotion", "cli");
const cli = JSON.parse(await readFile(join(cliRoot, "package.json"), "utf8"));
run(process.execPath, [
  join(cliRoot, cli.bin.remotion), "render", "src/index.tsx", "CarryDemo", framesDir,
  "--sequence", "--frames=" + cuts.flat().join(","), "--props=" + props,
  "--image-format=png", "--image-sequence-pattern=frame-[frame].[ext]",
  "--concurrency=1", "--overwrite",
]);

const digits = String(Math.max(...cuts.flat())).length;
const platePath = (frame) => join(framesDir, "frame-" + String(frame).padStart(digits, "0") + ".png");

const firstRecording = scenes.find((scene) => scene.clips.length > 0);
const firstWindow = layouts[firstRecording.clips.length - 1][0];
function alphaAt(x, y) {
  const sample = spawnSync("ffmpeg", [
    "-v", "error", "-i", platePath(firstRecording.from),
    "-vf", "crop=1:1:" + x + ":" + y + ",format=rgba",
    "-frames:v", "1", "-f", "rawvideo", "pipe:1",
  ], {windowsHide: true});
  if (sample.status !== 0 || sample.stdout.length !== 4) {
    throw new Error("Could not inspect the Remotion PNG frame");
  }
  return sample.stdout[3];
}
if (alphaAt(firstWindow.x + 40, firstWindow.y + 40) !== 0 || alphaAt(1880, 1030) !== 255) {
  throw new Error("The Remotion PNG needs transparent windows and an opaque background");
}

const parts = [];
const narration = [];
for (const [index, scene] of scenes.entries()) {
  const keyframes = cuts[index];
  const design = join(work, scene.id + "-design.ffconcat");
  const lines = ["ffconcat version 1.0"];
  for (const [i, frame] of keyframes.entries()) {
    const next = keyframes[i + 1] ?? scene.from + scene.frames;
    lines.push(concatPath(platePath(frame)), "option framerate " + fps, "duration " + ((next - frame) / fps).toFixed(9));
  }
  lines.push(concatPath(platePath(keyframes.at(-1))), "option framerate " + fps);
  await writeFile(design, lines.join("\n") + "\n");

  const part = join(work, scene.id + ".mp4");
  const args = ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", design];
  if (scene.clips.length > 0) {
    for (const clip of scene.clips) args.push("-threads", "1", "-i", join(assets, clip.file));
    const filters = [
      "[0:v]fps=" + fps + ",format=rgba[design]",
      "color=c=0x0a0f0e:s=1920x1080:r=" + fps + "[base0]",
    ];
    for (const [i, rect] of layouts[scene.clips.length - 1].entries()) {
      const {x, y, width} = rect;
      filters.push(
        "[" + (i + 1) + ":v]setpts=PTS-STARTPTS,fps=" + fps + ",tpad=stop_mode=clone:stop_duration=1"
          + ",scale=" + width + ":" + (width * 2) + ":flags=lanczos[screen" + i + "]",
        "[base" + i + "][screen" + i + "]overlay=" + x + ":" + y + ":shortest=1[base" + (i + 1) + "]",
      );
    }
    filters.push("[base" + scene.clips.length + "][design]overlay=shortest=1:format=auto,format=yuv420p[video]");
    args.push("-filter_complex_threads", "2", "-filter_complex", filters.join(";"), "-map", "[video]");
  } else {
    args.push("-vf", "fps=" + fps + ",format=yuv420p", "-map", "0:v");
  }
  console.log("Assembling " + scene.id);
  run("ffmpeg", [...args, "-frames:v", String(scene.frames), "-an", "-c:v", "libx264", "-threads", "3",
    "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(fps), part]);
  parts.push(part);
  narration.push(...scene.audio.map((cue) => ({file:cue.file, frame:scene.from + cue.from})));
}

const concat = join(work, "video.ffconcat");
await writeFile(concat, "ffconcat version 1.0\n" + parts.map(concatPath).join("\n") + "\n");
const audio = narration.map(({frame}, i) => {
  const ms = Math.round(frame * 1000 / fps);
  return "[" + (i + 1) + ":a]adelay=" + ms + ":all=1[a" + i + "]";
});
audio.push(narration.map((_, i) => "[a" + i + "]").join("")
  + "amix=inputs=" + narration.length + ":normalize=0:dropout_transition=0,volume=0.94,apad[narration]");

const staged = join(work, "assembled.mp4");
run("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", concat,
  ...narration.flatMap(({file})=>["-i", join(assets, file)]),
  "-filter_complex", audio.join(";"), "-map", "0:v:0", "-map", "[narration]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "144k", "-ar", "48000",
  "-t", String(totalFrames / fps), "-movflags", "+faststart", staged,
]);
await rename(staged, target);
console.log("Exported " + target);
