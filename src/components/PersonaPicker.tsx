import { PERSONAS } from "../types";
import { useApp } from "../store";

export default function PersonaPicker() {
  const { state, dispatch } = useApp();

  return (
    <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-none">
      {PERSONAS.map((p) => {
        const active = state.activePersona === p.id;
        const hasMessages = (state.histories[p.id]?.length ?? 0) > 0;
        const Icon = p.icon;
        return (
          <button
            key={p.id}
            onClick={() => dispatch({ type: "SET_ACTIVE_PERSONA", persona: p.id })}
            className={`persona-tab ${active ? "persona-tab-active" : "text-muted/80 hover:text-foreground"}`}
            title={`Switch to ${p.label} perspective`}
            aria-label={`Switch to ${p.label} perspective`}
          >
            <Icon size={15} className={active ? p.color : "text-muted/60"} />
            <span>{p.label}</span>
            {hasMessages && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
            )}
          </button>
        );
      })}
    </div>
  );
}