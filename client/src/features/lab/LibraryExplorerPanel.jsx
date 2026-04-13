import {
  translateCostDescription,
  translateCostName,
  translateMediaType,
  translateTransform
} from "../../config/ui.js";

function groupByName(transformDefinitions) {
  return transformDefinitions.reduce((groups, definition) => {
    if (!groups[definition.name]) {
      groups[definition.name] = [];
    }
    groups[definition.name].push(definition);
    return groups;
  }, {});
}

export function LibraryExplorerPanel({ transformDefinitions, costDefinitions }) {
  const groupedDefinitions = groupByName(transformDefinitions);
  const groupedEntries = Object.entries(groupedDefinitions);
  const costEntries = Object.values(costDefinitions);

  return (
    <article className="lab-panel wide">
      <div className="lab-panel-head">
        <div>
          <h3>Trình xem thư viện</h3>
          <p>
            Ảnh chụp nhanh của thư viện phép biến đổi hiện tại. Nếu DSL chi phí không có
            công thức, máy chủ sẽ tự động tính chi phí từ thay đổi thực tế của đối tượng.
          </p>
        </div>
      </div>

      <div className="lab-result-stack">
        <div className="library-group">
          <div className="library-group-head">
            <h4>Thư viện phép biến đổi</h4>
            <span className="lab-badge">{transformDefinitions.length} biến thể</span>
          </div>

          {groupedEntries.length ? (
            groupedEntries.map(([name, definitions]) => (
              <div className="library-list" key={name}>
                {definitions.map((definition, index) => (
                  <article className="definition-card" key={`${name}-${index}`}>
                    <div className="definition-meta">
                      <strong>{translateTransform(definition.name)}</strong>
                      <span>{translateMediaType(definition.inputType)} {"->"} {translateMediaType(definition.outputType)}</span>
                    </div>
                    <p>{definition.description || "Toán tử chưa có mô tả chi tiết."}</p>
                    {definition.tags?.length ? (
                      <div className="route-chip-list">
                        {definition.tags.map((tag) => (
                          <span className="route-chip" key={tag}>{tag}</span>
                        ))}
                      </div>
                    ) : null}
                    <details>
                      <summary>Xem dòng DSL</summary>
                      <pre>{definition.raw}</pre>
                    </details>
                  </article>
                ))}
              </div>
            ))
          ) : (
            <p className="lab-muted">Chưa có toán tử nào được phân tích từ DSL.</p>
          )}
        </div>

        <div className="library-group">
          <div className="library-group-head">
            <h4>Chế độ tính chi phí</h4>
            <span className="lab-badge">{costEntries.length > 0 ? `${costEntries.length} hàm` : "TỰ ĐỘNG"}</span>
          </div>

          {costEntries.length ? (
            <div className="library-list">
              {costEntries.map((definition) => (
                <article className="definition-card" key={definition.name}>
                  <div className="definition-meta">
                    <strong>{translateCostName(definition.name)}</strong>
                    <span>Trọng số = {definition.weight}</span>
                  </div>
                  <p>{translateCostDescription(definition)}</p>
                  <pre>{definition.expression}</pre>
                </article>
              ))}
            </div>
          ) : (
            <article className="definition-card">
              <div className="definition-meta">
                <strong>Chi phí tự động</strong>
                <span>Dựa trên ma trận và đặc trưng</span>
              </div>
              <p>
                Không còn dùng công thức giả trong `costs.dsl`. Máy chủ tính chi phí
                từ thay đổi thực tế của đối tượng sau mỗi phép biến đổi.
              </p>
            </article>
          )}
        </div>
      </div>
    </article>
  );
}
