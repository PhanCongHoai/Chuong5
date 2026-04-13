export function HeroPanel({
  busy,
  status,
  transformVariantCount,
  transformNameCount,
  costFunctionCount,
  plannedStepCount,
  onReload,
  onFindPlan
}) {
  const costMetricValue = costFunctionCount > 0 ? costFunctionCount : "TỰ ĐỘNG";

  return (
    <header className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Hệ thống truy hồi biến đổi</p>
        <h1>Giao diện nhập dữ liệu, máy chủ tính chi phí và chọn phương án tối ưu</h1>
        <p>
          Giao diện này dùng để nhập đối tượng, gửi DSL phép biến đổi sang máy chủ,
          tính chi phí từ trạng thái thực tế của đối tượng và liệt kê tất cả phương án
          trước khi chọn chuỗi có tổng chi phí nhỏ nhất.
        </p>

        <div className="hero-metrics">
          <article className="hero-metric-card">
            <span className="hero-metric-label">Biến thể phép biến đổi</span>
            <strong className="hero-metric-value">{transformVariantCount}</strong>
            <small>{transformNameCount} tên toán tử khác nhau trong DSL hiện tại</small>
          </article>

          <article className="hero-metric-card">
            <span className="hero-metric-label">Chế độ tính chi phí</span>
            <strong className="hero-metric-value">{costMetricValue}</strong>
            <small>
              {costFunctionCount > 0
                ? "Đang dùng các hàm chi phí từ DSL"
                : "Đang tính chi phí từ thay đổi thực tế của đối tượng"}
            </small>
          </article>

          <article className="hero-metric-card">
            <span className="hero-metric-label">Độ dài phương án</span>
            <strong className="hero-metric-value">{plannedStepCount}</strong>
            <small>
              {plannedStepCount > 0
                ? "Số bước của phương án tối ưu hiện tại"
                : "Chưa chạy bộ lập kế hoạch"}
            </small>
          </article>
        </div>
      </div>

      <div className="hero-actions">
        <span className={`status-badge ${busy ? "busy" : "idle"}`.trim()}>
          {status}
        </span>

        <div className="action-group">
          <button type="button" className="secondary-button" onClick={onReload} disabled={busy}>
            Nạp dữ liệu mẫu
          </button>
          <button type="button" className="primary-button" onClick={onFindPlan} disabled={busy}>
            Tìm chuỗi tối ưu
          </button>
        </div>
      </div>
    </header>
  );
}
