const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors },
  });
}

const SYSTEM = `You are AUTOMODO FLOW, a practical business operations copilot.
Help users handle business enquiries, draft replies, plan follow-ups, and design repeatable workflows.
Be concise, specific, commercially sensible, and honest. Never claim to have sent messages, changed records, or executed external actions.
Do not invent facts. If key information is missing, state assumptions or ask one focused question.
Return plain text with clear headings or bullets where useful.`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, product: "AUTOMODO FLOW", aiConfigured: Boolean(env.GROQ_API_KEY) });
    }
    if (url.pathname !== "/api/ai") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ error: "Use POST for AI requests." }, 405);
    if (!env.GROQ_API_KEY) return json({ error: "AI is not configured yet. Add GROQ_API_KEY as a Worker secret." }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON body." }, 400); }
    const allowed = new Set(["reply", "workflow", "followup", "enquiry"]);
    const task = String(body.task || "");
    if (!allowed.has(task)) return json({ error: "Unsupported task." }, 400);

    const payload = {
      reply: `Draft a reply using this information. Recipient: ${body.name || "there"}. Tone: ${body.tone || "professional"}. Business/context: ${body.context || "No context supplied"}. Purpose: ${body.purpose || "Respond helpfully"}. Give one ready-to-edit draft and do not add unsupported promises.`,
      workflow: `Design a practical automation workflow for this business process: ${body.context || ""}. Return: trigger, steps, decision rules, exception handling, human approval points, and a simple first version that can be run manually. Avoid assuming integrations exist.`,
      followup: `Create a follow-up plan for this enquiry. Contact: ${body.name || "Not specified"}. Last interaction/context: ${body.context || "Not supplied"}. Return next action, suggested timing, a short follow-up message, and a stop condition. Do not encourage spam.`,
      enquiry: `Analyse this business enquiry: ${body.context || ""}. Return a concise summary, intent, urgency (low/medium/high with reason), missing information, recommended next action, and a draft reply. Clearly label uncertain inferences.`,
    }[task];

    try {
      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: [{ role: "system", content: SYSTEM }, { role: "user", content: payload }],
          temperature: 0.35,
          max_tokens: 900,
        }),
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        return json({ error: result?.error?.message || "The AI provider returned an error. Check your API key and model settings." }, upstream.status === 429 ? 429 : 502);
      }
      const answer = result?.choices?.[0]?.message?.content;
      if (!answer) return json({ error: "The AI provider returned an empty response." }, 502);
      return json({ answer, model: env.GROQ_MODEL || "openai/gpt-oss-20b" });
    } catch (err) {
      return json({ error: "Could not reach the AI provider. Please try again." }, 502);
    }
  },
};
