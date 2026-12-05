/**
 * Proxies chat completions to an OpenAI-compatible API (default: xAI)
 * so the browser never sees the key. Set XAI_API_KEY in the Netlify
 * site environment. Optional XAI_API_BASE overrides the default base.
 */
const DEFAULT_BASE = "https://api.x.ai/v1";
const DEFAULT_MODEL = "grok-3-mini";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "method_not_allowed" }),
    };
  }

  const key = process.env.XAI_API_KEY;
  if (!key) {
    return {
      statusCode: 501,
      headers: corsHeaders,
      body: JSON.stringify({ error: "not_configured" }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (err) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "bad_request" }),
    };
  }

  const apiBase = String(payload.api_base || process.env.XAI_API_BASE || DEFAULT_BASE)
    .trim()
    .replace(/\/$/, "");
  const body = {
    model: payload.model || DEFAULT_MODEL,
    messages: Array.isArray(payload.messages) ? payload.messages : [],
    temperature: typeof payload.temperature === "number" ? payload.temperature : 0.3,
  };

  try {
    const res = await fetch(apiBase + "/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    return {
      statusCode: res.status,
      headers: corsHeaders,
      body: text || JSON.stringify({ error: "empty_upstream" }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: "upstream_unavailable" }),
    };
  }
};
