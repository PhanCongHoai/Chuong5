import { formatExpressionTokenValue, toNumber } from "./format.js";

function iterDefinitionLines(text, prefix) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.startsWith(prefix));
}

function parseDefinitionFields(rawBody) {
  return rawBody
    .split(";")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .reduce((result, field) => {
      const separatorIndex = field.indexOf("=");
      if (separatorIndex === -1) {
        return result;
      }

      const key = field.slice(0, separatorIndex).trim();
      const value = field.slice(separatorIndex + 1).trim();
      result[key] = value;
      return result;
    }, {});
}

function splitItems(raw) {
  return (raw ?? "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseTransformDefinitions(text) {
  return iterDefinitionLines(text, "transform ")
    .map((line) => {
      const match = line.match(/^transform\s+([^:]+):\s*(.+)$/i);
      if (!match) {
        return null;
      }

      const [, name, rawFields] = match;
      const fields = parseDefinitionFields(rawFields);
      return {
        name: name.trim(),
        inputType: fields.input ?? "",
        outputType: fields.output ?? "",
        description: fields.description ?? "",
        tags: splitItems(fields.tags),
        raw: line
      };
    })
    .filter(Boolean);
}

export function parseCostDefinitions(text) {
  const definitions = {};

  for (const line of iterDefinitionLines(text, "cost ")) {
    const match = line.match(/^cost\s+([^:]+):\s*(.+)$/i);
    if (!match) {
      continue;
    }

    const [, name, rawFields] = match;
    const fields = parseDefinitionFields(rawFields);
    definitions[name.trim()] = {
      name: name.trim(),
      expression: fields.expression ?? "",
      weight: toNumber(fields.weight, 1),
      transform: fields.transform ?? "*",
      description: fields.description ?? "",
      raw: line
    };
  }

  return definitions;
}

export function collectReferencedTokens(expression) {
  const matches = expression.match(/\b(?:source|target|params)\.[A-Za-z_]\w*/g) ?? [];
  return [...new Set(matches)];
}

export function resolveTokenValue(token, context) {
  const [scopeName, propertyName] = token.split(".");
  return context[scopeName]?.[propertyName];
}

export function buildObjectContext(object) {
  if (!object) {
    return {};
  }

  return {
    ...(object.features ?? {}),
    object_id: object.objectId,
    domain: object.domain,
    representation: object.representation,
    media_type: object.mediaType
  };
}

export function buildFormulaFromDsl(item, definition, context) {
  if (!definition?.expression) {
    return null;
  }

  const tokens = collectReferencedTokens(definition.expression);
  const variables = tokens.map((token) => ({
    token,
    value: resolveTokenValue(token, context)
  }));

  let substitutedExpression = definition.expression;
  for (const variable of variables) {
    substitutedExpression = substitutedExpression.replaceAll(
      variable.token,
      formatExpressionTokenValue(variable.value)
    );
  }

  return {
    expression: definition.expression,
    substitutedExpression,
    rawResultExpression: `${substitutedExpression} = ${item.rawValue}`,
    weightedExpression: `${item.rawValue} * ${item.weight} = ${item.weightedValue}`,
    variables,
    derivedFromDsl: true
  };
}

export function resolveFormulaDetails(item, context, costDefinitions) {
  if (item.formula?.expression) {
    return item.formula;
  }

  return buildFormulaFromDsl(item, costDefinitions[item.name], context);
}
