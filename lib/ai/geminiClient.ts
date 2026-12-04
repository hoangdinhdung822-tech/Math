export interface GeminiCallOptions {
  apiKey: string;
  model: string;
  systemPrompt?: string;
  parts: Record<string, unknown>[];
  temperature?: number;
  maxOutputTokens?: number;
}

export interface GeminiCallResult {
  ok: boolean;
  text?: string;
  status?: number;
  errorMessage?: string;
}

function buildEndpoint(apiKey: string, model: string): string {
  const encodedModel = encodeURIComponent(model);
  const encodedKey = encodeURIComponent(apiKey);
  // Vertex AI Express Mode keys start with "AQ."
  if (apiKey.startsWith("AQ.")) {
    return `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodedModel}:generateContent?key=${encodedKey}`;
  }
  // Standard Google AI Studio keys (e.g. "AIza...")
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodedKey}`;
}

export async function callGemini(opts: GeminiCallOptions): Promise<GeminiCallResult> {
  const endpoint = buildEndpoint(opts.apiKey, opts.model);

  const payload: Record<string, unknown> = {
    contents: [{ role: "user", parts: opts.parts }],
    generationConfig: {
      temperature: opts.temperature ?? 0.25,
      maxOutputTokens: opts.maxOutputTokens ?? 2048,
    },
  };

  if (opts.systemPrompt) {
    payload.systemInstruction = { parts: [{ text: opts.systemPrompt }] };
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let detail = "";
    try {
      const errJson = await res.json();
      detail = errJson?.error?.message || "";
    } catch {
      detail = (await res.text()).slice(0, 200);
    }
    console.error("Gemini API error:", res.status, detail.slice(0, 300));
    return { ok: false, status: res.status, errorMessage: detail };
  }

  const json = await res.json();
  const text: string =
    json?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("") ?? "";

  return { ok: true, text };
}
