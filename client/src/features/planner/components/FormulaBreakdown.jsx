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
import { FormulaStepAccordion } from "../../../components/common/FormulaStepAccordion.jsx";

export function FormulaBreakdown({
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
    <div className="formula-list">
      {items.map((item) => {
        const formulaDetails = resolveFormulaDetails(item, context, costDefinitions);

        return (
          <article className="formula-card" key={item.name}>
            <div className="formula-card-head">
              <div>
                <h4>{translateCostName(item.name)}</h4>
                <p>{translateCostDescription(item)}</p>
                {formulaDetails?.derivedFromDsl ? (
                  <span className="formula-badge">Công thức được dựng từ DSL hiện tại</span>
                ) : null}
              </div>
              <strong>{formatNumber(item.weightedValue, 4)}</strong>
            </div>

            {formulaDetails?.variables?.length ? (
              <div className="formula-variable-list">
                {formulaDetails.variables.map((variable) => (
                  <div className="formula-variable-row" key={variable.token}>
                    <span>{translateVariable(variable.token)}</span>
                    <strong>{formatFormulaValue(variable.value)}</strong>
                  </div>
                ))}
              </div>
            ) : null}

            {[
              {
                label: "Bước 1. Công thức gốc",
                value: prettifyExpression(formulaDetails?.expression ?? "")
              },
              {
                label: "Bước 2. Thay các giá trị vào công thức",
                value: prettifyExpression(formulaDetails?.substitutedExpression ?? "")
              },
              {
                label: "Bước 3. Tính giá trị thành phần",
                value: prettifyExpression(formulaDetails?.rawResultExpression ?? "")
              },
              {
                label: "Bước 4. Nhân với trọng số để ra chi phí cuối",
                value: prettifyExpression(formulaDetails?.weightedExpression ?? ""),
                highlight: true
              }
            ].map((formulaStep, index) => (
              <FormulaStepAccordion
                key={formulaStep.label}
                label={formulaStep.label}
                value={formulaStep.value}
                highlight={formulaStep.highlight}
                defaultOpen={index === 0}
              />
            ))}
          </article>
        );
      })}
    </div>
  );
}
