import { useEffect, useMemo, useState } from "react";

import { searchTransformationDefinition } from "../../api/demoApi.js";
import { translateMediaType, translateTransform } from "../../config/ui.js";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Field } from "../../components/common/Field.jsx";

function getObjectMediaType(object) {
  return object?.mediaType ?? `${object?.domain}/${object?.representation}`;
}

export function TransformationLookupPanel({
  transformationsText,
  costsText,
  transformDefinitions,
  sourceObject,
  targetObject
}) {
  const [name, setName] = useState("");
  const [sourceType, setSourceType] = useState(() => getObjectMediaType(sourceObject));
  const [targetType, setTargetType] = useState(() => getObjectMediaType(targetObject));
  const [results, setResults] = useState([]);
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

  async function handleLookup() {
    if (!name.trim()) {
      setError("Hãy nhập tên phép biến đổi cần tra cứu.");
      setResults([]);
      return;
    }

    setBusy(true);
    setError("");

    try {
      const payload = {
        transformationsText,
        costsText,
        name: name.trim()
      };
      if (sourceType.trim()) {
        payload.sourceType = sourceType.trim();
      }
      if (targetType.trim()) {
        payload.targetType = targetType.trim();
      }

      const data = await searchTransformationDefinition(payload);
      const nextResults = Array.isArray(data.result)
        ? data.result
        : data.result
          ? [data.result]
          : [];

      setResults(nextResults);
      if (!nextResults.length) {
        setError("Không tìm thấy phép biến đổi phù hợp với bộ lọc hiện tại.");
      }
    } catch (lookupError) {
      setError(lookupError.message);
      setResults([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="lab-panel">
      <div className="lab-panel-head">
        <div>
          <h3>Tra cứu TLMsearch</h3>
          <p>Tra cứu trực tiếp các phép biến đổi đã được nạp vào máy chủ.</p>
        </div>
      </div>

      <div className="lab-form-grid">
        <Field label="Tên toán tử">
          <input value={name} onChange={(event) => setName(event.target.value)} list="transform-name-list" />
          <datalist id="transform-name-list">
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
        <button type="button" className="secondary-button" onClick={handleLookup} disabled={busy}>
          {busy ? "Đang tra cứu..." : "Tra cứu phép biến đổi"}
        </button>
      </div>

      {error ? <div className="alert-box compact">{error}</div> : null}

      {results.length ? (
        <div className="lab-list">
          {results.map((item, index) => (
            <article className="lab-result-card" key={`${item.name}-${item.inputType}-${item.outputType}-${index}`}>
              <div className="definition-meta">
                <strong>{translateTransform(item.name)}</strong>
                <span>{translateMediaType(item.inputType)} {"->"} {translateMediaType(item.outputType)}</span>
              </div>
              <p>{item.description || "Máy chủ đã trả về toán tử nhưng chưa có mô tả."}</p>

              <div className="lab-kv-grid">
                {Object.entries(item.parameterDefaults ?? {}).map(([parameterName, value]) => (
                  <div className="lab-kv-card" key={parameterName}>
                    <span>{parameterName}</span>
                    <strong>{String(value)}</strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Chưa có kết quả tra cứu"
          description="Hãy nhập tên phép biến đổi và bộ lọc kiểu nguồn, kiểu đích để tra cứu."
        />
      )}
    </article>
  );
}
