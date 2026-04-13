# Cost functions aligned with Chapter 5.
# Each transformation operator has its own cost function.
#
# Assumption from the book around Figure 5.10:
# - nonuniform scaling has a fixed operator cost
# - paint costs the number of pixels being painted

cost nonuniform_scaling_cost: transform = nonuniform_scaling; expression = 5; weight = 1; description = Chi phí cố định của một lần co giãn không đồng nhất

cost paint_pixels_cost: transform = paint; expression = params.painted_area; weight = 5; description = Chi phí tô màu bằng đúng số pixel được tô trong bước này
