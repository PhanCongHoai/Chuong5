export class ObjectConverter {
  constructor(
    library,
    costServer,
    {
      maxDepth = Number.POSITIVE_INFINITY,
      maxExpansions = Number.POSITIVE_INFINITY
    } = {}
  ) {
    this.library = library;
    this.costServer = costServer;
    this.maxDepth = maxDepth;
    this.maxExpansions = maxExpansions;
  }

  // Uniform-cost search over the transformation graph.
  searchPlans(sourceObject, targetObject) {
    const targetSignature = targetObject.stateSignature();

    if (sourceObject.isEquivalentTo(targetObject)) {
      const identityPlan = {
        sourceObject,
        targetObject,
        steps: [],
        totalCost: 0,
        finalObject: sourceObject,
        visitedStates: 1
      };

      return {
        bestPlan: {
          ...identityPlan,
          candidatePlans: [identityPlan]
        },
        candidatePlans: [identityPlan]
      };
    }

    const queue = [
      {
        totalCost: 0,
        object: sourceObject,
        steps: []
      }
    ];
    const bestCostByState = new Map([[sourceObject.stateSignature(), 0]]);
    const candidatePlans = [];
    let visitedStates = 0;

    while (queue.length > 0 && visitedStates < this.maxExpansions) {
      queue.sort((left, right) => left.totalCost - right.totalCost);
      const current = queue.shift();
      const currentSignature = current.object.stateSignature();

      if (current.totalCost > (bestCostByState.get(currentSignature) ?? Number.POSITIVE_INFINITY)) {
        continue;
      }

      visitedStates += 1;

      if (currentSignature === targetSignature) {
        candidatePlans.push({
          sourceObject,
          targetObject,
          steps: current.steps,
          totalCost: current.totalCost,
          finalObject: current.object,
          visitedStates
        });
        continue;
      }

      if (current.steps.length >= this.maxDepth) {
        continue;
      }

      for (const transformation of this.library.iterByInput(current.object.mediaType)) {
        const evaluation = this.costServer.EvaluateCall(
          transformation,
          current.object,
          targetObject
        );
        const nextObject = transformation.apply(current.object, evaluation.parameters);
        const nextCost = current.totalCost + evaluation.totalCost;
        const signature = nextObject.stateSignature();

        if (
          signature !== targetSignature &&
          nextCost >= (bestCostByState.get(signature) ?? Number.POSITIVE_INFINITY)
        ) {
          continue;
        }

        if (signature !== targetSignature) {
          bestCostByState.set(signature, nextCost);
        }
        queue.push({
          totalCost: nextCost,
          object: nextObject,
          steps: [
            ...current.steps,
            {
              transformationName: transformation.name,
              sourceType: current.object.mediaType,
              outputObject: nextObject,
              parameters: evaluation.parameters,
              stepCost: evaluation.totalCost,
              costComponents: evaluation.components
            }
          ]
        });
      }
    }

    if (candidatePlans.length > 0) {
      candidatePlans.sort((left, right) => left.totalCost - right.totalCost);
      const [bestCandidate] = candidatePlans;
      return {
        bestPlan: {
          ...bestCandidate,
          candidatePlans
        },
        candidatePlans
      };
    }

    const boundedSearch =
      Number.isFinite(this.maxDepth) || Number.isFinite(this.maxExpansions);
    const limitHint = boundedSearch
      ? ` Search bounds: maxDepth=${this.maxDepth}, maxExpansions=${this.maxExpansions}.`
      : "";

    throw new Error(
      `Không tìm thấy chuỗi biến đổi nào từ "${sourceObject.mediaType}" sang "${targetObject.mediaType}". Điều này thường xảy ra khi bộ luật biến đổi hiện tại không có đường đi phù hợp, hoặc trạng thái đích bạn nhập không thể đạt tới từ trạng thái nguồn hiện tại.${limitHint}`
    );
  }

  findLowestCostChain(sourceObject, targetObject) {
    return this.searchPlans(sourceObject, targetObject).bestPlan;
  }

  findLeastCostTransformationSequence(sourceObject, targetObject) {
    return this.findLowestCostChain(sourceObject, targetObject);
  }

  convert(sourceObject, targetObject) {
    return this.findLowestCostChain(sourceObject, targetObject);
  }
}

export class ObjectConvertor extends ObjectConverter {}
