export function serializeTransform(transform) {
  return {
    name: transform.name,
    inputType: transform.inputType,
    outputType: transform.outputType,
    parameterDefaults: transform.parameterDefaults(),
    tags: transform.tags,
    description: transform.description
  };
}

export function serializeMediaObject(object) {
  return {
    objectId: object.objectId,
    domain: object.domain,
    representation: object.representation,
    mediaType: object.mediaType,
    features: object.features,
    metadata: object.metadata
  };
}

export function serializeEvaluation(evaluation) {
  return {
    transformName: evaluation.transformName,
    totalCost: evaluation.totalCost,
    parameters: evaluation.parameters,
    components: evaluation.components
  };
}

export function serializePlan(plan) {
  const serializePlanStep = (step) => ({
    transformationName: step.transformationName,
    sourceType: step.sourceType,
    outputObject: serializeMediaObject(step.outputObject),
    parameters: step.parameters,
    stepCost: step.stepCost,
    costComponents: step.costComponents
  });

  return {
    totalCost: plan.totalCost,
    visitedStates: plan.visitedStates,
    sourceObject: serializeMediaObject(plan.sourceObject),
    targetObject: serializeMediaObject(plan.targetObject),
    finalObject: serializeMediaObject(plan.finalObject),
    steps: plan.steps.map(serializePlanStep),
    candidatePlans: (plan.candidatePlans ?? []).map((candidatePlan) => ({
      totalCost: candidatePlan.totalCost,
      visitedStates: candidatePlan.visitedStates,
      finalObject: serializeMediaObject(candidatePlan.finalObject),
      steps: candidatePlan.steps.map(serializePlanStep)
    }))
  };
}
