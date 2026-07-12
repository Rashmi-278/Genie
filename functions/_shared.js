// Shared response helpers for the Genie Pages Functions.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });

// Error shape the frontend expects: { error: "..." }.
export const bad = (message, status = 400) => json({ error: message }, status);

// CORS preflight for the browser.
export const preflight = () => new Response(null, { status: 204, headers: CORS });
