import vm from "node:vm";

const ALLOWED_FUNCTIONS = {
  abs: Math.abs,
  ceil: Math.ceil,
  floor: Math.floor,
  max: Math.max,
  min: Math.min,
  round: Math.round,
  sqrt: Math.sqrt
};

export function evaluateExpression(expression, context = {}) {
  const sandbox = Object.create(null);
  Object.assign(sandbox, ALLOWED_FUNCTIONS, context);
  return vm.runInNewContext(expression, sandbox, { timeout: 100 });
}
