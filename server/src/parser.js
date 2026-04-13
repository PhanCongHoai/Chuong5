import { CostFunction, ParameterSpec, TransformationSpec } from "./models.js";

export function iterDefinitions(text, prefix) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      if (!line.startsWith(prefix)) {
        throw new Error(`Expected line to start with "${prefix}", got "${line}".`);
      }
      return line;
    });
}

export function parseTransformDefinition(definition) {
  const { name, fields } = parseHeaderAndFields(definition, "transform ");
  return new TransformationSpec({
    name,
    inputType: requireField(fields, "input"),
    outputType: requireField(fields, "output"),
    parameters: parseParameters(fields.params ?? ""),
    effects: parseEffects(fields.effects ?? ""),
    tags: splitItems(fields.tags ?? ""),
    description: fields.description ?? ""
  });
}

export function parseCostDefinition(definition) {
  const { name, fields } = parseHeaderAndFields(definition, "cost ");
  return new CostFunction({
    name,
    transformName: requireField(fields, "transform"),
    expression: requireField(fields, "expression"),
    weight: Number.parseFloat(fields.weight ?? "1.0"),
    description: fields.description ?? ""
  });
}

function parseHeaderAndFields(definition, prefix) {
  if (!definition.startsWith(prefix)) {
    throw new Error(`Definition must start with "${prefix}".`);
  }

  const payload = definition.slice(prefix.length);
  const separatorIndex = payload.indexOf(":");
  if (separatorIndex === -1) {
    throw new Error(`Definition must contain ":" after its name: "${definition}".`);
  }

  const name = payload.slice(0, separatorIndex).trim();
  const body = payload.slice(separatorIndex + 1);
  return {
    name,
    fields: parseFields(body)
  };
}

function parseFields(body) {
  return body
    .split(";")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .reduce((result, field) => {
      const separatorIndex = field.indexOf("=");
      if (separatorIndex === -1) {
        throw new Error(`Field must be key=value: "${field}".`);
      }
      const key = field.slice(0, separatorIndex).trim();
      const value = field.slice(separatorIndex + 1).trim();
      result[key] = value;
      return result;
    }, {});
}

function requireField(fields, name) {
  if (!fields[name]) {
    throw new Error(`Missing required field "${name}".`);
  }
  return fields[name];
}

function parseParameters(raw) {
  if (!raw) {
    return {};
  }

  return splitItems(raw).reduce((result, item) => {
    const parts = item.split(":");
    if (parts.length < 2) {
      throw new Error(`Invalid parameter specification "${item}".`);
    }

    const [name, typeName, defaultValue] = parts;
    result[name.trim()] = new ParameterSpec({
      name: name.trim(),
      typeName: typeName.trim(),
      defaultValue: defaultValue == null ? null : parseLiteral(defaultValue.trim())
    });
    return result;
  }, {});
}

function parseEffects(raw) {
  if (!raw) {
    return {};
  }

  return splitItems(raw).reduce((result, item) => {
    const separatorIndex = item.indexOf("=>");
    if (separatorIndex === -1) {
      throw new Error(`Invalid effect specification "${item}".`);
    }

    const key = item.slice(0, separatorIndex).trim();
    const value = item.slice(separatorIndex + 2).trim();
    result[key] = value;
    return result;
  }, {});
}

function splitItems(raw) {
  return raw
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLiteral(value) {
  const lowered = value.toLowerCase();
  if (lowered === "true") {
    return true;
  }
  if (lowered === "false") {
    return false;
  }
  if (!Number.isNaN(Number.parseInt(value, 10)) && /^-?\d+$/.test(value)) {
    return Number.parseInt(value, 10);
  }
  if (!Number.isNaN(Number.parseFloat(value)) && /^-?\d+(\.\d+)?$/.test(value)) {
    return Number.parseFloat(value);
  }
  return value;
}
