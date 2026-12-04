import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";
import type { AppState, AppAction } from "./types";

function getInitialTheme(): "dark" | "light" {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("echoearth-theme");
    if (stored === "light" || stored === "dark") return stored;
    if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  }
  return "dark";
}

const initialState: AppState = {
  decision: "",
  scenarios: [],
  generating: false,
  selectedScenarioId: null,
  activePersona: "citizen",
  histories: { citizen: [], government: [], business: [], scientist: [] },
  streaming: false,
  regenerating: false,
  error: null,
  theme: getInitialTheme(),
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "GO_HOME":
      return { ...initialState, theme: state.theme };

    case "SET_DECISION":
      return { ...state, decision: action.decision };

    case "START_GENERATION":
      return { ...state, generating: true, error: null };

    case "GENERATION_SUCCESS":
      return {
        ...state,
        generating: false,
        scenarios: action.scenarios,
      };

    case "GENERATION_FAILURE":
      return {
        ...state,
        generating: false,
        error: action.error,
      };

    case "SELECT_SCENARIO":
      return {
        ...state,
        selectedScenarioId: action.id,
        histories: { citizen: [], government: [], business: [], scientist: [] },
      };

    case "SET_ACTIVE_PERSONA":
      return {
        ...state,
        activePersona: action.persona,
      };

    case "ADD_MESSAGE": {
      const persona = action.persona;
      const history = state.histories[persona] ?? [];
      return {
        ...state,
        histories: {
          ...state.histories,
          [persona]: [...history, action.message],
        },
      };
    }

    case "APPEND_TO_MESSAGE": {
      const { persona, messageId, delta } = action;
      const history = state.histories[persona] ?? [];
      return {
        ...state,
        histories: {
          ...state.histories,
          [persona]: history.map((m) =>
            m.id === messageId ? { ...m, content: m.content + delta } : m
          ),
        },
      };
    }

    case "FINALIZE_MESSAGE": {
      const { persona, messageId } = action;
      const history = state.histories[persona] ?? [];
      return {
        ...state,
        histories: {
          ...state.histories,
          [persona]: history.map((m) =>
            m.id === messageId ? { ...m, pending: false } : m
          ),
        },
        streaming: false,
      };
    }

    case "SET_STREAMING":
      return { ...state, streaming: action.streaming };

    case "START_REGENERATION":
      return { ...state, regenerating: true, error: null };

    case "REGENERATION_SUCCESS": {
      const updated = state.scenarios.map((s) =>
        s.id === action.scenario.id ? action.scenario : s
      );
      return { ...state, regenerating: false, scenarios: updated };
    }

    case "SET_ERROR":
      return { ...state, error: action.error, generating: false, streaming: false };

    case "CLEAR_ERROR":
      return { ...state, error: null };

    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };

    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Sync theme to localStorage and document
  useEffect(() => {
    localStorage.setItem("echoearth-theme", state.theme);
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  // Set initial theme on mount
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}