import type { Challenge } from "../types.ts";
import { defaultSoftRubric } from "./soft-defaults.ts";

export const fileStorage: Challenge = {
  id: "file-storage",
  title: "File Storage Service",
  difficulty: "medium",
  blurb: "Upload, store, and serve files securely.",
  objective:
    "Design a Dropbox/Drive-like file storage service with auth, object storage, metadata, and CDN delivery.",
  scale: {
    users: "20M+",
    traffic: "high",
    readHeavy: "high",
    writeHeavy: "medium",
    durability: "high",
  },
  suggestedComponents: [
    "client",
    "cdn",
    "api-gateway",
    "auth-service",
    "object-storage",
    "database",
    "worker",
    "monitoring",
  ],
  hardRequirements: [
    {
      id: "auth",
      label: "Auth service for access control",
      predicate: "hasComponent",
      params: { componentId: "auth-service" },
    },
    {
      id: "objects",
      label: "Object storage for file blobs",
      predicate: "hasComponent",
      params: { componentId: "object-storage" },
    },
    {
      id: "meta",
      label: "Metadata database",
      predicate: "hasComponent",
      params: { componentId: "database" },
    },
    {
      id: "cdn",
      label: "CDN for download acceleration",
      predicate: "hasComponent",
      params: { componentId: "cdn" },
    },
    {
      id: "cdn-path",
      label: "CDN path reaches object storage",
      hint: "Edge should pull or proxy blobs from object storage.",
      predicate: "pathExists",
      params: { from: "cdn", to: "object-storage" },
    },
    {
      id: "auth-path",
      label: "Client requests are checked by auth",
      hint: "Route client → (LB) → API gateway → auth service before granting file access.",
      predicate: "pathExists",
      params: { from: "client", to: "auth-service" },
    },
    {
      id: "meta-path",
      label: "API stores file metadata in the database",
      hint: "Something on the request path must write metadata (owner, name, size) to the database.",
      predicate: "pathExists",
      params: { from: "client", to: "database" },
    },
    {
      id: "no-direct",
      label: "No direct client→DB",
      predicate: "noDirectClientToDb",
    },
  ],
  softRubric: defaultSoftRubric([
    {
      dimension: "reliability",
      weight: 1,
      predicate: "hasComponent",
      params: { componentId: "worker" },
      tipOnFail: "Workers help with virus scan, thumbnails, and async processing.",
    },
    {
      dimension: "latency",
      weight: 2,
      predicate: "hasComponent",
      params: { componentId: "cdn" },
      bestPracticeOnPass: "CDN in front of object storage — solid.",
    },
  ]),
  starterTips: [
    "Keep blobs in object storage; keep metadata in a DB.",
    "Serve downloads via CDN with signed URLs.",
  ],
};
