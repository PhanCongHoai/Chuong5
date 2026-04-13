# Transformation sequences from Chapter 5 (Figure 5.9 and Figure 5.10).
# We keep both candidate routes so the planner can compare their total costs.
#
# Object model used here:
# - left_stub: blue vertical part on the left
# - right_stub: green vertical part on the right
# - painted_cells: number of right-side cells that are already painted

# TS1:
# o1 --nonuniform_scaling--> scaled_top
#    --nonuniform_scaling--> scaled_bottom_right
#    --paint--> o2
transform nonuniform_scaling: input = shape/o1; output = shape/scaled_top; params = scale_y:float:0.5; effects = span_x=>source.span_x|left_stub=>floor(source.left_stub * params.scale_y)|right_stub=>source.right_stub|painted_cells=>source.painted_cells; tags = geometry|ts1|ts2; description = Bước 1: co giãn không đồng nhất phần bên trái theo chiều dọc lên trên

transform nonuniform_scaling: input = shape/scaled_top; output = shape/scaled_bottom_right; params = scale_y:float:2.0; effects = span_x=>source.span_x|left_stub=>source.left_stub|right_stub=>round(source.right_stub * params.scale_y)|painted_cells=>source.painted_cells; tags = geometry|ts1; description = TS1 - Bước 2: co giãn phần bên phải theo chiều dọc xuống dưới trước khi tô màu

transform paint: input = shape/scaled_bottom_right; output = shape/o2; params = painted_area:int:2; effects = span_x=>source.span_x|left_stub=>source.left_stub|right_stub=>source.right_stub|painted_cells=>source.painted_cells + params.painted_area; tags = paint|ts1; description = TS1 - Bước 3: tô hai pixel của phần bên phải để đạt tới o2

# TS2:
# o1 --nonuniform_scaling--> scaled_top
#    --paint--> painted_top_right
#    --nonuniform_scaling--> o2
transform paint: input = shape/scaled_top; output = shape/painted_top_right; params = painted_area:int:1; effects = span_x=>source.span_x|left_stub=>source.left_stub|right_stub=>source.right_stub|painted_cells=>source.painted_cells + params.painted_area; tags = paint|ts2; description = TS2 - Bước 2: chỉ tô một pixel ở phần bên phải

transform nonuniform_scaling: input = shape/painted_top_right; output = shape/o2; params = scale_y:float:2.0; effects = span_x=>source.span_x|left_stub=>source.left_stub|right_stub=>round(source.right_stub * params.scale_y)|painted_cells=>source.painted_cells === 0 ? 0 : round(source.painted_cells * params.scale_y); tags = geometry|ts2; description = TS2 - Bước 3: co giãn phần đã tô theo chiều dọc xuống dưới để đạt tới o2
