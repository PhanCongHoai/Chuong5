export const TRANSFORM_LABELS = {
  nonuniform_scaling: "Co giãn không đồng nhất",
  paint: "Tô màu"
};

export const MEDIA_TYPE_LABELS = {
  "shape/o1": "Đối tượng o1",
  "shape/scaled_top": "Sau co giãn lần 1",
  "shape/scaled_bottom_right": "TS1 - Sau co giãn phần bên phải",
  "shape/painted_top_right": "TS2 - Sau bước tô màu",
  "shape/o2": "Đối tượng o2"
};

export const COST_LABELS = {
  nonuniform_scaling_cost: "Chi phí co giãn",
  paint_pixels_cost: "Chi phí tô màu"
};

export const COST_DESCRIPTION_LABELS = {
  nonuniform_scaling_cost: "Mỗi lần co giãn không đồng nhất mang một chi phí cố định.",
  paint_pixels_cost: "Chi phí tô màu đúng bằng số pixel được tô trong bước này."
};

export const VARIABLE_LABELS = {
  "source.span_x": "Độ dài thanh ngang hiện tại",
  "source.left_stub": "Chiều cao nhánh trái hiện tại",
  "source.right_stub": "Chiều cao nhánh phải hiện tại",
  "source.painted_cells": "Số ô đã tô hiện tại",
  "target.span_x": "Độ dài thanh ngang đích",
  "target.left_stub": "Chiều cao nhánh trái đích",
  "target.right_stub": "Chiều cao nhánh phải đích",
  "target.painted_cells": "Số ô cần tô ở đích",
  "params.scale_y": "Hệ số co giãn theo chiều dọc",
  "params.painted_area": "Số pixel cần tô trong bước này"
};

export const RESULT_TABS = [
  { id: "summary", label: "Tóm tắt" },
  { id: "formula", label: "Công thức chi tiết" }
];

export function translateTransform(name) {
  return TRANSFORM_LABELS[name] ?? name;
}

export function translateMediaType(type) {
  return MEDIA_TYPE_LABELS[type] ?? type;
}

export function translateCostName(name) {
  return COST_LABELS[name] ?? name;
}

export function translateCostDescription(item) {
  return COST_DESCRIPTION_LABELS[item.name] ?? item.description ?? "Thành phần chi phí";
}

export function translateVariable(token) {
  return VARIABLE_LABELS[token] ?? token;
}
