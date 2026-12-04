const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const AIMLAPI_API_BASE = "https://api.aimlapi.com/v1";
const MODEL = "openai/gpt-4o-mini";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function callAimlApi(
  messages: { role: string; content: string }[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<{ content: string }> {
  const apiKey = Deno.env.get("AIMLAPI_API_KEY");
  if (!apiKey) throw new Error("AIMLAPI_API_KEY not configured");

  const response = await fetch(`${AIMLAPI_API_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 1000,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("AI/ML API error:", response.status, errText);
    throw new Error(`AI/ML API: ${response.status} - ${errText.slice(0, 500)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from AI/ML API");
  return { content };
}

const SYSTEM_PROMPT = `You are EchoEarth AI, a decision-exploration assistant. Your role is to help a user refine a future scenario by incorporating their edits to the assumptions.

The user previously generated a scenario about a decision they're facing. Now they have edited one or more of the assumptions. Regenerate the scenario's narrative and confidence level based on the edited assumptions.

Return ONLY valid JSON:
{
  "narrative": "Updated narrative (60-100 words)...",
  "assumptions": ["Updated Assumption 1", "Updated Assumption 2"],
  "confidenceLabel": "optimistic"
}

confidenceLabel must be one of: "optimistic", "contested", or "adversarial". Keep the same scenario title. The assumptions array must reflect the user's edits.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const { decision, scenario, editedAssumptionIndex, newAssumptionText, swap } = await req.json();

    if (!decision || !scenario || editedAssumptionIndex === undefined) {
      return jsonResponse({ error: "Missing required fields" }, 400);
    }

    if (swap === true && newAssumptionText) {
      return jsonResponse({ error: "Cannot swap and edit at the same time" }, 400);
    }

    const updatedAssumptions = [...(scenario.assumptions || [])];
    if (editedAssumptionIndex >= updatedAssumptions.length) {
      return jsonResponse({ error: "Assumption index out of range" }, 400);
    }

    const assumptionsText = updatedAssumptions
      .map((a: string, i: number) => `  ${i + 1}. ${a}`)
      .join("\n");

    const userMessage = swap === true
      ? `Decision: "${decision}"\n\nScenario title: "${scenario.title}"\n\nOriginal narrative: "${scenario.narrative}"\n\nCurrent assumptions:\n${assumptionsText}\n\nThe user wants to SWAP assumption ${editedAssumptionIndex + 1} ("${updatedAssumptions[editedAssumptionIndex]}") for a new, distinct alternative assumption. Propose a different assumption — it should be plausible, meaningfully different from the original, and consistent with the decision context.\n\nReturn the FULL assumptions list with the swapped assumption at position ${editedAssumptionIndex + 1}, and regenerate the narrative and confidenceLabel to reflect the new assumption.`
      : `Decision: "${decision}"\n\nScenario title: "${scenario.title}"\n\nOriginal narrative: "${scenario.narrative}"\n\nUpdated assumptions:\n${assumptionsText}\n\nPlease regenerate the narrative and confidenceLabel for this scenario based on the updated assumptions. Return the full assumptions list (including the edits).`;

    const { content } = await callAimlApi([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ], { temperature: 0.7, maxTokens: 1000 });

    let parsed;
    try {
      const cleaned = content
        .replace(/^\s*\`\`\`(?:json)?\s*/i, "")
        .replace(/\`\`\`\s*$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch {
      return jsonResponse({ error: "Failed to parse AI response" }, 502);
    }

    return jsonResponse({
      scenario: {
        id: scenario.id,
        title: scenario.title,
        narrative: parsed.narrative || scenario.narrative,
        assumptions: parsed.assumptions || updatedAssumptions,
        confidenceLabel: parsed.confidenceLabel || scenario.confidenceLabel,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Error:", msg);
    return jsonResponse({ error: "The AI service is temporarily unavailable. Please wait a moment and try again." }, 500);
  }
});