const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "POST, OPTIONS" };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const key = Deno.env.get("AIMLAPI_API_KEY");
  if (!key) return new Response(JSON.stringify({ error: "no key" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const res = await fetch("https://api.aimlapi.com/v1/models", {
    headers: { "Authorization": `Bearer ${key}` }
  });

  const data = await res.json();
  const models = (data.data || []).map((m: any) => m.id);
  return new Response(JSON.stringify({ models, active: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
});