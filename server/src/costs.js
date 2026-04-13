import { readFile } from "node:fs/promises";

import { evaluateExpression } from "./expression.js";
import { measureObjectChange } from "./matrix.js";
import { iterDefinitions, parseCostDefinition } from "./parser.js";

function collectReferencedTokens(expression) {
  const matches = expression.match(/\b(?:source|target|params)\.[A-Za-z_]\w*/g) ?? [];
  return [...new Set(matches)];
}

function resolveTokenValue(token, context) {
  const [scopeName, propertyName] = token.split(".");
  return context[scopeName]?.[propertyName];
}

function formatExpressionValue(value) {
  if (typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "boolean") {
    return value ? "1" : "0";
  }
  if (value == null) {
    return "null";
  }
  return String(value);
}

function buildFormulaDetails(costFunction, context, rawValue) {
  const tokens = collectReferencedTokens(costFunction.expression);
  const variables = tokens.map((token) => ({
    token,
    value: resolveTokenValue(token, context)
  }));

  let substitutedExpression = costFunction.expression;
  for (const variable of variables) {
    substitutedExpression = substitutedExpression.replaceAll(
      variable.token,
      formatExpressionValue(variable.value)
    );
  }

  return {
    expression: costFunction.expression,
    substitutedExpression,
    rawResultExpression: `${substitutedExpression} = ${rawValue}`,
    weightedExpression: `${rawValue} * ${costFunction.weight} = ${rawValue * costFunction.weight}`,
    variables
  };
}

export class CostFunctionServer {
  constructor() {
    this.functions = [];
  }

  costInsert(definition) {
    const costFunction = parseCostDefinition(definition);
    this.functions.push(costFunction);
    return costFunction;
  }

  Costinsert(definition) {
    return this.costInsert(definition);
  }

  evaluateCall(transformation, sourceObject, targetObject, parameterOverrides = {}) {
    const applicable = this.functions.filter((item) => item.appliesTo(transformation.name));
    const parameters = transformation.resolveParameters(parameterOverrides);
    if (applicable.length === 0) {
      return buildAutomaticEvaluation(
        transformation,
        sourceObject,
        targetObject,
        parameters
      );
    }

    const context = {
      source: sourceObject.context(),
      target: targetObject.context(),
      params: parameters
    };
    const components = [];
    let totalCost = 0;

    for (const costFunction of applicable) {
      const rawValue = Number(
        evaluateExpression(costFunction.expression, context)
      );
      const weightedValue = rawValue * costFunction.weight;
      totalCost += weightedValue;
      components.push({
        name: costFunction.name,
        rawValue,
        weight: costFunction.weight,
        weightedValue,
        description: costFunction.description,
        formula: buildFormulaDetails(costFunction, context, rawValue)
      });
    }

    return {
      transformName: transformation.name,
      totalCost,
      components,
      parameters
    };
  }

  EvaluateCall(transformation, sourceObject, targetObject, parameterOverrides = {}) {
    return this.evaluateCall(transformation, sourceObject, targetObject, parameterOverrides);
  }

  async loadFromFile(path) {
    const text = await readFile(path, "utf8");
    return iterDefinitions(text, "cost ").map((definition) => this.costInsert(definition));
  }
}

function buildAutomaticFormula(metricName, rawValue, leftLabel, rightLabel) {
  return {
    expression: `${metricName}(${leftLabel}, ${rightLabel})`,
    substitutedExpression: `${metricName} = ${rawValue}`,
    rawResultExpression: `${rawValue} = ${rawValue}`,
    weightedExpression: `${rawValue} * 1 = ${rawValue}`,
    variables: []
  };
}

function buildAutomaticEvaluation(transformation, sourceObject, targetObject, parameters) {
  const outputObject = transformation.apply(sourceObject, parameters);
  const stepChange = measureObjectChange(sourceObject, outputObject);

  const components = [
    {
      name: "actual_edit_cost",
      rawValue: stepChange.value,
      weight: 1,
      weightedValue: stepChange.value,
      description:
        stepChange.metric === "matrix_changed_cells"
          ? "So o trong ma tran thay doi thuc te sau khi ap dung phep bien doi."
          : "Tong do lech feature thuc te sau khi ap dung phep bien doi.",
      formula: buildAutomaticFormula(stepChange.metric, stepChange.value, "source", "output")
    }
  ];

  return {
    transformName: transformation.name,
    totalCost: components.reduce((sum, item) => sum + item.weightedValue, 0),
    components,
    parameters,
    derivedAutomatically: true
  };
}
