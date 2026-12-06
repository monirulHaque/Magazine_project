// Nano Banana (Gemini image models) client. The key stays on the server: it is read
// from .env and never sent to the browser.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

async function call(model, body, key) {
  const r = await fetch(`${BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  const message = (json.error?.message || text.slice(0, 500)).split(key).join("<key>");
  return { ok: r.ok, status: r.status, json, message };
}

/**
 * @param {{prompt:string, model:string, aspectRatio?:string, imageSize?:string,
 *          refs?:{mimeType:string,data:string}[]}} opts  refs = base64 reference images
 * @returns {Promise<{images:{mimeType:string,buffer:Buffer}[], text:string, model:string}>}
 */
export async function generateImage({ prompt, model, aspectRatio, imageSize, refs = [] }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is missing. Add it to the .env file in the workspace root.");
  model = model || process.env.GEMINI_MODEL || "gemini-nano-banana-2.1";

  const parts = [...refs.map((r) => ({ inlineData: { mimeType: r.mimeType, data: r.data } })), { text: prompt }];
  const imageConfig = {};
  if (aspectRatio && aspectRatio !== "auto") imageConfig.aspectRatio = aspectRatio;
  if (imageSize) imageConfig.imageSize = imageSize;
  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig },
  };

  let res = await call(model, body, key);
  // Some models don't accept every option: retry once without the size.
  if (!res.ok && res.status === 400 && imageConfig.imageSize && /size/i.test(res.message)) {
    delete imageConfig.imageSize;
    res = await call(model, body, key);
  }
  if (!res.ok && res.status === 429 && /free_tier[\s\S]*limit: 0/i.test(res.message)) {
    throw new Error(
      "Your Gemini API key is on the free tier, which has no quota for image models. " +
        "Turn on billing for this key's project in Google AI Studio (aistudio.google.com → API keys → Set up billing), then try again."
    );
  }
  if (!res.ok) throw new Error(`Gemini (${model}) error ${res.status}: ${res.message}`);

  const images = [];
  let text = "";
  for (const c of res.json.candidates ?? []) {
    for (const p of c.content?.parts ?? []) {
      if (p.thought) continue; // interim "thinking" images
      const d = p.inlineData || p.inline_data;
      if (d?.data) images.push({ mimeType: d.mimeType || d.mime_type || "image/png", buffer: Buffer.from(d.data, "base64") });
      else if (p.text) text += p.text;
    }
  }
  if (!images.length) {
    const reason = res.json.candidates?.[0]?.finishReason || res.json.promptFeedback?.blockReason || "";
    throw new Error(`No image returned${reason ? ` (${reason})` : ""}${text ? `: ${text.slice(0, 300)}` : ""}`);
  }
  return { images, text, model };
}

export const extFor = (mime) => ({ "image/jpeg": ".jpg", "image/webp": ".webp", "image/png": ".png" })[mime] || ".png";
export const mimeFor = (file) =>
  ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".gif": "image/gif", ".avif": "image/avif" })[
    (file.match(/\.[a-z0-9]+$/i)?.[0] ?? "").toLowerCase()
  ] || "image/png";
