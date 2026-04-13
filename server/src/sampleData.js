import { readFile } from "node:fs/promises";

import { ObjectConverter } from "./converter.js";
import { CostFunctionServer } from "./costs.js";
import { MediaObject } from "./models.js";
import { iterDefinitions } from "./parser.js";
import { TransformationLibraryManager } from "./transformations.js";

export const SAMPLE_TRANSFORMATIONS_URL = new URL("../../examples/transformations.dsl", import.meta.url);
export const SAMPLE_COSTS_URL = new URL("../../examples/costs.dsl", import.meta.url);

export function sampleObjects() {
  return {
    o1: new MediaObject({
      objectId: "o1",
      domain: "shape",
      representation: "o1",
      features: {
        span_x: 2,
        left_stub: 1,
        right_stub: 1,
        painted_cells: 0
      }
    }),
    o2: new MediaObject({
      objectId: "o2",
      domain: "shape",
      representation: "o2",
      features: {
        span_x: 2,
        left_stub: 0,
        right_stub: 2,
        painted_cells: 2
      }
    })
  };
}

export function ensureMediaObject(payload) {
  if (payload instanceof MediaObject) {
    return payload;
  }

  return new MediaObject({
    objectId: payload.objectId ?? payload.object_id,
    domain: payload.domain,
    representation: payload.representation,
    features: payload.features ?? {},
    metadata: payload.metadata ?? {}
  });
}

export function buildServicesFromDsl({ transformationsText, costsText = "" }) {
  const tlm = new TransformationLibraryManager();
  const costServer = new CostFunctionServer();

  for (const definition of iterDefinitions(transformationsText, "transform ")) {
    tlm.TLMinsert(definition);
  }
  for (const definition of iterDefinitions(costsText, "cost ")) {
    costServer.Costinsert(definition);
  }

  const converter = new ObjectConverter(tlm, costServer);
  return { tlm, costServer, converter };
}

export async function loadSampleDsl() {
  const [transformationsText, costsText] = await Promise.all([
    readFile(SAMPLE_TRANSFORMATIONS_URL, "utf8"),
    readFile(SAMPLE_COSTS_URL, "utf8")
  ]);
  return { transformationsText, costsText };
}

export async function buildDemoEnvironment() {
  const { transformationsText, costsText } = await loadSampleDsl();
  const services = buildServicesFromDsl({ transformationsText, costsText });
  return {
    ...services,
    objects: sampleObjects(),
    transformationsText,
    costsText
  };
}
