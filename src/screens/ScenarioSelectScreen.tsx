import { useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { CONFIDENCE_COLORS, CONFIDENCE_BADGE } from "../types";
import { ArrowRight, Columns, Loader2 } from "lucide-react";

export default function ScenarioSelectScreen() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen px-4 pt-20 pb-16">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <span className="section-label">Step 2 of 3</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2 leading-tight">
            Choose a scenario
          </h2>
          <p className="text-sm text-muted mt-2 max-w-xl leading-relaxed">
            Based on your decision, here are three possible futures. Each is built on
            a different set of assumptions.
          </p>
        </div>

        {/* Decision reminder */}
        <div className="card px-5 py-4 mb-8 border-l-4 border-l-primary/50">
          <span className="section-label">Your decision</span>
          <p className="text-sm text-foreground font-medium mt-1">{state.decision}</p>
        </div>

        {/* Loading / Error states */}
        {state.generating && (
          <div className="flex flex-col items-center justify-center py-20 text-muted">
            <Loader2 size={36} className="animate-spin mb-4 text-primary" />
            <p className="text-sm font-medium">Generating three possible futures...</p>
            <p className="text-xs text-muted/60 mt-1">This may take up to 30 seconds</p>
          </div>
        )}

        {state.error && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl px-5 py-4 text-sm text-destructive">
            {state.error}
            <button
              onClick={() => {
                dispatch({ type: "CLEAR_ERROR" });
                navigate("/");
              }}
              className="block mt-2 underline underline-offset-2 hover:no-underline cursor-pointer font-medium"
            >
              Try again
            </button>
          </div>
        )}

        {/* Scenario cards */}
        {!state.generating && !state.error && (
          <div className="space-y-5">
            {state.scenarios.map((scenario, index) => (
              <button
                key={scenario.id}
                onClick={() => {
                  dispatch({ type: "SELECT_SCENARIO", id: scenario.id });
                  navigate("/chat");
                }}
                className={`w-full text-left border-l-4 ${CONFIDENCE_COLORS[scenario.confidenceLabel]} card p-6 card-hover cursor-pointer`}
                title={`Explore the "${scenario.title}" scenario in detail`}
                aria-label={`Select scenario: ${scenario.title}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-surface flex items-center justify-center text-xs font-bold text-muted">
                      {index + 1}
                    </span>
                    <h3 className="font-bold text-foreground text-base">
                      {scenario.title}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap ml-2 ${CONFIDENCE_BADGE[scenario.confidenceLabel]}`}
                  >
                    {scenario.confidenceLabel}
                  </span>
                </div>

                <p className="text-sm text-muted leading-relaxed line-clamp-3 mb-4">
                  {scenario.narrative}
                </p>

                <div className="space-y-1.5">
                  <span className="section-label">Core Assumptions</span>
                  {scenario.assumptions.map((assumption, ai) => (
                    <p
                      key={ai}
                      className="text-xs text-muted/80 pl-3 border-l-2 border-border/60 py-0.5 leading-relaxed"
                    >
                      {assumption}
                    </p>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 mt-4 text-primary text-sm font-semibold group">
                  <span>Explore this future</span>
                  <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}

            {/* Compare all button */}
            {state.scenarios.length > 1 && (
              <div className="pt-3">
                <button
                  onClick={() => navigate("/compare")}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border-2 border-dashed border-border bg-transparent hover:bg-surface hover:border-primary/40 text-muted hover:text-primary text-sm font-medium transition-all duration-150 cursor-pointer"
                  title="View all scenarios side by side"
                  aria-label="Compare all futures side by side"
                >
                  <Columns size={16} />
                  <span>Compare all futures side-by-side</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}

            {state.scenarios.length === 0 && (
              <div className="text-center py-20 text-muted">
                <p className="text-sm">No scenarios generated yet.</p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-3 text-primary text-sm underline underline-offset-2 hover:no-underline cursor-pointer font-medium"
                >
                  Go back and try again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}