import {spawnSync} from "node:child_process";
import {copyFile, mkdir, readFile, writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const app = fileURLToPath(new URL("../", import.meta.url));
const capture = join(root, ".capture");
const generated = join(root, "public", "generated");
const out = join(root, "out");
const fps = 30;

function run(program, args) {
  const result = spawnSync(program, args, {encoding: "utf8", windowsHide: true});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(program + " failed\n" + result.stderr);
  return result.stdout.trim();
}

function duration(file) {
  const value = Number(run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file,
  ]));
  if (!Number.isFinite(value) || value <= 0) throw new Error("Invalid media duration for " + file);
  return value;
}

function captionPhrases(text) {
  const phrases = [];
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const current = phrases.at(-1);
    if (current && current.length + sentence.length + 1 <= 105) {
      phrases[phrases.length - 1] = current + " " + sentence;
    } else {
      phrases.push(sentence);
    }
  }
  return phrases;
}

function srtTime(frame) {
  const ms = Math.round(frame * 1000 / fps);
  const two = (n) => String(n).padStart(2, "0");
  return two(Math.floor(ms / 3600000)) + ":" + two(Math.floor(ms / 60000) % 60)
    + ":" + two(Math.floor(ms / 1000) % 60) + "," + String(ms % 1000).padStart(3, "0");
}

const scenes = JSON.parse(await readFile(join(root, "src", "story.json"), "utf8"));
const recording = JSON.parse(await readFile(join(capture, "recording.json"), "utf8"));
await Promise.all([mkdir(generated, {recursive:true}), mkdir(out, {recursive:true})]);

const fonts = [
  ["manrope", "manrope-latin-700-normal.woff2", "display.woff2"],
  ["inter", "inter-latin-400-normal.woff2", "body.woff2"],
  ["ibm-plex-mono", "ibm-plex-mono-latin-500-normal.woff2", "mono.woff2"],
];
await Promise.all([
  copyFile(join(app, "public", "icons", "carry-mark.svg"), join(generated, "carry.svg")),
  ...fonts.map(([font, source, file]) => copyFile(
    join(app, "node_modules", "@fontsource", font, "files", source),
    join(generated, file),
  )),
]);

const tracks = new Map(recording.tracks.map((track) => {
  const path = join(capture, track.id + ".webm");
  const length = duration(path);
  const start = Math.max(track.started, track.ended - length * 1000);
  return [track.id, {path, length, start}];
}));

const timeline = [];
const srt = [];
let offset = 0;
for (const scene of scenes) {
  const frames = scene.seconds * fps;
  const clips = [];
  let clipSpeed = 1;
  if (scene.actors) {
    const segment = recording.segments[scene.id];
    if (!segment) throw new Error("Missing recording for " + scene.id);
    // The capture lingers on each result. End inside that hold before the next navigation.
    const sourceLength = (segment.end - segment.start) / 1000 - 0.95;
    clipSpeed = Math.max(1, sourceLength / (scene.seconds - 1.1));
    for (const actor of scene.actors) {
      const track = tracks.get(actor);
      if (!track) throw new Error("Missing actor recording " + actor);
      const seek = Math.max(0, (segment.start - track.start) / 1000);
      const sourceSeconds = Math.min(sourceLength, track.length - seek);
      const name = scene.id + "-" + actor + ".mp4";
      const filter = "setpts=PTS/" + clipSpeed.toFixed(6)
        + ",fps=" + fps + ",tpad=stop_mode=clone:stop_duration=" + scene.seconds;
      run("ffmpeg", [
        "-hide_banner", "-loglevel", "error", "-y",
        "-ss", seek.toFixed(4), "-t", sourceSeconds.toFixed(4), "-i", track.path,
        "-vf", filter, "-t", String(scene.seconds), "-an", "-c:v", "libx264",
        "-threads", "2", "-preset", "veryfast", "-crf", "16", "-g", String(fps),
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(generated, name),
      ]);
      clips.push({actor, file:name});
    }
  }

  let from = scene.id === "opening" ? 29 : 24;
  const audio = [];
  const captions = [];
  for (const [index, text] of scene.voices.entries()) {
    const name = "voice-" + scene.id + "-" + index + ".wav";
    const length = Math.ceil(duration(join(generated, name)) * fps);
    audio.push({file:name, from, frames:length});
    const phrases = captionPhrases(text);
    const size = phrases.reduce((sum, phrase) => sum + phrase.length, 0);
    let consumed = 0;
    for (const phrase of phrases) {
      const startFrame = from + Math.round(length * consumed / size);
      consumed += phrase.length;
      const endFrame = from + Math.round(length * consumed / size);
      captions.push({text:phrase, from:startFrame, frames:endFrame - startFrame});
      srt.push(String(srt.length + 1) + "\n" + srtTime(offset + startFrame) + " --> "
        + srtTime(offset + endFrame) + "\n" + phrase + "\n");
    }
    from += length + 10;
  }
  if (from - 10 > frames - 10) throw new Error("Narration exceeds the " + scene.id + " scene");
  timeline.push({
    id: scene.id, kicker: scene.kicker, title: scene.title, detail: scene.detail,
    frames, from: offset, clips, clipSpeed, audio, captions,
  });
  offset += frames;
  console.log(scene.id + " · " + scene.seconds + " s · narration " + ((from - 10) / fps).toFixed(1) + " s");
}

run("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y", "-sseof", "-0.5", "-i", join(generated, "ledger-A.mp4"),
  "-frames:v", "1", "-update", "1", join(generated, "ledger-proof.png"),
]);
await Promise.all([
  writeFile(join(generated, "timeline.json"), JSON.stringify({fps, frames:offset, scenes:timeline}, null, 2) + "\n"),
  writeFile(join(out, "carry-kiroween-demo.en.srt"), srt.join("\n")),
]);
