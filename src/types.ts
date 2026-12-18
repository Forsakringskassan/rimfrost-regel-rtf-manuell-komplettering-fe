/*
 * The BFF contract comes from rimfrost-regel-rtf-manuell-komplettering-bff-openapi
 * (npm run generate:api) and is exported here with readable names. The FE's own
 * types follow further down.
 */
import type { components } from "./generated/bff";

type Schemas = components["schemas"];

export type GetKompletteringResponse = Schemas["GetKompletteringResponse"];
/** Body of PATCH /api/{handlaggningId}/komplettering. */
export type PatchKompletteringRequest = Schemas["PatchKompletteringRequest"];
export type GetUppgiftsbeskrivningResponse = Schemas["GetUppgiftsbeskrivningResponse"];

/**
 * The form's data. Both fields are always there and null when empty: the whole
 * point of the komplettering task is that one or both are missing when it opens.
 * fetchKomplettering builds it from GetKompletteringResponse.
 */
export interface RtfKompletteringData {
  personnummer: string | null;
  avsikt: string | null;
}

/** Outcome of POST /api/{handlaggningId}/komplettering/done. */
export const KlarmarkeraResultat = {
  /** 204 — komplettering registered, OUL task closed. */
  KLAR: "KLAR",
  /** 422 — the yrkande is still incomplete. */
  OFULLSTANDIG: "OFULLSTANDIG",
  /** 409 — the correlation state was already cleared by a timeout. */
  UTGANGEN: "UTGANGEN",
  /** Anything else: network failure or an unexpected status. */
  FEL: "FEL",
} as const;

export type KlarmarkeraResultat =
  (typeof KlarmarkeraResultat)[keyof typeof KlarmarkeraResultat];
