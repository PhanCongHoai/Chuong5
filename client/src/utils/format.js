export function formatNumber(value, digits = 2) {
  return typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat("vi-VN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: digits
      }).format(value)
    : value;
}

export function formatJson(value) {
  return JSON.stringify(value, null, 2);
}

export function formatFormulaValue(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) ? String(value) : formatNumber(value, 4);
  }
  if (typeof value === "boolean") {
    return value ? "1" : "0";
  }
  return String(value);
}

export function formatExpressionTokenValue(value) {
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

export function prettifyExpression(expression) {
  return (expression ?? "")
    .replaceAll(" * ", " × ")
    .replaceAll(" / ", " ÷ ")
    .replaceAll(" + ", " + ")
    .replaceAll(" - ", " − ");
}

export function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
