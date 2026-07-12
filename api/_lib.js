// Shared helpers for the Vercel serverless functions (api/*).
// The core logic lives in lib/genie-agent.js and takes `env` explicitly;
// on Vercel that env is process.env.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function applyCors(res) {
  for (const [k, v] of Object.entries(CORS)) res.setHeader(k, v);
}

// Vercel parses JSON bodies automatically when Content-Type is set, but not
// always (raw invocations, missing header). Normalise both cases.
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

// Wrap a core call in the POST-only + CORS + error envelope the frontend expects.
// handler: (body, env) => Promise<result>
function handle(handler) {
  return async (req, res) => {
    applyCors(res);
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method !== "POST") {
      return res.status(405).json({ error: "POST only." });
    }
    try {
      const body = await readBody(req);
      const out = await handler(body, process.env);
      return res.status(200).json(out);
    } catch (e) {
      const msg = e && e.message === "__bad__" ? e.detail : null;
      if (!msg) console.error(e); // only log real failures, not validation
      return res
        .status(msg ? 400 : 500)
        .json({ error: msg ?? "The lamp is cold. Try again." });
    }
  };
}

// Throw a 400 with a specific message from inside a handler.
function bad(detail) {
  const e = new Error("__bad__");
  e.detail = detail;
  throw e;
}

export { handle, bad };
