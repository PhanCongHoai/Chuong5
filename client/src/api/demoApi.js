const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    },
    ...options
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error ?? "Yêu cầu thất bại.");
  }

  return payload;
}

export function bootstrapDemo() {
  return fetchJson("/api/bootstrap");
}

export function planTransformationChain(payload) {
  return fetchJson("/api/plan", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function searchTransformationDefinition(payload) {
  return fetchJson("/api/search-transform", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function evaluateTransformationCost(payload) {
  return fetchJson("/api/evaluate", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
