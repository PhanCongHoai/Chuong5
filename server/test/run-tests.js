import assert from "node:assert/strict";

import { createApp } from "../src/app.js";
import { MediaObject } from "../src/models.js";
import { buildDemoEnvironment, buildServicesFromDsl } from "../src/sampleData.js";

const tests = [
  {
    name: "TLMsearch resolves the correct TS2 paint variant",
    async run() {
      const { tlm } = await buildDemoEnvironment();
      const result = tlm.TLMsearch("paint", {
        sourceType: "shape/scaled_top",
        targetType: "shape/painted_top_right"
      });

      assert.ok(result);
      assert.equal(result.inputType, "shape/scaled_top");
      assert.equal(result.outputType, "shape/painted_top_right");
    }
  },
  {
    name: "EvaluateCall uses the Chapter 5 operator cost for paint",
    async run() {
      const { tlm, costServer, objects } = await buildDemoEnvironment();
      const transform = tlm.TLMsearch("paint", {
        sourceType: "shape/scaled_top",
        targetType: "shape/painted_top_right"
      });
      const scaledTop = objects.o1.withUpdates({
        representation: "scaled_top",
        featureUpdates: {
          left_stub: 0,
          right_stub: 1,
          painted_cells: 0
        }
      });

      const evaluation = costServer.EvaluateCall(transform, scaledTop, objects.o2);

      assert.equal(evaluation.components.length, 1);
      assert.equal(evaluation.components[0].name, "paint_pixels_cost");
      assert.equal(evaluation.totalCost, 1);
      assert.equal(evaluation.components[0].formula.expression, "params.painted_area");
    }
  },
  {
    name: "ObjectConverter lists TS1 and TS2, then picks TS2 as the cheaper route",
    async run() {
      const { converter, objects } = await buildDemoEnvironment();
      const plan = converter.findLowestCostChain(objects.o1, objects.o2);

      assert.equal(plan.steps.length, 3);
      assert.equal(plan.steps[0].transformationName, "nonuniform_scaling");
      assert.equal(plan.steps[1].transformationName, "paint");
      assert.equal(plan.steps[2].transformationName, "nonuniform_scaling");
      assert.equal(plan.steps[0].outputObject.mediaType, "shape/scaled_top");
      assert.equal(plan.steps[1].outputObject.mediaType, "shape/painted_top_right");
      assert.equal(plan.steps[2].outputObject.mediaType, "shape/o2");
      assert.equal(plan.totalCost, 3);
      assert.equal(plan.candidatePlans.length, 2);
      assert.equal(plan.candidatePlans[0].totalCost, 3);
      assert.equal(plan.candidatePlans[1].totalCost, 4);
      assert.deepEqual(
        plan.candidatePlans.map((candidate) => candidate.steps.map((step) => step.outputObject.mediaType)),
        [
          ["shape/scaled_top", "shape/painted_top_right", "shape/o2"],
          ["shape/scaled_top", "shape/scaled_bottom_right", "shape/o2"]
        ]
      );
    }
  },
  {
    name: "ObjectConverter requires the full target object state, not only its media type",
    async run() {
      const { converter, objects } = await buildDemoEnvironment();
      const unreachableTarget = objects.o2.withUpdates({
        featureUpdates: {
          painted_cells: 3
        }
      });

      assert.throws(
        () => converter.findLowestCostChain(objects.o1, unreachableTarget),
        /Không tìm thấy chuỗi biến đổi nào/
      );
    }
  },
  {
    name: "ObjectConverter finds the cheapest sequence even when it is longer than eight steps",
    async run() {
      const transformationsText = [
        "transform step_1: input=demo/start; output=demo/s1; effects=progress=>source.progress + 1",
        "transform step_2: input=demo/s1; output=demo/s2; effects=progress=>source.progress + 1",
        "transform step_3: input=demo/s2; output=demo/s3; effects=progress=>source.progress + 1",
        "transform step_4: input=demo/s3; output=demo/s4; effects=progress=>source.progress + 1",
        "transform step_5: input=demo/s4; output=demo/s5; effects=progress=>source.progress + 1",
        "transform step_6: input=demo/s5; output=demo/s6; effects=progress=>source.progress + 1",
        "transform step_7: input=demo/s6; output=demo/s7; effects=progress=>source.progress + 1",
        "transform step_8: input=demo/s7; output=demo/s8; effects=progress=>source.progress + 1",
        "transform step_9: input=demo/s8; output=demo/goal; effects=progress=>source.progress + 1",
        "transform shortcut: input=demo/start; output=demo/goal; effects=progress=>source.progress + 9"
      ].join("\n");

      const costsText = [
        "cost unit: transform=*; expression=1; weight=1",
        "cost shortcut_penalty: transform=shortcut; expression=49; weight=1"
      ].join("\n");

      const { converter } = buildServicesFromDsl({ transformationsText, costsText });
      const sourceObject = new MediaObject({
        objectId: "start",
        domain: "demo",
        representation: "start",
        features: {
          progress: 0
        }
      });
      const targetObject = new MediaObject({
        objectId: "goal",
        domain: "demo",
        representation: "goal",
        features: {
          progress: 9
        }
      });

      const plan = converter.findLowestCostChain(sourceObject, targetObject);

      assert.equal(plan.steps.length, 9);
      assert.equal(plan.steps[0].transformationName, "step_1");
      assert.equal(plan.steps[8].transformationName, "step_9");
      assert.equal(plan.totalCost, 9);
    }
  },
  {
    name: "HTTP API exposes a working planning endpoint",
    async run() {
      const server = createApp();
      await new Promise((resolve) => server.listen(0, resolve));
      const { port } = server.address();

      try {
        const response = await fetch(`http://127.0.0.1:${port}/api/plan`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            sourceObjectId: "o1",
            targetObjectId: "o2"
          })
        });
        const payload = await response.json();

        assert.equal(response.status, 200);
        assert.equal(payload.plan.steps[0].transformationName, "nonuniform_scaling");
        assert.equal(payload.plan.steps[1].transformationName, "paint");
        assert.equal(payload.plan.steps[2].transformationName, "nonuniform_scaling");
        assert.equal(payload.plan.candidatePlans.length, 2);
      } finally {
        await new Promise((resolve) => server.close(resolve));
      }
    }
  }
];

let failed = 0;

for (const current of tests) {
  try {
    await current.run();
    console.log(`ok - ${current.name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${current.name}`);
    console.error(error);
  }
}

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log(`\n${tests.length} tests passed.`);
}
