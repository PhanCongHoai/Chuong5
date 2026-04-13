import { startTransition, useState } from "react";

import { planTransformationChain } from "../api/demoApi.js";
import { parseCostDefinitions } from "../utils/dsl.js";
import {
  buildSourceObject,
  buildTargetObject,
  createSourceForm,
  createTargetForm
} from "../utils/objects.js";

export function usePlannerDemoState() {
  const [sourceForm, setSourceForm] = useState(createSourceForm());
  const [targetForm, setTargetForm] = useState(createTargetForm());
  const [transformationsText, setTransformationsText] = useState("");
  const [costsText, setCostsText] = useState("");
  const [plan, setPlan] = useState(null);
  const [resultView, setResultView] = useState("summary");
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function updateSource(field, value) {
    setSourceForm((current) => ({ ...current, [field]: value }));
  }

  function updateTarget(field, value) {
    setTargetForm((current) => ({ ...current, [field]: value }));
  }

  async function handleFindPlan() {
    setBusy(true);
    setError("");

    try {
      const payload = {
        sourceObject: buildSourceObject(sourceForm),
        targetObject: buildTargetObject(targetForm)
      };

      if (transformationsText.trim()) {
        payload.transformationsText = transformationsText;
      }
      if (costsText.trim()) {
        payload.costsText = costsText;
      }

      const data = await planTransformationChain(payload);
      startTransition(() => {
        setPlan(data.plan);
        setResultView("summary");
        setSelectedCandidateIndex(0);
      });
    } catch (planError) {
      setError(planError.message);
    } finally {
      setBusy(false);
    }
  }

  const sourcePreview = buildSourceObject(sourceForm);
  const targetPreview = buildTargetObject(targetForm);
  const costDefinitions = parseCostDefinitions(costsText);

  return {
    sourceForm,
    targetForm,
    transformationsText,
    costsText,
    plan,
    resultView,
    selectedCandidateIndex,
    error,
    busy,
    sourcePreview,
    targetPreview,
    costDefinitions,
    updateSource,
    updateTarget,
    setTransformationsText,
    setCostsText,
    setResultView,
    setSelectedCandidateIndex,
    handleFindPlan
  };
}
