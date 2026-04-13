import { Field } from "../../components/common/Field.jsx";
import { Section } from "../../components/common/Section.jsx";
import { MatrixPanel } from "./components/MatrixPanel.jsx";
import { ObjectCard } from "./components/ObjectCard.jsx";
import { PlanResults } from "./components/PlanResults.jsx";

export function PlannerStudio({ state }) {
  const {
    busy,
    sourceForm,
    targetForm,
    sourcePreview,
    targetPreview,
    plan,
    resultView,
    selectedCandidateIndex,
    costDefinitions,
    handleFindPlan,
    updateSource,
    updateTarget,
    setResultView,
    setSelectedCandidateIndex
  } = state;

  return (
    <div className="planner-layout">
      <Section
        title="Nhập đối tượng"
        description="Nhập trực tiếp dữ liệu cho o1 và o2 rồi chạy tìm phương án."
      >
        <div className="planner-actions">
          <button type="button" className="primary-button" onClick={handleFindPlan} disabled={busy}>
            Tìm chuỗi tối ưu
          </button>
        </div>

        <div className="object-stack">
          <ObjectCard title="Đối tượng o1">
            <Field label="Mã đối tượng">
              <input
                value={sourceForm.objectId}
                onChange={(event) => updateSource("objectId", event.target.value)}
              />
            </Field>

            <Field label="Miền dữ liệu">
              <input
                value={sourceForm.domain}
                onChange={(event) => updateSource("domain", event.target.value)}
              />
            </Field>

            <Field label="Biểu diễn">
              <input
                value={sourceForm.representation}
                onChange={(event) => updateSource("representation", event.target.value)}
              />
            </Field>

            <Field label="Độ dài thanh ngang">
              <input
                type="number"
                min="1"
                value={sourceForm.spanX}
                onChange={(event) => updateSource("spanX", event.target.value)}
              />
            </Field>

            <Field label="Chiều cao nhánh trái">
              <input
                type="number"
                min="0"
                value={sourceForm.leftStub}
                onChange={(event) => updateSource("leftStub", event.target.value)}
              />
            </Field>

            <Field label="Chiều cao nhánh phải">
              <input
                type="number"
                min="0"
                value={sourceForm.rightStub}
                onChange={(event) => updateSource("rightStub", event.target.value)}
              />
            </Field>

            <Field label="Số ô đã tô">
              <input
                type="number"
                min="0"
                value={sourceForm.paintedCells}
                onChange={(event) => updateSource("paintedCells", event.target.value)}
              />
            </Field>

            <MatrixPanel object={sourcePreview} title="Ma trận của o1" />
          </ObjectCard>

          <ObjectCard title="Đối tượng o2">
            <Field label="Mã đối tượng">
              <input
                value={targetForm.objectId}
                onChange={(event) => updateTarget("objectId", event.target.value)}
              />
            </Field>

            <Field label="Miền dữ liệu">
              <input
                value={targetForm.domain}
                onChange={(event) => updateTarget("domain", event.target.value)}
              />
            </Field>

            <Field label="Biểu diễn">
              <input
                value={targetForm.representation}
                onChange={(event) => updateTarget("representation", event.target.value)}
              />
            </Field>

            <Field label="Độ dài thanh ngang">
              <input
                type="number"
                min="1"
                value={targetForm.spanX}
                onChange={(event) => updateTarget("spanX", event.target.value)}
              />
            </Field>

            <Field label="Chiều cao nhánh trái">
              <input
                type="number"
                min="0"
                value={targetForm.leftStub}
                onChange={(event) => updateTarget("leftStub", event.target.value)}
              />
            </Field>

            <Field label="Chiều cao nhánh phải">
              <input
                type="number"
                min="0"
                value={targetForm.rightStub}
                onChange={(event) => updateTarget("rightStub", event.target.value)}
              />
            </Field>

            <Field label="Số ô cần tô">
              <input
                type="number"
                min="0"
                value={targetForm.paintedCells}
                onChange={(event) => updateTarget("paintedCells", event.target.value)}
              />
            </Field>

            <MatrixPanel object={targetPreview} title="Ma trận của o2" />
          </ObjectCard>
        </div>
      </Section>

      <Section
        title="Kết quả lập kế hoạch"
        description="Máy chủ liệt kê tất cả phương án tìm được và sắp xếp phương án ít tốn kém nhất lên đầu."
      >
        <PlanResults
          plan={plan}
          resultView={resultView}
          setResultView={setResultView}
          selectedCandidateIndex={selectedCandidateIndex}
          setSelectedCandidateIndex={setSelectedCandidateIndex}
          costDefinitions={costDefinitions}
        />
      </Section>
    </div>
  );
}
