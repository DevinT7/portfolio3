// One-time helper: gets a Spotify refresh token for the music section on /about.
//
// 1. Create an app at https://developer.spotify.com/dashboard with redirect URI
//    http://127.0.0.1:8888/callback, and put its SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local.
// 2. Run: node --env-file=.env.local scripts/spotify-auth.mjs
// 3. Open the printed link, approve, and copy the printed SPOTIFY_REFRESH_TOKEN into .env.local and Vercel.
//
// Asks only for read access to your top tracks.
import http from "node:http";
import crypto from "node:crypto";

const ID = process.env.SPOTIFY_CLIENT_ID;
const SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT = "http://127.0.0.1:8888/callback";
if (!ID || !SECRET) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local first.");
  process.exit(1);
}

const state = crypto.randomBytes(12).toString("hex");
const url = new URL("https://accounts.spotify.com/authorize");
url.search = new URLSearchParams({ response_type: "code", client_id: ID, scope: "user-top-read", redirect_uri: REDIRECT, state }).toString();

const server = http.createServer(async (req, res) => {
  const q = new URL(req.url, REDIRECT).searchParams;
  if (!req.url.startsWith("/callback")) return res.writeHead(404).end();
  if (q.get("state") !== state || !q.get("code")) {
    res.writeHead(400).end("Authorization failed. Run the script again.");
    return;
  }
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${ID}:${SECRET}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: REDIRECT }),
  });
  const body = await r.json();
  if (!r.ok || !body.refresh_token) {
    res.writeHead(500).end("Token exchange failed; see the terminal.");
    console.error(body);
  } else {
    res.end("Done. You can close this tab and go back to the terminal.");
    console.log(`\nAdd this to .env.local and to Vercel:\n\nSPOTIFY_REFRESH_TOKEN=${body.refresh_token}\n`);
  }
  server.close();
});

server.listen(8888, "127.0.0.1", () => console.log(`Open this link and approve:\n\n${url}\n`));
