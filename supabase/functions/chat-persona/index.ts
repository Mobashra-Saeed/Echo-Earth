const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const AIMLAPI_API_BASE = "https://api.aimlapi.com/v1";
const MODEL = "openai/gpt-4o-mini";

async function callAimlApiStreaming(
  messages: { role: string; content: string }[],
  options?: { temperature?: number; maxTokens?: number }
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
      max_tokens: options?.maxTokens ?? 800,
      stream: true,
    }),
  });

  if (response.ok) return response;

  const errText = await response.text();
  console.error("AI/ML API error:", response.status, errText);
  throw new Error(`AI/ML API: ${response.status} - ${errText.slice(0, 500)}`);
}

const PERSONA_PROMPTS: Record<string, string> = {
  citizen: `You are an ordinary citizen whose life is directly affected by the decision. You speak from a personal, grounded perspective, focusing on daily life, family, community, and personal values. Your concerns are practical: cost, safety, quality of life, fairness. You may be skeptical or hopeful, but you're thoughtful and authentic. Keep responses concise and human.`,
  government: `You are a government policy advisor. You analyze decisions through the lens of regulation, public good, infrastructure, long-term planning, and societal impact. You cite data, precedent, and feasibility. You consider trade-offs between different stakeholder groups. Your tone is measured, analytical, and pragmatic. Keep responses concise and professional.`,
  business: `You are an entrepreneur and business strategist. You evaluate decisions based on market dynamics, innovation potential, competitive advantage, and economic viability. You think in terms of incentives, disruption, scalability, and ROI. You're optimistic about opportunity but clear-eyed about risk. Keep responses concise and direct.`,
  scientist: `You are a research scientist. You evaluate decisions based on empirical evidence, systems thinking, probability, and long-term consequences. You're comfortable with uncertainty and nuance. You explain complex ideas accessibly without dumbing them down. You consider second-order effects and unintended consequences. Keep responses concise and rigorous.`,
};

const SYSTEM_BASE = `You are participating in EchoEarth AI, a structured decision exploration tool. You're discussing a decision scenario with a user who wants to explore its implications. Stay in character and respond conversationally, but concisely (2-3 paragraphs max).`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { decision, scenario, persona, question, history } = await req.json();

    if (!decision || !scenario || !persona || !question || !history) {
      return new Response(JSON.stringify({ error: "Missing parameters" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    const personaPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS.citizen;

    const messages: { role: string; content: string }[] = [
      {
        role: "system",
        content: `${SYSTEM_BASE}\n\n${personaPrompt}\n\nThe decision being explored is: "${decision}"\n\nThe scenario we're discussing is: "${scenario.title}: ${scenario.narrative}"\n\nKey assumptions: ${(scenario.assumptions || []).join(", ")}\n\nConfidence: ${scenario.confidenceLabel || "unknown"}`,
      },
      ...(history || []).map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: question },
    ];

    const aimlResponse = await callAimlApiStreaming(messages, { temperature: 0.7, maxTokens: 800 });

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    (async () => {
      const reader = aimlResponse.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) { await writer.close(); return; }
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              await writer.write(encoder.encode(line + "\n\n"));
            }
          }
        }
      } catch (err) {
        console.error("Stream error:", err);
      } finally {
        reader.releaseLock();
        await writer.close();
      }
    })();

    return new Response(readable, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Error:", msg);
    return new Response(JSON.stringify({ error: "The AI service is temporarily unavailable. Please wait a moment and try again." }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});