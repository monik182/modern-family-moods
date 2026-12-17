import { Composition } from "remotion";
import { Demo, FPS, DURATION } from "./Demo";

export const Root = () => (
  <Composition id="Demo" component={Demo} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(DURATION * FPS)} />
);
