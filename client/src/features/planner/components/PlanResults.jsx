import { EmptyState } from "../../../components/common/EmptyState.jsx";
import { ResultTabs } from "../../../components/common/ResultTabs.jsx";
import { StatCard } from "../../../components/common/StatCard.jsx";
import {
  translateMediaType,
  translateTransform
} from "../../../config/ui.js";
import { formatNumber } from "../../../utils/format.js";
import { CostBreakdown } from "./CostBreakdown.jsx";
import { FormulaBreakdown } from "./FormulaBreakdown.jsx";
import { MatrixPanel } from "./MatrixPanel.jsx";

function buildStepTotalFormula(step) {
  const terms = step.costComponents.map((item) => formatNumber(item.weightedValue, 4));
  return `${terms.join(" + ")} = ${formatNumber(step.stepCost, 4)}`;
}

function buildRouteLabel(steps) {
  return steps.map((step) => translateTransform(step.transformationName)).join(" -> ");
}

export function PlanResults({
  plan,
  resultView,
  setResultView,
  selectedCandidateIndex,
  setSelectedCandidateIndex,
  costDefinitions
}) {
  if (!plan) {
    return (
      <EmptyState
        title="Chua co ket qua lap ke hoach"
        description="Hay nhap du lieu thuc te cho o1 va o2 roi bam tim chuoi toi uu."
      />
    );
  }

  const candidatePlans = [...(plan.candidatePlans ?? [])].sort(
    (left, right) => left.totalCost - right.totalCost
  );
  const bestPlan = candidatePlans[0] ?? plan;
  const activePlan =
    candidatePlans[selectedCandidateIndex] ??
    candidatePlans[0] ??
    plan;
  const activePlanIndex = Math.max(0, candidatePlans.indexOf(activePlan));

  return (
    <>
      <div className="summary-banner">
        <strong>Phuong an it ton kem nhat:</strong>
        <span>{buildRouteLabel(bestPlan.steps) || "(khong can bien doi)"}</span>
        <span>Chi phi: {formatNumber(bestPlan.totalCost, 4)}</span>
      </div>

      <div className="candidate-plan-list">
        {candidatePlans.map((candidatePlan, index) => {
          const isBest = index === 0;
          const isActive = candidatePlan === activePlan;

          return (
            <button
              type="button"
              className={`candidate-plan-card ${isBest ? "best" : ""} ${isActive ? "active" : ""}`.trim()}
              key={`${buildRouteLabel(candidatePlan.steps)}-${index}`}
              onClick={() => setSelectedCandidateIndex(index)}
            >
              <div className="candidate-plan-head">
                <strong>
                  Phuong an {index + 1}: {buildRouteLabel(candidatePlan.steps) || "(khong can bien doi)"}
                </strong>
                <span>{formatNumber(candidatePlan.totalCost, 4)}</span>
              </div>
              <p>
                {candidatePlan.steps.length} buoc
                {" | "}
                den {translateMediaType(candidatePlan.finalObject.mediaType)}
                {isBest ? " | it ton kem nhat" : ""}
                {isActive ? " | dang xem chi tiet" : ""}
              </p>
            </button>
          );
        })}
      </div>

      <div className="result-route-strip">
        <span>Phuong an dang xem</span>
        <strong>
          Phuong an {activePlanIndex + 1}: {buildRouteLabel(activePlan.steps) || "(khong can bien doi)"}
        </strong>
        <span>
          {activePlan.steps.length} buoc {"|"} Chi phi {formatNumber(activePlan.totalCost, 4)}
        </span>
      </div>

      <div className="stats-grid">
        <StatCard label="Tong chi phi" value={formatNumber(activePlan.totalCost, 4)} />
        <StatCard label="So buoc" value={activePlan.steps.length} />
        <StatCard label="So trang thai da duyet" value={activePlan.visitedStates} />
        <StatCard label="Dau ra cuoi cung" value={translateMediaType(activePlan.finalObject.mediaType)} />
      </div>

      <ResultTabs value={resultView} onChange={setResultView} />

      {resultView === "summary" ? (
        <div className="step-list">
          {activePlan.steps.map((step, index) => (
            <article className="step-card" key={`${step.transformationName}-${index}`}>
              <div className="step-top">
                <div>
                  <span className="step-index">Buoc {index + 1}</span>
                  <h3>{translateTransform(step.transformationName)}</h3>
                </div>
                <strong>{formatNumber(step.stepCost, 4)}</strong>
              </div>

              <p className="step-path">
                {translateMediaType(step.sourceType)} {"->"} {translateMediaType(step.outputObject.mediaType)}
              </p>

              <MatrixPanel
                object={step.outputObject}
                title="Ma tran sau buoc nay"
                description="Day la trang thai thuc te sau khi ap dung phep bien doi hien tai."
              />

              <CostBreakdown
                items={step.costComponents}
                sourceObject={index === 0 ? activePlan.sourceObject : activePlan.steps[index - 1].outputObject}
                targetObject={activePlan.targetObject}
                parameters={step.parameters}
                costDefinitions={costDefinitions}
              />
            </article>
          ))}
        </div>
      ) : (
        <div className="step-list">
          {activePlan.steps.map((step, index) => (
            <article className="step-card" key={`${step.transformationName}-${index}`}>
              <div className="step-top">
                <div>
                  <span className="step-index">Buoc {index + 1}</span>
                  <h3>{translateTransform(step.transformationName)}</h3>
                </div>
                <strong>{formatNumber(step.stepCost, 4)}</strong>
              </div>

              <p className="step-path">
                {translateMediaType(step.sourceType)} {"->"} {translateMediaType(step.outputObject.mediaType)}
              </p>

              <MatrixPanel
                object={step.outputObject}
                title="Ma tran sau buoc nay"
                description="Dung ma tran nay de doi chieu truc tiep voi doi tuong dich."
              />

              <div className="step-total-box">
                <span>Tong chi phi cua buoc nay</span>
                <div className="equation-text">{buildStepTotalFormula(step)}</div>
              </div>

              <FormulaBreakdown
                items={step.costComponents}
                sourceObject={index === 0 ? activePlan.sourceObject : activePlan.steps[index - 1].outputObject}
                targetObject={activePlan.targetObject}
                parameters={step.parameters}
                costDefinitions={costDefinitions}
              />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
