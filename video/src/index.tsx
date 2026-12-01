import { Composition, registerRoot } from "remotion";
import { CarryDemo } from "./CarryDemo";
import timeline from "../public/generated/timeline.json";

function Root() {
  return (
    <Composition
      id="CarryDemo"
      component={CarryDemo}
      defaultProps={{ designOnly: false }}
      durationInFrames={timeline.frames}
      fps={timeline.fps}
      width={1920}
      height={1080}
    />
  );
}

registerRoot(Root);
