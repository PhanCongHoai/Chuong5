import { buildShapeMatrix, formatMatrix, matrixCellClass } from "../../../utils/matrix.js";

export function MatrixPanel({ object, title, description }) {
  const matrix = buildShapeMatrix(object);

  if (!matrix) {
    return null;
  }

  return (
    <div className="matrix-panel">
      <div className="matrix-panel-head">
        <div>
          <h4>{title}</h4>
          {description ? <p>{description}</p> : null}
        </div>
        <div className="matrix-legend">
          <span><i className="legend-swatch matrix-stub" /> Trụ</span>
          <span><i className="legend-swatch matrix-bar" /> Thanh ngang</span>
          <span><i className="legend-swatch matrix-painted" /> Ô tô thêm</span>
        </div>
      </div>

      <div className="matrix-visual">
        <div
          className="matrix-grid"
          style={{
            gridTemplateColumns: `repeat(${matrix[0]?.length ?? 0}, minmax(0, 1fr))`
          }}
        >
          {matrix.flatMap((row, rowIndex) =>
            row.map((value, columnIndex) => (
              <span
                key={`${rowIndex}-${columnIndex}`}
                className={matrixCellClass(value)}
                aria-label={`Ô ${rowIndex + 1}-${columnIndex + 1}: ${value}`}
              />
            ))
          )}
        </div>

        <details className="matrix-details">
          <summary>Xem ma trận số</summary>
          <pre className="matrix-code">{formatMatrix(matrix)}</pre>
        </details>
      </div>
    </div>
  );
}
