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
  options?: { stream?: boolean; temperature?: number; maxTokens?: number }
): Promise<Response> {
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
      max_tokens: options?.maxTokens ?? 1500,
      stream: options?.stream ?? false,
    }),
  });

  if (response.ok) return response;

  const errText = await response.text();
  console.error("AI/ML API error:", response.status, errText);
  throw new Error(`AI/ML API: ${response.status} - ${errText.slice(0, 500)}`);
}

const SYSTEM_PROMPT = `You are EchoEarth AI, a decision-exploration assistant. Your role is to help users explore a decision they're facing by generating plausible future scenarios.

Given a decision a user describes, generate 3 distinct future scenarios. Each should be:
1. A short title (2-5 words)
2. A vivid narrative paragraph (60-100 words) describing a plausible future outcome
3. 2-4 key assumptions this scenario depends on
4. A confidenceLabel — one of: "optimistic", "contested", or "adversarial". Choose the label based on the scenario's tone and likelihood.

Return ONLY valid JSON in this exact structure:
{
  "scenarios": [
    {
      "id": "scenario-1",
      "title": "Short Title",
      "narrative": "A vivid paragraph...",
      "assumptions": ["Assumption 1", "Assumption 2", "Assumption 3"],
      "confidenceLabel": "optimistic"
    }
  ]
}

The scenarios should be diverse — covering optimistic, pessimistic, and surprising angles.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const { decision } = await req.json();

    if (!decision || typeof decision !== "string") {
      return jsonResponse({ error: "Please describe the decision you'd like to explore." }, 400);
    }

    const response = await callAimlApi([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `I want to explore this decision: "${decision}"` },
    ], { temperature: 0.8 });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) return jsonResponse({ error: "Empty response from AI" }, 502);

    let parsed;
    try {
      const cleaned = content
        .replace(/^\s*\`\`\`(?:json)?\s*/i, "")
        .replace(/\`\`\`\s*$/i, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return jsonResponse({ error: `Failed to parse AI response: ${content.slice(0, 300)}` }, 502);
    }

    return jsonResponse({ scenarios: parsed.scenarios || [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Error:", msg);
    return jsonResponse({ error: `Internal error: ${msg}` }, 500);
  }
});