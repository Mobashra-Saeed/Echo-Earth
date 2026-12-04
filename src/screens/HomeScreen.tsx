import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { generateScenarios } from "../lib/api";
import { ArrowRight, Globe, Sparkles, Loader2 } from "lucide-react";

export default function HomeScreen() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [value, setValue] = useState(state.decision);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const decision = value.trim();
    if (!decision) return;

    dispatch({ type: "SET_DECISION", decision });
    dispatch({ type: "START_GENERATION" });

    try {
      const scenarios = await generateScenarios(decision);
      dispatch({ type: "GENERATION_SUCCESS", scenarios });
      navigate("/select");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      dispatch({ type: "GENERATION_FAILURE", error: msg });
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-16">
      <div className="w-full max-w-2xl mx-auto text-center">
        {/* Logo area */}
        <div className="mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/12 mb-5 ring-1 ring-primary/20 shadow-sm">
            <Globe size={32} className="text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
            EchoEarth <span className="text-primary">AI</span>
          </h1>
          {/* Decorative lines below heading */}
          <div className="heading-lines-stacked">
            <span />
            <span />
          </div>
          <p className="text-muted text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Explore how critical decisions ripple through society.
            Get multi-perspective foresight from the voice of citizens,
            government, business, and science.
          </p>
        </div>

        {/* Input card */}
        <div className="card p-6 sm:p-8 shadow-md">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="decision"
                className="block text-sm font-semibold text-foreground text-left"
              >
                What decision needs to be made?
              </label>
              <div className="relative">
                <textarea
                  id="decision"
                  rows={3}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. Should we build a new desalination plant to address water scarcity?"
                  className="input-field resize-none"
                  disabled={state.generating}
                  aria-label="Describe the decision you want to explore"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={state.generating || !value.trim()}
              className="btn-primary w-full"
              title={!value.trim() ? "Type a decision first" : "Generate AI-powered future scenarios"}
              aria-label="Explore future scenarios based on your decision"
            >
              {state.generating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Generating futures...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Explore Futures
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Error message */}
        {state.error && (
          <div className="mt-5 bg-destructive/10 border border-destructive/30 rounded-xl px-5 py-3.5 text-sm text-destructive animate-fade-in">
            {state.error}
          </div>
        )}

        {/* Trust hint */}
        <p className="mt-8 text-xs text-muted/50">
          A thinking tool, not a prediction &middot; Every perspective is AI-generated
        </p>
      </div>
    </div>
  );
}