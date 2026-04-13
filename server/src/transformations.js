import { readFile } from "node:fs/promises";

import { iterDefinitions, parseTransformDefinition } from "./parser.js";

export class TransformationLibraryManager {
  constructor() {
    this.transformations = [];
    this.byName = new Map();
  }

  tlmInsert(definition) {
    const spec = parseTransformDefinition(definition);
    this.transformations.push(spec);
    const bucket = this.byName.get(spec.name) ?? [];
    bucket.push(spec);
    this.byName.set(spec.name, bucket);
    return spec;
  }

  TLMinsert(definition) {
    return this.tlmInsert(definition);
  }

  tlmSearch(name, { sourceType, targetType } = {}) {
    const candidates = (this.byName.get(name) ?? []).filter((item) =>
      item.matches({ sourceType, targetType })
    );

    if (candidates.length === 0) {
      return null;
    }
    if (candidates.length === 1) {
      return candidates[0];
    }
    return candidates;
  }

  TLMsearch(name, filters = {}) {
    return this.tlmSearch(name, filters);
  }

  iterByInput(inputType) {
    return this.transformations.filter((item) => item.inputType === inputType);
  }

  allTransformations() {
    return [...this.transformations];
  }

  async loadFromFile(path) {
    const text = await readFile(path, "utf8");
    return iterDefinitions(text, "transform ").map((definition) => this.tlmInsert(definition));
  }
}
