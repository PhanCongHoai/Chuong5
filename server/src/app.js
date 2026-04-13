import http from "node:http";

import {
  buildDemoEnvironment,
  buildServicesFromDsl,
  ensureMediaObject,
  sampleObjects
} from "./sampleData.js";
import {
  serializeEvaluation,
  serializeMediaObject,
  serializePlan,
  serializeTransform
} from "./serialize.js";

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let raw = "";
    request.on("data", (chunk) => {
      raw += chunk;
    });
    request.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(new Error("Invalid JSON payload."));
      }
    });
    request.on("error", reject);
  });
}

function resolveObjects(payload) {
  if (payload.sourceObject && payload.targetObject) {
    return {
      sourceObject: ensureMediaObject(payload.sourceObject),
      targetObject: ensureMediaObject(payload.targetObject)
    };
  }

  if (payload.sourceObjectId || payload.targetObjectId) {
    const defaults = sampleObjects();
    const sourceObject = defaults[payload.sourceObjectId ?? "o1"];
    const targetObject = defaults[payload.targetObjectId ?? "o2"];

    if (!sourceObject || !targetObject) {
      throw new Error("Source object or target object could not be resolved.");
    }

    return { sourceObject, targetObject };
  }

  throw new Error("Source object and target object must be provided explicitly.");
}

async function resolveServices(payload) {
  if (payload.transformationsText) {
    return buildServicesFromDsl({
      transformationsText: payload.transformationsText,
      costsText: payload.costsText ?? ""
    });
  }

  const { tlm, costServer, converter } = await buildDemoEnvironment();
  return { tlm, costServer, converter };
}

export function createApp() {
  return http.createServer(async (request, response) => {
    if (!request.url) {
      sendJson(response, 400, { error: "Missing URL." });
      return;
    }

    if (request.method === "OPTIONS") {
      sendJson(response, 204, {});
      return;
    }

    const url = new URL(request.url, "http://localhost");

    try {
      if (request.method === "GET" && url.pathname === "/api/health") {
        sendJson(response, 200, { ok: true });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/bootstrap") {
        const demo = await buildDemoEnvironment();
        sendJson(response, 200, {
          transformationsText: demo.transformationsText,
          costsText: demo.costsText,
          objects: Object.values(demo.objects).map(serializeMediaObject)
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/search-transform") {
        const payload = await readJson(request);
        const { tlm } = await resolveServices(payload);
        const result = tlm.TLMsearch(payload.name, {
          sourceType: payload.sourceType,
          targetType: payload.targetType
        });

        sendJson(response, 200, {
          result: Array.isArray(result)
            ? result.map(serializeTransform)
            : result
              ? serializeTransform(result)
              : null
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/evaluate") {
        const payload = await readJson(request);
        const { tlm, costServer } = await resolveServices(payload);
        const { sourceObject, targetObject } = resolveObjects(payload);
        const transform = tlm.TLMsearch(payload.name, {
          sourceType: payload.sourceType ?? sourceObject.mediaType,
          targetType: payload.targetType
        });

        if (!transform) {
          sendJson(response, 404, { error: "Transformation not found." });
          return;
        }
        if (Array.isArray(transform)) {
          sendJson(response, 400, {
            error: "Transformation name is ambiguous. Provide sourceType or targetType."
          });
          return;
        }

        const evaluation = costServer.EvaluateCall(
          transform,
          sourceObject,
          targetObject,
          payload.parameterOverrides ?? {}
        );

        sendJson(response, 200, {
          transformation: serializeTransform(transform),
          evaluation: serializeEvaluation(evaluation)
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/plan") {
        const payload = await readJson(request);
        const { converter } = await resolveServices(payload);
        const { sourceObject, targetObject } = resolveObjects(payload);
        const plan = converter.findLowestCostChain(sourceObject, targetObject);
        sendJson(response, 200, { plan: serializePlan(plan) });
        return;
      }

      sendJson(response, 404, { error: "Route not found." });
    } catch (error) {
      sendJson(response, 500, {
        error: error instanceof Error ? error.message : "Unexpected server error."
      });
    }
  });
}
