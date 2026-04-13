import { evaluateExpression } from "./expression.js";

function coerceBoolean(value) {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return Boolean(value);
  }

  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "y"].includes(normalized)) {
    return true;
  }
  if (["0", "false", "no", "n"].includes(normalized)) {
    return false;
  }
  throw new Error(`Cannot coerce ${value} to boolean.`);
}

function stableClone(value) {
  if (Array.isArray(value)) {
    return value.map(stableClone);
  }
  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((result, key) => {
        result[key] = stableClone(value[key]);
        return result;
      }, {});
  }
  return value;
}

export function splitMediaType(mediaType) {
  if (!mediaType.includes("/")) {
    throw new Error(`Invalid media type "${mediaType}". Expected "<domain>/<representation>".`);
  }
  const [domain, representation] = mediaType.split("/", 2);
  return [domain.trim(), representation.trim()];
}

export class ParameterSpec {
  constructor({ name, typeName = "str", defaultValue = null }) {
    this.name = name;
    this.typeName = typeName;
    this.defaultValue = defaultValue;
  }

  coerce(value) {
    const resolved = value ?? this.defaultValue;
    if (resolved == null) {
      return null;
    }
    if (this.typeName === "int") {
      return Number.parseInt(resolved, 10);
    }
    if (this.typeName === "float") {
      return Number.parseFloat(resolved);
    }
    if (this.typeName === "bool") {
      return coerceBoolean(resolved);
    }
    if (this.typeName === "str") {
      return String(resolved);
    }
    throw new Error(`Unsupported parameter type "${this.typeName}" for "${this.name}".`);
  }
}

export class MediaObject {
  constructor({
    objectId,
    domain,
    representation,
    features = {},
    metadata = {}
  }) {
    this.objectId = objectId;
    this.domain = domain;
    this.representation = representation;
    this.features = { ...features };
    this.metadata = { ...metadata };
  }

  get mediaType() {
    return `${this.domain}/${this.representation}`;
  }

  context() {
    return {
      ...this.features,
      object_id: this.objectId,
      domain: this.domain,
      representation: this.representation,
      media_type: this.mediaType
    };
  }

  withUpdates({
    objectId,
    domain,
    representation,
    featureUpdates,
    metadataUpdates
  } = {}) {
    return new MediaObject({
      objectId: objectId ?? this.objectId,
      domain: domain ?? this.domain,
      representation: representation ?? this.representation,
      features: {
        ...this.features,
        ...(featureUpdates ?? {})
      },
      metadata: {
        ...this.metadata,
        ...(metadataUpdates ?? {})
      }
    });
  }

  stateSignature() {
    return JSON.stringify({
      mediaType: this.mediaType,
      features: stableClone(this.features)
    });
  }

  isEquivalentTo(other) {
    return other instanceof MediaObject && this.stateSignature() === other.stateSignature();
  }
}

export class TransformationSpec {
  constructor({
    name,
    inputType,
    outputType,
    parameters = {},
    effects = {},
    tags = [],
    description = ""
  }) {
    this.name = name;
    this.inputType = inputType;
    this.outputType = outputType;
    this.parameters = parameters;
    this.effects = effects;
    this.tags = [...tags];
    this.description = description;
  }

  matches({ sourceType, targetType } = {}) {
    if (sourceType && this.inputType !== sourceType) {
      return false;
    }
    if (targetType && this.outputType !== targetType) {
      return false;
    }
    return true;
  }

  resolveParameters(overrides = {}) {
    const resolved = {};
    for (const [name, spec] of Object.entries(this.parameters)) {
      resolved[name] = spec.coerce(overrides[name]);
    }
    for (const [name, value] of Object.entries(overrides)) {
      if (!(name in resolved)) {
        resolved[name] = value;
      }
    }
    return resolved;
  }

  parameterDefaults() {
    return Object.fromEntries(
      Object.entries(this.parameters).map(([name, spec]) => [name, spec.defaultValue])
    );
  }

  apply(sourceObject, overrides = {}) {
    const parameters = this.resolveParameters(overrides);
    const featureUpdates = {};

    for (const [featureName, expression] of Object.entries(this.effects)) {
      featureUpdates[featureName] = evaluateExpression(expression, {
        source: sourceObject.context(),
        params: parameters
      });
    }

    const [domain, representation] = splitMediaType(this.outputType);
    return sourceObject.withUpdates({
      objectId: `${sourceObject.objectId}->${this.name}`,
      domain,
      representation,
      featureUpdates,
      metadataUpdates: {
        lastTransform: this.name
      }
    });
  }
}

export class CostFunction {
  constructor({
    name,
    transformName,
    expression,
    weight = 1,
    description = ""
  }) {
    this.name = name;
    this.transformName = transformName;
    this.expression = expression;
    this.weight = weight;
    this.description = description;
  }

  appliesTo(transformName) {
    return this.transformName === "*" || this.transformName === transformName;
  }
}
