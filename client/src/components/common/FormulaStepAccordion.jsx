import { useState } from "react";

export function FormulaStepAccordion({
  label,
  value,
  highlight = false,
  defaultOpen = false
}) {
  const [open, setOpen] = useState(defaultOpen);
  const displayValue = value?.trim()
    ? value
    : "Chưa có công thức chi tiết để hiển thị.";

  return (
    <div className={`formula-step ${highlight ? "formula-step-highlight" : ""} ${open ? "open" : ""}`.trim()}>
      <button
        type="button"
        className="formula-step-toggle"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span>{label}</span>
        <span className="formula-step-hint">{open ? "Bấm để ẩn" : "Bấm để xem"}</span>
      </button>

      {open ? (
        <div className="formula-step-body">
          <div className="equation-text">{displayValue}</div>
        </div>
      ) : null}
    </div>
  );
}
