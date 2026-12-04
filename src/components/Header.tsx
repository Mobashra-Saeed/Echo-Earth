import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { Globe, ChevronLeft, Columns, Sparkles, Sun, Moon } from "lucide-react";

export default function Header() {
  const { state, dispatch } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const goHome = () => {
    dispatch({ type: "GO_HOME" });
    navigate("/");
  };

  const isChat = location.pathname === "/chat";
  const isCompare = location.pathname === "/compare";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {location.pathname !== "/" && (
            <button
              onClick={goHome}
              className="btn-ghost p-1.5 rounded-lg"
              aria-label="Go back to home screen"
              title="Go back home"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <button
            onClick={goHome}
            className="flex items-center gap-2 group"
            aria-label="EchoEarth AI home"
            title="Go to home page"
          >
            <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 transition-colors duration-200">
              <Globe size={16} className="text-primary" />
            </div>
            <span className="font-semibold text-foreground text-sm tracking-tight">
              EchoEarth <span className="text-primary">AI</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isChat && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted/80 bg-surface px-3 py-1.5 rounded-full border border-border/50">
              <Sparkles size={12} />
              <span>Multi-perspective</span>
            </div>
          )}
          {isCompare && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-primary/80 bg-primary/8 px-3 py-1.5 rounded-full border border-primary/20">
              <Columns size={12} />
              <span>Side-by-Side</span>
            </div>
          )}

          <button
            onClick={() => dispatch({ type: "TOGGLE_THEME" })}
            className="btn-ghost p-2 rounded-lg"
            aria-label={state.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={state.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {state.theme === "dark" ? (
              <Sun size={18} className="text-muted hover:text-foreground transition-colors" />
            ) : (
              <Moon size={18} className="text-muted hover:text-foreground transition-colors" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}