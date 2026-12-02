import type { ComponentType } from "react";
import BlueGreen from "@/components/quiz/diagrams/BlueGreen";
import CacheLayers from "@/components/quiz/diagrams/CacheLayers";
import CdnOrigin from "@/components/quiz/diagrams/CdnOrigin";
import CiCdPipeline from "@/components/quiz/diagrams/CiCdPipeline";
import LoadBalancer from "@/components/quiz/diagrams/LoadBalancer";
import NextjsLayers from "@/components/quiz/diagrams/NextjsLayers";
import RequestPath from "@/components/quiz/diagrams/RequestPath";
import ReverseProxy from "@/components/quiz/diagrams/ReverseProxy";
import EventLoop from "@/components/quiz/diagrams/EventLoop";
import ReactRenderCycle from "@/components/quiz/diagrams/ReactRenderCycle";
import NodeEventLoop from "@/components/quiz/diagrams/NodeEventLoop";
import References from "@/components/quiz/diagrams/References";
import BoxModel from "@/components/quiz/diagrams/BoxModel";
import Cascade from "@/components/quiz/diagrams/Cascade";
import ServerClientBoundary from "@/components/quiz/diagrams/ServerClientBoundary";
import SwrTimeline from "@/components/quiz/diagrams/SwrTimeline";
import PprShell from "@/components/quiz/diagrams/PprShell";
import ToolTrustBoundary from "@/components/quiz/diagrams/ToolTrustBoundary";
import RagPipeline from "@/components/quiz/diagrams/RagPipeline";
import ContextWindow from "@/components/quiz/diagrams/ContextWindow";
import AgentLoop from "@/components/quiz/diagrams/AgentLoop";
import NPlusOne from "@/components/quiz/diagrams/NPlusOne";
import QueueRetry from "@/components/quiz/diagrams/QueueRetry";
import WaterfallParallel from "@/components/quiz/diagrams/WaterfallParallel";
import ExpandContract from "@/components/quiz/diagrams/ExpandContract";
import IndexVsSeqScan from "@/components/quiz/diagrams/IndexVsSeqScan";
import { quizDiagramKeys, type QuizDiagramKey } from "./diagram-keys";

export { quizDiagramKeys };
export type { QuizDiagramKey };

export type QuizDiagramProps = {
  className?: string;
  /** Replace the highlighted focal label with "?" (anti-spoiler for identify questions). */
  blankFocus?: boolean;
  /** Replace every box label with 1..n (anti-spoiler for order questions). */
  blankLabels?: boolean;
};

export const quizDiagrams: Record<
  QuizDiagramKey,
  ComponentType<QuizDiagramProps>
> = {
  "request-path": RequestPath,
  "load-balancer": LoadBalancer,
  "cdn-origin": CdnOrigin,
  "reverse-proxy": ReverseProxy,
  "nextjs-layers": NextjsLayers,
  "ci-cd-pipeline": CiCdPipeline,
  "blue-green": BlueGreen,
  "cache-layers": CacheLayers,
  "event-loop": EventLoop,
  "react-render-cycle": ReactRenderCycle,
  "node-event-loop": NodeEventLoop,
  "references": References,
  "box-model": BoxModel,
  "cascade": Cascade,
  "server-client-boundary": ServerClientBoundary,
  "swr-timeline": SwrTimeline,
  "ppr-shell": PprShell,
  "tool-trust-boundary": ToolTrustBoundary,
  "rag-pipeline": RagPipeline,
  "context-window": ContextWindow,
  "agent-loop": AgentLoop,
  "n-plus-one": NPlusOne,
  "queue-retry": QueueRetry,
  "waterfall-parallel": WaterfallParallel,
  "expand-contract": ExpandContract,
  "index-vs-seqscan": IndexVsSeqScan,
};

export function getQuizDiagram(key: string) {
  if ((quizDiagramKeys as readonly string[]).includes(key)) {
    return quizDiagrams[key as QuizDiagramKey];
  }
  return undefined;
}
