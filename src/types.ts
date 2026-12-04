import type { LucideIcon } from "lucide-react";
import { User, Landmark, Briefcase, FlaskConical } from "lucide-react";

export type PersonaType = "citizen" | "government" | "business" | "scientist";

export type ThemeMode = "dark" | "light";

export interface Scenario {
  id: string;
  title: string;
  narrative: string;
  assumptions: string[];
  confidenceLabel: "optimistic" | "contested" | "adversarial";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  persona: PersonaType;
  pending?: boolean;
}

export interface AppState {
  decision: string;
  scenarios: Scenario[];
  generating: boolean;
  selectedScenarioId: string | null;
  activePersona: PersonaType;
  histories: Record<PersonaType, ChatMessage[]>;
  streaming: boolean;
  regenerating: boolean;
  error: string | null;
  theme: ThemeMode;
}

export type AppAction =
  | { type: "GO_HOME" }
  | { type: "SET_DECISION"; decision: string }
  | { type: "START_GENERATION" }
  | { type: "GENERATION_SUCCESS"; scenarios: Scenario[] }
  | { type: "GENERATION_FAILURE"; error: string }
  | { type: "SELECT_SCENARIO"; id: string }
  | { type: "SET_ACTIVE_PERSONA"; persona: PersonaType }
  | { type: "ADD_MESSAGE"; persona: PersonaType; message: ChatMessage }
  | { type: "APPEND_TO_MESSAGE"; persona: PersonaType; messageId: string; delta: string }
  | { type: "FINALIZE_MESSAGE"; persona: PersonaType; messageId: string }
  | { type: "SET_STREAMING"; streaming: boolean }
  | { type: "START_REGENERATION" }
  | { type: "REGENERATION_SUCCESS"; scenario: Scenario }
  | { type: "SET_ERROR"; error: string | null }
  | { type: "CLEAR_ERROR" }
  | { type: "TOGGLE_THEME" };

export interface PersonaInfo {
  id: PersonaType;
  label: string;
  icon: LucideIcon;
  color: string;
}

export const PERSONAS: PersonaInfo[] = [
  { id: "citizen", label: "Citizen", icon: User, color: "text-sky-500" },
  { id: "government", label: "Government", icon: Landmark, color: "text-violet-500" },
  { id: "business", label: "Business", icon: Briefcase, color: "text-rose-500" },
  { id: "scientist", label: "Scientist", icon: FlaskConical, color: "text-cyan-500" },
];

export const CONFIDENCE_COLORS: Record<string, string> = {
  optimistic: "border-l-emerald-500 bg-emerald-500/8",
  contested: "border-l-amber-500 bg-amber-500/8",
  adversarial: "border-l-red-500 bg-red-500/8",
};

export const CONFIDENCE_BADGE: Record<string, string> = {
  optimistic: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  contested: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  adversarial: "bg-red-500/15 text-red-600 dark:text-red-300",
};