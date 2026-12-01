import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  Html5Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timeline from "../public/generated/timeline.json";
import screenLayout from "./screen-layout.json";
import "./style.css";

type Scene = (typeof timeline.scenes)[number];

const names: Record<string, string> = { A: "Alex", B: "Sam", C: "Chris" };

function asset(file: string) {
  return staticFile("generated/" + file);
}

const fontFiles = [
  { family: "Carry Display", file: "display.woff2", weight: "700" },
  { family: "Carry Body", file: "body.woff2", weight: "400" },
  { family: "Carry Mono", file: "mono.woff2", weight: "500" },
];

function Brand({ recording }: { recording: boolean }) {
  return (
    <header className="brand">
      <div className="wordmark">
        <Img src={asset("carry.svg")} className="mark" />
        <span>CARRY</span>
      </div>
      {recording && <div className="recording">Edited browser recording · Virtual camera</div>}
    </header>
  );
}

function Copy({ scene, designOnly }: { scene: Scene; designOnly: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = designOnly ? 1 : interpolate(frame, [0, Math.round(fps * 0.46)], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <section className="copy" style={{ opacity: reveal, transform: "translateY(" + (1 - reveal) * 14 + "px)" }}>
      <div className="kicker">{scene.kicker}</div>
      <h1>{scene.title}</h1>
      <p>{scene.detail}</p>
      {scene.id === "ledger" && (
        <div className="routes">
          <div><span>OUT</span>Alex → Sam → Chris</div>
          <div><span>BACK</span>Chris → Sam → Alex</div>
        </div>
      )}
      {scene.clipSpeed > 1.05 && <div className="rate">{scene.clipSpeed.toFixed(1)}× playback</div>}
    </section>
  );
}

function BrowserClips({ scene, designOnly }: { scene: Scene; designOnly: boolean }) {
  const slots = screenLayout[scene.clips.length - 1];
  return (
    <div className="clips">
      {scene.clips.map(({ actor, file }, index) => {
        const { x, y, width } = slots[index];
        return (
          <figure className="device" key={actor} style={{ left: x, top: y - 43, width }}>
            <figcaption><span>{actor}</span>{names[actor]}</figcaption>
            <div className="screen">
              {!designOnly && <OffthreadVideo className="video" src={asset(file)} muted />}
            </div>
          </figure>
        );
      })}
    </div>
  );
}

function KiroEvidence() {
  return (
    <section className="evidence">
      <article>
        <div className="kicker">Kiro spec</div>
        <p>Reject altered packet data before displaying a message.</p>
        <code>.kiro/specs/community-coordination/requirements.md</code>
      </article>
      <article>
        <div className="kicker">Property test and regression</div>
        <p>A malformed encoding returned a generic exception. The app now reports a protocol error.</p>
        <code>src/application/protocol.test.ts</code>
      </article>
      <article>
        <div className="kicker">Kiro save hook</div>
        <p><code>npm run check</code> runs the regression and the frozen packet examples.</p>
        <code>.kiro/hooks/protocol-check-on-save.json</code>
      </article>
    </section>
  );
}

function Closing({ scene }: { scene: Scene }) {
  return (
    <section className="closing">
      <Img src={asset("carry.svg")} />
      <div className="kicker">{scene.kicker}</div>
      <h1>{scene.title}</h1>
      <p>{scene.detail}</p>
    </section>
  );
}

function Caption({ text }: { text: string }) {
  return <div className="caption"><span>{text}</span></div>;
}

function screenMask(count: number) {
  const holes = screenLayout[count - 1].map(({x, y, width}) =>
    '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (width - 2) + '" height="'
      + (width * 2 - 2) + '" rx="18" fill="black"/>',
  ).join("");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">'
    + '<mask id="windows" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">'
    + '<rect width="1920" height="1080" fill="white"/>' + holes + '</mask>'
    + '<rect width="1920" height="1080" fill="white" mask="url(#windows)"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

function Shot({ scene, designOnly }: { scene: Scene; designOnly: boolean }) {
  const hasRecording = scene.clips.length > 0;
  const matte = designOnly && hasRecording ? screenMask(scene.clips.length) : undefined;
  return (
    <AbsoluteFill className="shot" style={matte ? {background: "transparent"} : undefined}>
      {scene.id === "close" ? <Closing scene={scene} /> : (
        <AbsoluteFill style={matte ? {background: "var(--canvas)", maskImage: matte, maskSize: "100% 100%"} : undefined}>
          <Brand recording={hasRecording} />
          <div className="layout" data-clips={scene.clips.length} data-scene={scene.id}>
            <Copy scene={scene} designOnly={designOnly} />
            {scene.id === "opening" && (
              <figure className="opening-proof">
                <Img src={asset("ledger-proof.png")} />
              </figure>
            )}
            {scene.id === "kiro" && <KiroEvidence />}
          </div>
          {hasRecording && <BrowserClips scene={scene} designOnly={designOnly} />}
        </AbsoluteFill>
      )}
      {!designOnly && scene.audio.map((cue) => (
        <Sequence name="Narration" layout="none" key={cue.file} from={cue.from} durationInFrames={cue.frames}>
          <Html5Audio src={asset(cue.file)} volume={0.94} />
        </Sequence>
      ))}
      {scene.captions.map((cue) => (
        <Sequence name="Subtitle" key={cue.from} from={cue.from} durationInFrames={cue.frames}>
          <Caption text={cue.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export function CarryDemo({ designOnly }: { designOnly: boolean }) {
  const [fontHandle] = useState(() => delayRender("Load Carry typefaces"));
  useEffect(() => {
    void Promise.all(fontFiles.map(async ({ family, file, weight }) => {
      const font = new FontFace(family, "url(" + asset(file) + ")", { weight });
      document.fonts.add(await font.load());
    })).then(() => continueRender(fontHandle), cancelRender);
  }, [fontHandle]);

  return (
    <AbsoluteFill className="composition" style={designOnly ? {background: "transparent"} : undefined}>
      {timeline.scenes.map((scene) => (
        <Sequence key={scene.id} name={scene.title} from={scene.from} durationInFrames={scene.frames}>
          <Shot scene={scene} designOnly={designOnly} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
