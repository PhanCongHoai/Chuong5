import { Section } from "../../components/common/Section.jsx";
import { CostEvaluationPanel } from "./CostEvaluationPanel.jsx";
import { LibraryExplorerPanel } from "./LibraryExplorerPanel.jsx";
import { TransformationLookupPanel } from "./TransformationLookupPanel.jsx";

export function OperatorWorkbench({
  transformationsText,
  costsText,
  transformDefinitions,
  costDefinitions,
  sourceObject,
  targetObject
}) {
  return (
    <Section
      title="Khu vực tra cứu toán tử"
      description="Phần này giúp bạn duyệt thư viện, tra cứu phép biến đổi và tính chi phí từng bước một cách độc lập."
      className="operator-workbench"
    >
      <div className="lab-grid">
        <LibraryExplorerPanel
          transformDefinitions={transformDefinitions}
          costDefinitions={costDefinitions}
        />

        <TransformationLookupPanel
          transformationsText={transformationsText}
          costsText={costsText}
          transformDefinitions={transformDefinitions}
          sourceObject={sourceObject}
          targetObject={targetObject}
        />

        <CostEvaluationPanel
          transformationsText={transformationsText}
          costsText={costsText}
          transformDefinitions={transformDefinitions}
          sourceObject={sourceObject}
          targetObject={targetObject}
          costDefinitions={costDefinitions}
        />
      </div>
    </Section>
  );
}
