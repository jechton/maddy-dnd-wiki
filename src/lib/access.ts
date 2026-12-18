import { createRemoteJWKSet, jwtVerify } from "jose";

import { normalizeEmail } from "@/lib/email";

const TEAM = "https://kfkpnation.cloudflareaccess.com";
// Names this Access application. Not a secret: the signature is what proves a token is real.
const AUD = "e2f17e6ccd319ab52c5315e25d0f9ef60159f0711f13d3622535dbc2ddb366dc";

// Cloudflare's public signing keys. jose downloads and caches them.
const keys = createRemoteJWKSet(new URL(`${TEAM}/cdn-cgi/access/certs`));

// The signed-in person's email, or null when the token is missing or fake.
export async function emailFromRequest(request: Request): Promise<string | null> {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, keys, { issuer: TEAM, audience: AUD });
    return typeof payload.email === "string" ? normalizeEmail(payload.email) : null;
  } catch {
    return null; // bad signature, wrong app, expired
  }
}
