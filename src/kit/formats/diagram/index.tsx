// The diagram format: how a system fits together, as boxes and arrows you can explore.
// Exported through src/kit/index.ts. Reference: docs/diagram.md.
export { Diagram, type DiagramProps } from "./diagram";
export {
  DiagramNode, DiagramEdge, DiagramGroup, DiagramFlow, DiagramStep,
  type DiagramNodeProps, type DiagramEdgeProps, type DiagramGroupProps, type DiagramFlowProps, type DiagramStepProps,
  type DiagramKind, type DiagramTone,
} from "./model";
