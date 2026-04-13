import {
  translateCostDescription,
  translateCostName,
  translateVariable
} from "../../../config/ui.js";
import {
  formatFormulaValue,
  formatNumber,
  prettifyExpression
} from "../../../utils/format.js";
import {
  buildObjectContext,
  resolveFormulaDetails
} from "../../../utils/dsl.js";

export function CostBreakdown({
  items,
  sourceObject,
  targetObject,
  parameters,
  costDefinitions
}) {
  const context = {
    source: buildObjectContext(sourceObject),
    target: buildObjectContext(targetObject),
    params: parameters ?? {}
  };

  return (
    <div className="cost-list">
      {items.map((item) => {
        const formulaDetails = resolveFormulaDetails(item, context, costDefinitions);

        return (
          <div className="cost-item cost-item-detailed" key={item.name}>
            <div className="cost-main">
              <div className="cost-head">
                <div>
                  <strong>{translateCostName(item.name)}</strong>
                  <p>{translateCostDescription(item)}</p>
                </div>
                <div className="cost-values">
                  <span>Giá trị: {formatNumber(item.rawValue, 4)}</span>
                  <span>Trọng số: {formatNumber(item.weight, 3)}</span>
                  <span>Tổng: {formatNumber(item.weightedValue, 4)}</span>
                </div>
              </div>

              <div className="cost-detail-stack">
                <div className="cost-detail-box">
                  <span className="cost-detail-label">Công thức gốc</span>
                  <div className="equation-text">
                    {prettifyExpression(formulaDetails?.expression ?? "Chưa có công thức")}
                  </div>
                </div>

                <div className="cost-detail-box">
                  <span className="cost-detail-label">Dữ liệu dùng để tính</span>
                  {formulaDetails?.variables?.length ? (
                    <div className="formula-variable-list compact">
                      {formulaDetails.variables.map((variable) => (
                        <div className="formula-variable-row" key={variable.token}>
                          <span>{translateVariable(variable.token)}</span>
                          <strong>{formatFormulaValue(variable.value)}</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="equation-text">Không có biến đầu vào, đây là chi phí cố định.</div>
                  )}
                </div>

                <div className="cost-detail-box">
                  <span className="cost-detail-label">Thay dữ liệu vào công thức</span>
                  <div className="equation-text">
                    {prettifyExpression(formulaDetails?.substitutedExpression ?? "")}
                  </div>
                </div>

                <div className="cost-detail-box">
                  <span className="cost-detail-label">Tính giá trị thành phần</span>
                  <div className="equation-text">
                    {prettifyExpression(formulaDetails?.rawResultExpression ?? "")}
                  </div>
                </div>

                <div className="cost-detail-box highlight">
                  <span className="cost-detail-label">Nhân với trọng số để ra chi phí cuối</span>
                  <div className="equation-text">
                    {prettifyExpression(formulaDetails?.weightedExpression ?? "")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
