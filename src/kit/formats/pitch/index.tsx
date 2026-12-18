// The pitch format: a one-page product pitch, built like a landing page. A page default-exports <Pitch>
// with sections: PitchHow, PitchFeatures, PitchVisual, PitchProof, PitchSection, and PitchAsk to close.
export { Pitch, type PitchProps } from "./pitch";
export { PitchPhone, PitchBrowser, type PitchPhoneProps, type PitchBrowserProps } from "./frames";
export {
  PitchSection, PitchVisual, PitchFeatures, PitchFeature, PitchHow, PitchStep, PitchProof, PitchAsk,
  type PitchSectionProps, type PitchFeatureProps, type PitchStepProps, type PitchProofProps, type PitchFigure, type PitchQuote, type PitchAskProps, type PitchAskStep,
} from "./sections";
