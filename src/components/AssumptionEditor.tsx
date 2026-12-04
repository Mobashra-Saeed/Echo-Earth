import { useState, type FormEvent } from "react";
import { useApp } from "../store";
import { regenerateScenario } from "../lib/api";
import { RefreshCw, Loader2, X, ArrowLeftRight } from "lucide-react";

export default function AssumptionEditor() {
  const { state, dispatch } = useApp();
  const found = state.scenarios.find((s) => s.id === state.selectedScenarioId);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  if (!found) return null;
  const scenario = found;

  function startEdit(index: number) {
    setEditingIndex(index);
    setEditValue(scenario.assumptions[index]);
  }

  function cancelEdit() {
    setEditingIndex(null);
    setEditValue("");
  }

  async function handleRegenerate(e: FormEvent) {
    e.preventDefault();
    if (editingIndex === null) return;

    dispatch({ type: "START_REGENERATION" });
    try {
      const updated = await regenerateScenario({
        decision: state.decision,
        scenario,
        editedAssumptionIndex: editingIndex,
        newAssumptionText: editValue,
      });
      dispatch({ type: "REGENERATION_SUCCESS", scenario: updated });
      setEditingIndex(null);
      setEditValue("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      dispatch({ type: "SET_ERROR", error: msg });
    }
  }

  async function handleSwap(index: number) {
    if (state.regenerating) return;
    setEditingIndex(null);
    setEditValue("");
    dispatch({ type: "START_REGENERATION" });
    try {
      const updated = await regenerateScenario({
        decision: state.decision,
        scenario,
        editedAssumptionIndex: index,
        newAssumptionText: scenario.assumptions[index],
        swap: true,
      });
      dispatch({ type: "REGENERATION_SUCCESS", scenario: updated });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      dispatch({ type: "SET_ERROR", error: msg });
    }
  }

  return (
    <div className="bg-card/60 border border-border/50 rounded-xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted/70 uppercase tracking-wider">
          Core Assumptions
        </span>
        <span className="text-[10px] text-muted/60">
          {scenario.confidenceLabel}
        </span>
      </div>

      {scenario.assumptions.map((assumption, i) => (
        <div key={i}>
          {editingIndex === i ? (
            <form onSubmit={handleRegenerate} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="input-field flex-1 py-1.5 px-3 text-xs"
                  placeholder="Edit assumption..."
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={state.regenerating || !editValue.trim()}
                  className="btn-primary px-2.5 py-1.5"
                >
                  {state.regenerating ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <RefreshCw size={14} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="btn-ghost px-2 py-1.5"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-[10px] text-muted/60">
                Editing this assumption will regenerate the scenario's narrative.
              </p>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2 group/assumption">
              <button
                onClick={() => startEdit(i)}
                className="w-full text-left text-xs text-muted/80 hover:text-foreground pl-3 border-l border-border/40 py-1 transition-colors cursor-pointer"
                title="Edit this assumption"
              >
                {assumption}
              </button>
              <button
                type="button"
                onClick={() => handleSwap(i)}
                disabled={state.regenerating}
                aria-label="Swap this assumption"
                title="Swap this assumption"
                className="shrink-0 p-1 rounded-md text-muted/50 hover:text-primary hover:bg-surface/80 transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {state.regenerating ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <ArrowLeftRight size={13} />
                )}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}