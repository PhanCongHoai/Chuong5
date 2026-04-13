import { toNumber } from "./format.js";

export function createSourceForm(object) {
  return {
    objectId: object?.objectId ?? "o1",
    domain: object?.domain ?? "shape",
    representation: object?.representation ?? "o1",
    spanX: object?.features?.span_x ?? 2,
    leftStub: object?.features?.left_stub ?? 1,
    rightStub: object?.features?.right_stub ?? 1,
    paintedCells: object?.features?.painted_cells ?? 0
  };
}

export function createTargetForm(object) {
  return {
    objectId: object?.objectId ?? "o2",
    domain: object?.domain ?? "shape",
    representation: object?.representation ?? "o2",
    spanX: object?.features?.span_x ?? 2,
    leftStub: object?.features?.left_stub ?? 0,
    rightStub: object?.features?.right_stub ?? 2,
    paintedCells: object?.features?.painted_cells ?? 2
  };
}

export function buildSourceObject(form) {
  const spanX = Math.max(1, toNumber(form.spanX, 2));
  const leftStub = Math.max(0, toNumber(form.leftStub, 1));
  const rightStub = Math.max(0, toNumber(form.rightStub, 1));
  const paintedCells = Math.max(0, toNumber(form.paintedCells, 0));

  return {
    objectId: form.objectId?.trim() || "o1",
    domain: form.domain?.trim() || "shape",
    representation: form.representation?.trim() || "o1",
    features: {
      span_x: spanX,
      left_stub: leftStub,
      right_stub: rightStub,
      painted_cells: paintedCells
    }
  };
}

export function buildTargetObject(form) {
  const spanX = Math.max(1, toNumber(form.spanX, 2));
  const leftStub = Math.max(0, toNumber(form.leftStub, 0));
  const rightStub = Math.max(0, toNumber(form.rightStub, 2));
  const paintedCells = Math.max(0, toNumber(form.paintedCells, 2));

  return {
    objectId: form.objectId?.trim() || "o2",
    domain: form.domain?.trim() || "shape",
    representation: form.representation?.trim() || "o2",
    features: {
      span_x: spanX,
      left_stub: leftStub,
      right_stub: rightStub,
      painted_cells: paintedCells
    }
  };
}
