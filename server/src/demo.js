import { buildDemoEnvironment } from "./sampleData.js";
import { serializePlan } from "./serialize.js";

function formatNumber(value, digits = 4) {
  return Number(value).toFixed(digits);
}

function printPlanBreakdown(plan) {
  let runningTotal = 0;

  console.log("=== KET QUA TIM CHUOI CHI PHI THAP NHAT ===");
  console.log(`Tong chi phi: ${formatNumber(plan.totalCost)}`);
  console.log(`So buoc: ${plan.steps.length}`);
  console.log(`So trang thai da duyet: ${plan.visitedStates}`);
  console.log("");

  plan.steps.forEach((step, index) => {
    runningTotal += step.stepCost;

    console.log(`Buoc ${index + 1}: ${step.transformationName}`);
    console.log(`  Tu: ${step.sourceType}`);
    console.log(`  Den: ${step.outputObject.mediaType}`);
    console.log(`  Tham so: ${JSON.stringify(step.parameters)}`);
    console.log(`  Chi phi buoc nay: ${formatNumber(step.stepCost)}`);
    console.log(`  Tong cong don: ${formatNumber(runningTotal)}`);

    step.costComponents.forEach((component) => {
      console.log(
        `    - ${component.name}: raw=${formatNumber(component.rawValue)} x weight=${formatNumber(component.weight, 3)} => ${formatNumber(component.weightedValue)}`
      );
    });

    console.log("");
  });
}

function printCandidatePlans(plan) {
  console.log("=== TAT CA PHUONG AN TIM DUOC ===");
  plan.candidatePlans.forEach((candidatePlan, index) => {
    const route = candidatePlan.steps.map((step) => step.transformationName).join(" -> ");
    console.log(
      `${index + 1}. ${route || "(khong can bien doi)"} | total=${formatNumber(candidatePlan.totalCost)} | steps=${candidatePlan.steps.length}`
    );
  });
  console.log("");
}

const { converter, objects } = await buildDemoEnvironment();
const plan = converter.findLowestCostChain(
  objects.o1,
  objects.o2
);

const serializedPlan = serializePlan(plan);
printCandidatePlans(serializedPlan);
printPlanBreakdown(serializedPlan);
