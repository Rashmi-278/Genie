// Local verify harness for the Vercel api/*.js handlers.
//
//   node hermes-verify-server.mjs   ->  http://localhost:8791
//
// The api/*.js handlers are written for Vercel's (req, res) shape — they call
// res.status(code).json(obj) and res.status(204).end(). Node's raw http
// ServerResponse has neither, so we shim a Vercel-like surface onto it here.
// Env comes from .dev.vars so the harness talks to the same Convex/Hermes/Trello
// as production.
import http from "node:http";
import { readFileSync } from "node:fs";

import signup from "./api/signup.js";
import wish from "./api/wish.js";
import answer from "./api/answer.js";
import checkin from "./api/checkin.js";

// --- load .dev.vars into process.env (KEY=value, # comments, no export) ---
try {
  for (const line of readFileSync("./.dev.vars", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch {
  console.warn("no .dev.vars found — relying on ambient env");
}

const routes = {
  "/api/signup": signup,
  "/api/wish": wish,
  "/api/answer": answer,
  "/api/checkin": checkin,
};

// Give the raw Node response the small slice of the Vercel res API the
// handlers use: status().json() and status().end().
function vercelRes(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(obj));
    return res;
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];

  const handler = routes[path];
  if (handler) return handler(req, vercelRes(res));

  if (path === "/" || path === "/index.html") {
    res.setHeader("Content-Type", "text/html");
    return res.end(readFileSync("./index.html", "utf8"));
  }

  res.statusCode = 404;
  res.end("nope");
});

server.listen(8791, () =>
  console.log("READY on http://localhost:8791  (routes: %s)", Object.keys(routes).join(", "))
);
