import type { AstroCookies } from "astro";

// A one-time message for the next page ("Saved."). It rides in a short cookie, and
// Base.astro shows it once and deletes it, so a reload doesn't repeat it.
export const notify = (cookies: AstroCookies, message: string) =>
  cookies.set("notice", message, { path: "/", maxAge: 60, httpOnly: true, sameSite: "lax" });
