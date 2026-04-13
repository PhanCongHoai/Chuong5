import { useEffect, useMemo, useState } from "react";

import { evaluateTransformationCost } from "../../api/demoApi.js";
import { Field } from "../../components/common/Field.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { translateMediaType, translateTransform } from "../../config/ui.js";
import { formatNumber } from "../../utils/format.js";
import { CostBreakdown } from "../planner/components/CostBreakdown.jsx";
import { FormulaBreakdown } from "../planner/components/FormulaBreakdown.jsx";

function getObjectMediaType(object) {
  return object?.mediaType ?? `${object?.domain}/${object?.representation}`;
}

export function CostEvaluationPanel({
  transformationsText,
  costsText,
  transformDefinitions,
  sourceObject,
  targetObject,
  costDefinitions
}) {
  const [name, setName] = useState("");
  const [sourceType, setSourceType] = useState(() => getObjectMediaType(sourceObject));
  const [targetType, setTargetType] = useState(() => getObjectMediaType(targetObject));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const availableNames = useMemo(
    () => [...new Set(transformDefinitions.map((item) => item.name))],
    [transformDefinitions]
  );

  useEffect(() => {
    if (!availableNames.length) {
      return;
    }
    if (!name || !availableNames.includes(name)) {
      setName(availableNames[0]);
    }
  }, [availableNames, name]);

  async function handleEvaluate() {
    if (!name.trim()) {
      setError("Hãy chọn một phép biến đổi để tính chi phí.");
      setResult(null);
      return;
    }

    setBusy(true);
    setError("");

    try {
      const payload = {
        transformationsText,
        costsText,
        name: name.trim(),
        sourceObject,
        targetObject
      };
      if (sourceType.trim()) {
        payload.sourceType = sourceType.trim();
      }
      if (targetType.trim()) {
        payload.targetType = targetType.trim();
      }

      const data = await evaluateTransformationCost(payload);
      setResult(data);
    } catch (evaluationError) {
      setError(evaluationError.message);
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="lab-panel">
      <div className="lab-panel-head">
        <div>
          <h3>Tính chi phí từng bước</h3>
          <p>
            Chọn một toán tử đã được khởi tạo và yêu cầu máy chủ trả về toàn bộ thành
            phần chi phí của phép biến đổi đó.
          </p>
        </div>
      </div>

      <div className="lab-form-grid">
        <Field label="Tên toán tử">
          <input value={name} onChange={(event) => setName(event.target.value)} list="evaluation-name-list" />
          <datalist id="evaluation-name-list">
            {availableNames.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </Field>

        <Field label="Kiểu nguồn">
          <input value={sourceType} onChange={(event) => setSourceType(event.target.value)} />
        </Field>

        <Field label="Kiểu đích">
          <input value={targetType} onChange={(event) => setTargetType(event.target.value)} />
        </Field>
      </div>

      <div className="lab-actions">
        <button type="button" className="primary-button" onClick={handleEvaluate} disabled={busy}>
          {busy ? "Đang tính chi phí..." : "Tính chi phí"}
        </button>
      </div>

      {error ? <div className="alert-box compact">{error}</div> : null}

      {result ? (
        <div className="lab-result-stack">
          <article className="lab-result-card">
            <div className="definition-meta">
              <strong>{translateTransform(result.transformation.name)}</strong>
              <span>
                {translateMediaType(result.transformation.inputType)} {"->"} {translateMediaType(result.transformation.outputType)}
              </span>
            </div>

            <div className="lab-kv-grid">
              <div className="lab-kv-card">
                <span>Tổng chi phí</span>
                <strong>{formatNumber(result.evaluation.totalCost, 4)}</strong>
              </div>

              {Object.entries(result.evaluation.parameters ?? {}).map(([parameterName, value]) => (
                <div className="lab-kv-card" key={parameterName}>
                  <span>{parameterName}</span>
                  <strong>{String(value)}</strong>
                </div>
              ))}
            </div>
          </article>

          <CostBreakdown items={result.evaluation.components} />

          <FormulaBreakdown
            items={result.evaluation.components}
            sourceObject={sourceObject}
            targetObject={targetObject}
            parameters={result.evaluation.parameters}
            costDefinitions={costDefinitions}
          />
        </div>
      ) : (
        <EmptyState
          title="Chưa có kết quả tính chi phí"
          description="Chọn một phép biến đổi rồi yêu cầu máy chủ tính chi phí để xem phân rã chi tiết."
        />
      )}
    </article>
  );
}
