import { PlannerStudio } from "./features/planner/PlannerStudio.jsx";
import { usePlannerDemoState } from "./hooks/usePlannerDemoState.js";

export default function App() {
  const state = usePlannerDemoState();

  return (
    <div className="app-shell">
      {state.error ? <div className="alert-box compact">{state.error}</div> : null}

      <PlannerStudio state={state} />
    </div>
  );
}
