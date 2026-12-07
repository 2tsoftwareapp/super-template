import { Composition, registerRoot } from "remotion";

import { ProductDemo } from "./product-demo";

function DemoRoot() {
  return (
    <Composition
      id="ProductDemo"
      component={ProductDemo}
      durationInFrames={1530}
      fps={60}
      width={1920}
      height={1080}
    />
  );
}

registerRoot(DemoRoot);
