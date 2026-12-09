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
import ButtonHierarchy from "@/components/quiz/diagrams/ButtonHierarchy";
import UiStates from "@/components/quiz/diagrams/UiStates";
import SpacingScale from "@/components/quiz/diagrams/SpacingScale";
import PlaceholderLabel from "@/components/quiz/diagrams/PlaceholderLabel";
import TokenLayers from "@/components/quiz/diagrams/TokenLayers";
import OptimisticUi from "@/components/quiz/diagrams/OptimisticUi";
import ValidationTiming from "@/components/quiz/diagrams/ValidationTiming";
import BoxSizing from "@/components/quiz/diagrams/BoxSizing";
import Positioning from "@/components/quiz/diagrams/Positioning";
import ContainerQuery from "@/components/quiz/diagrams/ContainerQuery";
import GridTracks from "@/components/quiz/diagrams/GridTracks";
import GalleryWrap from "@/components/quiz/diagrams/GalleryWrap";
import FlexAxes from "@/components/quiz/diagrams/FlexAxes";
import Breakpoints from "@/components/quiz/diagrams/Breakpoints";
import FlexMath from "@/components/quiz/diagrams/FlexMath";
import FlexOverflow from "@/components/quiz/diagrams/FlexOverflow";
import TouchTarget from "@/components/quiz/diagrams/TouchTarget";
import Landmarks from "@/components/quiz/diagrams/Landmarks";
import HeadingOutline from "@/components/quiz/diagrams/HeadingOutline";
import AccessibleName from "@/components/quiz/diagrams/AccessibleName";
import LabelFor from "@/components/quiz/diagrams/LabelFor";
import LayoutShift from "@/components/quiz/diagrams/LayoutShift";
import StaleClosure from "@/components/quiz/diagrams/StaleClosure";
import KeyReconcile from "@/components/quiz/diagrams/KeyReconcile";
import ReRenderTree from "@/components/quiz/diagrams/ReRenderTree";
import MemoProps from "@/components/quiz/diagrams/MemoProps";
import LiftState from "@/components/quiz/diagrams/LiftState";
import HookState from "@/components/quiz/diagrams/HookState";
import TypeLattice from "@/components/quiz/diagrams/TypeLattice";
import NarrowingFlow from "@/components/quiz/diagrams/NarrowingFlow";
import TypeErasure from "@/components/quiz/diagrams/TypeErasure";
import UtilityTypes from "@/components/quiz/diagrams/UtilityTypes";
import ClosureLoop from "@/components/quiz/diagrams/ClosureLoop";
import ThisBinding from "@/components/quiz/diagrams/ThisBinding";
import AsyncForEach from "@/components/quiz/diagrams/AsyncForEach";
import TryCatchAwait from "@/components/quiz/diagrams/TryCatchAwait";
import SliceIndexes from "@/components/quiz/diagrams/SliceIndexes";
import EqualVsIdentity from "@/components/quiz/diagrams/EqualVsIdentity";
import LeftJoinRows from "@/components/quiz/diagrams/LeftJoinRows";
import JoinFanOut from "@/components/quiz/diagrams/JoinFanOut";
import SqlOrder from "@/components/quiz/diagrams/SqlOrder";
import OffsetVsKeyset from "@/components/quiz/diagrams/OffsetVsKeyset";
import SkipLocked from "@/components/quiz/diagrams/SkipLocked";
import TxnAbort from "@/components/quiz/diagrams/TxnAbort";
import RelationOnDelete from "@/components/quiz/diagrams/RelationOnDelete";
import CompositeUnique from "@/components/quiz/diagrams/CompositeUnique";
import RlsGate from "@/components/quiz/diagrams/RlsGate";
import UsingWithCheck from "@/components/quiz/diagrams/UsingWithCheck";
import SupabaseKeys from "@/components/quiz/diagrams/SupabaseKeys";
import PoolerModes from "@/components/quiz/diagrams/PoolerModes";
import ProfilesTrigger from "@/components/quiz/diagrams/ProfilesTrigger";
import TeamPolicy from "@/components/quiz/diagrams/TeamPolicy";
import { PasswordHashing, TlsHandshake, ClickjackingFlow, PhishingFlow, LockfileInstall, OnConflict, SubqueryFlow, CronFlow, DebugLoop, TyposquatFlow, UtcTimes, FocusVisible, JsErrors, NanFlow, PrismaQueries, RegexFlow, RefactorSafety, IdorFlow, TenantIsolation, LeaseFencing, FloatVsDecimal, EvalLoop, SupabaseClientRows, SqlInjection, XssFlow, CsrfFlow, CorsFlow, OauthFlow, SessionCookie, WebhookFlow, OrmLayers, CacheAside, Failover, MigrateFlow, JwtAnatomy, PromiseStates, ServerlessScaling, CspAllowlist, HttpExchange, LatencyThroughput, DeliveryGuarantees, VmVsContainer } from "@/components/quiz/diagrams/GlossaryFlows";
import PoolPileup from "@/components/quiz/diagrams/PoolPileup";
import RenderTimeline from "@/components/quiz/diagrams/RenderTimeline";
import HydrationTimeline from "@/components/quiz/diagrams/HydrationTimeline";
import StickySessions from "@/components/quiz/diagrams/StickySessions";
import Probes from "@/components/quiz/diagrams/Probes";
import MiddlewarePipeline from "@/components/quiz/diagrams/MiddlewarePipeline";
import TaskGraph from "@/components/quiz/diagrams/TaskGraph";
import PublicEnv from "@/components/quiz/diagrams/PublicEnv";
import CircuitBreaker from "@/components/quiz/diagrams/CircuitBreaker";
import RetryJitter from "@/components/quiz/diagrams/RetryJitter";
import Outbox from "@/components/quiz/diagrams/Outbox";
import ReplicationLag from "@/components/quiz/diagrams/ReplicationLag";
import HotPartition from "@/components/quiz/diagrams/HotPartition";
import TokenBucket from "@/components/quiz/diagrams/TokenBucket";
import SystemPicture from "@/components/quiz/diagrams/SystemPicture";
import ThreeGoals from "@/components/quiz/diagrams/ThreeGoals";
import GradualRollout from "@/components/quiz/diagrams/GradualRollout";
import ScalingLevels from "@/components/quiz/diagrams/ScalingLevels";
import DocVsRelational from "@/components/quiz/diagrams/DocVsRelational";
import LostUpdate from "@/components/quiz/diagrams/LostUpdate";
import AcidFour from "@/components/quiz/diagrams/AcidFour";
import LsmVsBtree from "@/components/quiz/diagrams/LsmVsBtree";
import WriteAheadLog from "@/components/quiz/diagrams/WriteAheadLog";
import InvertedIndex from "@/components/quiz/diagrams/InvertedIndex";
import RowVsColumn from "@/components/quiz/diagrams/RowVsColumn";
import EncodingSizes from "@/components/quiz/diagrams/EncodingSizes";
import SchemaCompat from "@/components/quiz/diagrams/SchemaCompat";
import ServiceComms from "@/components/quiz/diagrams/ServiceComms";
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
  "button-hierarchy": ButtonHierarchy,
  "ui-states": UiStates,
  "spacing-scale": SpacingScale,
  "placeholder-label": PlaceholderLabel,
  "token-layers": TokenLayers,
  "optimistic-ui": OptimisticUi,
  "validation-timing": ValidationTiming,
  "box-sizing": BoxSizing,
  "positioning": Positioning,
  "container-query": ContainerQuery,
  "grid-tracks": GridTracks,
  "gallery-wrap": GalleryWrap,
  "flex-axes": FlexAxes,
  "breakpoints": Breakpoints,
  "flex-math": FlexMath,
  "flex-overflow": FlexOverflow,
  "touch-target": TouchTarget,
  "landmarks": Landmarks,
  "heading-outline": HeadingOutline,
  "accessible-name": AccessibleName,
  "label-for": LabelFor,
  "layout-shift": LayoutShift,
  "stale-closure": StaleClosure,
  "key-reconcile": KeyReconcile,
  "rerender-tree": ReRenderTree,
  "memo-props": MemoProps,
  "lift-state": LiftState,
  "hook-state": HookState,
  "type-lattice": TypeLattice,
  "narrowing-flow": NarrowingFlow,
  "type-erasure": TypeErasure,
  "utility-types": UtilityTypes,
  "closure-loop": ClosureLoop,
  "this-binding": ThisBinding,
  "async-foreach": AsyncForEach,
  "try-catch-await": TryCatchAwait,
  "slice-indexes": SliceIndexes,
  "equal-vs-identity": EqualVsIdentity,
  "left-join-rows": LeftJoinRows,
  "join-fan-out": JoinFanOut,
  "sql-order": SqlOrder,
  "offset-keyset": OffsetVsKeyset,
  "skip-locked": SkipLocked,
  "txn-abort": TxnAbort,
  "relation-on-delete": RelationOnDelete,
  "composite-unique": CompositeUnique,
  "pool-pileup": PoolPileup,
  "render-timeline": RenderTimeline,
  "hydration-timeline": HydrationTimeline,
  "sticky-sessions": StickySessions,
  "probes": Probes,
  "middleware-pipeline": MiddlewarePipeline,
  "task-graph": TaskGraph,
  "public-env": PublicEnv,
  "circuit-breaker": CircuitBreaker,
  "retry-jitter": RetryJitter,
  "outbox": Outbox,
  "replication-lag": ReplicationLag,
  "hot-partition": HotPartition,
  "token-bucket": TokenBucket,
  "system-picture": SystemPicture,
  "three-goals": ThreeGoals,
  "gradual-rollout": GradualRollout,
  "scaling-levels": ScalingLevels,
  "doc-vs-relational": DocVsRelational,
  "lost-update": LostUpdate,
  "acid-four": AcidFour,
  "lsm-vs-btree": LsmVsBtree,
  "write-ahead-log": WriteAheadLog,
  "inverted-index": InvertedIndex,
  "row-vs-column": RowVsColumn,
  "encoding-sizes": EncodingSizes,
  "schema-compat": SchemaCompat,
  "service-comms": ServiceComms,
  "rls-gate": RlsGate,
  "using-with-check": UsingWithCheck,
  "supabase-keys": SupabaseKeys,
  "pooler-modes": PoolerModes,
  "profiles-trigger": ProfilesTrigger,
  "team-policy": TeamPolicy,
  "sql-injection": SqlInjection,
  "xss-flow": XssFlow,
  "csrf-flow": CsrfFlow,
  "cors-flow": CorsFlow,
  "oauth-flow": OauthFlow,
  "session-cookie": SessionCookie,
  "webhook-flow": WebhookFlow,
  "orm-layers": OrmLayers,
  "cache-aside": CacheAside,
  "failover": Failover,
  "migrate-flow": MigrateFlow,
  "jwt-anatomy": JwtAnatomy,
  "promise-states": PromiseStates,
  "serverless-scaling": ServerlessScaling,
  "csp-allowlist": CspAllowlist,
  "http-exchange": HttpExchange,
  "latency-throughput": LatencyThroughput,
  "delivery-guarantees": DeliveryGuarantees,
  "vm-vs-container": VmVsContainer,
  "idor-flow": IdorFlow,
  "tenant-isolation": TenantIsolation,
  "lease-fencing": LeaseFencing,
  "float-vs-decimal": FloatVsDecimal,
  "eval-loop": EvalLoop,
  "supabase-client-rows": SupabaseClientRows,
  "password-hashing": PasswordHashing,
  "tls-handshake": TlsHandshake,
  "clickjacking-flow": ClickjackingFlow,
  "phishing-flow": PhishingFlow,
  "lockfile-install": LockfileInstall,
  "on-conflict": OnConflict,
  "subquery-flow": SubqueryFlow,
  "cron-flow": CronFlow,
  "debug-loop": DebugLoop,
  "typosquat-flow": TyposquatFlow,
  "utc-times": UtcTimes,
  "focus-visible": FocusVisible,
  "js-errors": JsErrors,
  "nan-flow": NanFlow,
  "prisma-queries": PrismaQueries,
  "regex-flow": RegexFlow,
  "refactor-safety": RefactorSafety,
};

export function getQuizDiagram(key: string) {
  if ((quizDiagramKeys as readonly string[]).includes(key)) {
    return quizDiagrams[key as QuizDiagramKey];
  }
  return undefined;
}
