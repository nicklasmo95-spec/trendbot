import React from "react";
import { Composition, registerRoot } from "remotion";
import { SemmelweisShort, DUR } from "../../videos/semmelweis/Short";
const FPS = 15;
const Root: React.FC = () => <Composition id="Semmelweis" component={SemmelweisShort} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />;
registerRoot(Root);
