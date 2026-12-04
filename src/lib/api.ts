import { supabase } from "./supabase";
import type { Scenario, PersonaType } from "../types";

export async function generateScenarios(
  decision: string
): Promise<Scenario[]> {
  const { data, error } = await supabase.functions.invoke(
    "generate-scenarios",
    { body: { decision } }
  );

  if (error) {
    const msg =
      error instanceof Error ? error.message : "AI service unavailable";
    throw new Error(msg);
  }

  if (!data?.scenarios || !Array.isArray(data.scenarios)) {
    throw new Error(
      data?.error || "The AI service is temporarily unavailable. Please wait a moment and try again."
    );
  }

  return data.scenarios as Scenario[];
}

export async function chatWithPersona(opts: {
  decision: string;
  scenario: Scenario;
  persona: PersonaType;
  question: string;
  history: { role: string; content: string }[];
  onDelta: (text: string) => void;
}): Promise<void> {
  const { decision, scenario, persona, question, history, onDelta } = opts;

  const { error: invokeError, response } = await supabase.functions.invoke(
    "chat-persona",
    { body: { decision, scenario, persona, question, history } }
  );

  if (invokeError) {
    throw new Error(
      invokeError instanceof Error
        ? invokeError.message
        : "AI service unavailable"
    );
  }

  if (!response || !response.ok) {
    let msg = "AI service unavailable";
    try {
      const err = await response?.json();
      msg = err.error || msg;
    } catch {}
    throw new Error(msg);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response stream");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const event of events) {
      for (const line of event.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        const payload = line.slice(6).trim();
        if (payload === "[DONE]") continue;
        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) onDelta(delta);
        } catch {
          // skip unparseable chunks
        }
      }
    }
  }
}

export async function regenerateScenario(opts: {
  decision: string;
  scenario: Scenario;
  editedAssumptionIndex: number;
  newAssumptionText: string;
  swap?: boolean;
}): Promise<Scenario> {
  const { decision, scenario, editedAssumptionIndex, newAssumptionText, swap } = opts;

  const { data, error } = await supabase.functions.invoke(
    "regenerate-scenario",
    { body: { decision, scenario, editedAssumptionIndex, newAssumptionText, swap } }
  );

  if (error) {
    const msg =
      error instanceof Error ? error.message : "AI service unavailable";
    throw new Error(msg);
  }

  if (!data?.scenario) {
    throw new Error(
      data?.error || "The AI service is temporarily unavailable. Please wait a moment and try again."
    );
  }

  return data.scenario as Scenario;
}