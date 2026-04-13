function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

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

function padMatrix(matrix, rows, columns) {
  return Array.from({ length: rows }, (_, rowIndex) =>
    Array.from({ length: columns }, (_, columnIndex) => matrix[rowIndex]?.[columnIndex] ?? 0)
  );
}

function countMatrixDifferences(leftMatrix, rightMatrix) {
  const rows = Math.max(leftMatrix.length, rightMatrix.length);
  const columns = Math.max(leftMatrix[0]?.length ?? 0, rightMatrix[0]?.length ?? 0);
  const paddedLeft = padMatrix(leftMatrix, rows, columns);
  const paddedRight = padMatrix(rightMatrix, rows, columns);

  let changedCells = 0;
  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
      if (paddedLeft[rowIndex][columnIndex] !== paddedRight[rowIndex][columnIndex]) {
        changedCells += 1;
      }
    }
  }

  return changedCells;
}

function countFeatureDifferences(leftObject, rightObject) {
  const keys = new Set([
    ...Object.keys(leftObject?.features ?? {}),
    ...Object.keys(rightObject?.features ?? {})
  ]);

  let totalDifference = 0;
  for (const key of keys) {
    const leftValue = leftObject?.features?.[key];
    const rightValue = rightObject?.features?.[key];
    if (typeof leftValue === "number" || typeof rightValue === "number") {
      totalDifference += Math.abs(toNumber(rightValue, 0) - toNumber(leftValue, 0));
    } else if (leftValue !== rightValue) {
      totalDifference += 1;
    }
  }

  return totalDifference;
}

export function measureObjectChange(leftObject, rightObject) {
  const leftMatrix = buildShapeMatrix(leftObject);
  const rightMatrix = buildShapeMatrix(rightObject);

  if (leftMatrix && rightMatrix) {
    return {
      metric: "matrix_changed_cells",
      value: countMatrixDifferences(leftMatrix, rightMatrix)
    };
  }

  return {
    metric: "feature_difference",
    value: countFeatureDifferences(leftObject, rightObject)
  };
}
