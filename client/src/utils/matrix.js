import { toNumber } from "./format.js";

function createEmptyMatrix(rows, columns) {
  return Array.from({ length: rows }, () => Array(columns).fill(0));
}

export function buildShapeMatrix(object) {
  if (!object || object.domain !== "shape") {
    return null;
  }

  const spanX = Math.max(1, toNumber(object.features?.span_x, 2));
  const leftStub = Math.max(0, toNumber(object.features?.left_stub, 1));
  const rightStub = Math.max(0, toNumber(object.features?.right_stub, 0));
  const paintedCells = Math.max(0, toNumber(object.features?.painted_cells, 0));

  const rows = Math.max(6, 4 + Math.max(leftStub, rightStub));
  const columns = Math.max(6, spanX + 3);
  const matrix = createEmptyMatrix(rows, columns);
  const barRow = 2;
  const leftColumn = 1;
  const barStart = leftColumn + 1;
  const barEnd = barStart + spanX - 1;
  const rightColumn = barEnd + 1;

  matrix[barRow][leftColumn] = 1;
  for (let offset = 1; offset <= leftStub; offset += 1) {
    matrix[barRow + offset][leftColumn] = 1;
  }

  for (let offset = 0; offset < spanX; offset += 1) {
    matrix[barRow][barStart + offset] = 2;
  }

  for (let offset = 0; offset < rightStub; offset += 1) {
    matrix[barRow + offset][rightColumn] = offset < paintedCells ? 3 : 1;
  }

  return matrix;
}

export function formatMatrix(matrix) {
  return matrix.map((row) => row.join(" ")).join("\n");
}

export function matrixCellClass(value) {
  if (value === 1) {
    return "matrix-cell matrix-stub";
  }
  if (value === 2) {
    return "matrix-cell matrix-bar";
  }
  if (value === 3) {
    return "matrix-cell matrix-painted";
  }
  return "matrix-cell matrix-empty";
}
