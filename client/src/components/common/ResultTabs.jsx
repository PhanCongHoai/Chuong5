import { RESULT_TABS } from "../../config/ui.js";

export function ResultTabs({ value, onChange }) {
  return (
    <div className="result-tab-row">
      {RESULT_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`result-tab ${value === tab.id ? "active" : ""}`.trim()}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
