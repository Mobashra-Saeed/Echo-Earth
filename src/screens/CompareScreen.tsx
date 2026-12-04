import { useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { CONFIDENCE_COLORS, CONFIDENCE_BADGE } from "../types";
import { ArrowRight, Columns } from "lucide-react";

export default function CompareScreen() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  if (state.scenarios.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-14">
        <p className="text-muted/70">No scenarios to compare.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 pt-20 pb-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <span className="text-xs font-medium text-primary/80 uppercase tracking-wider">
            Side-by-Side Comparison
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-1">
            Compare All Futures
          </h2>
          <p className="text-sm text-muted/85 mt-1 max-w-2xl">
            See how each scenario stacks up. Compare their narratives,
            assumptions, and confidence to choose which one to explore deeper.
          </p>
        </div>

        {/* Decision reminder */}
        <div className="bg-card/60 border border-border/50 rounded-xl px-4 py-3 mb-8">
          <span className="text-xs text-muted/70 uppercase tracking-wider">Your decision</span>
          <p className="text-sm text-foreground/95 mt-0.5">{state.decision}</p>
        </div>

        {/* Comparison cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {state.scenarios.map((scenario, index) => (
            <div
              key={scenario.id}
              className={`border-l-4 ${CONFIDENCE_COLORS[scenario.confidenceLabel]} bg-card border border-border/50 rounded-xl overflow-hidden flex flex-col`}
            >
              {/* Card header */}
              <div className="p-5 pb-3 border-b border-border/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted">
                      {index + 1}
                    </span>
                    <h3 className="font-semibold text-foreground text-sm leading-tight">
                      {scenario.title}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap ml-2 ${CONFIDENCE_BADGE[scenario.confidenceLabel]}`}
                  >
                    {scenario.confidenceLabel}
                  </span>
                </div>
              </div>

              {/* Narrative */}
              <div className="p-5 pb-3 flex-1">
                <span className="text-[10px] uppercase tracking-wider text-muted/60 font-medium">
                  Narrative
                </span>
                <p className="text-sm text-muted/80 leading-relaxed mt-1">
                  {scenario.narrative}
                </p>
              </div>

              {/* Assumptions */}
              <div className="px-5 pb-3">
                <span className="text-[10px] uppercase tracking-wider text-muted/60 font-medium">
                  Core Assumptions
                </span>
                <ul className="mt-1 space-y-1">
                  {scenario.assumptions.map((assumption, ai) => (
                    <li
                      key={ai}
                      className="text-xs text-muted/70 pl-3 border-l border-border/40 leading-relaxed"
                    >
                      {assumption}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Comparison highlights */}
              <div className="px-5 pb-4 mt-auto">
                <span className="text-[10px] uppercase tracking-wider text-muted/60 font-medium">
                  Key Trait
                </span>
                <p className="text-xs text-muted/80 mt-0.5 italic">
                  {scenario.confidenceLabel === "optimistic"
                    ? "Favorable conditions and positive outcomes"
                    : scenario.confidenceLabel === "contested"
                    ? "Mixed results with competing forces"
                    : "Challenging conditions and negative outcomes"}
                </p>
              </div>

              {/* Explore button */}
              <button
                onClick={() => {
                  dispatch({ type: "SELECT_SCENARIO", id: scenario.id });
                  navigate("/chat");
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-muted/30 hover:bg-primary/10 border-t border-border/30 text-primary text-xs font-semibold transition-colors duration-150 cursor-pointer"
                title={`Explore the "${scenario.title}" scenario in detail`}
                aria-label={`Explore scenario: ${scenario.title}`}
              >
                <span>Explore this future</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* Bottom actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2.5 rounded-xl border border-border text-muted/70 hover:text-foreground hover:bg-muted text-sm font-medium transition-colors cursor-pointer"
            title="Go back to the start and try a new decision"
            aria-label="Start over with a new decision"
          >
            Start over
          </button>
          <button
            onClick={() => navigate("/compare")}
            disabled
            className="px-5 py-2.5 rounded-xl bg-primary/20 text-primary/50 text-sm font-medium cursor-not-allowed"
            title="You are already on the comparison page"
            aria-label="Already comparing all futures"
          >
            <span className="flex items-center gap-2">
              <Columns size={16} />
              Comparing all futures
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}