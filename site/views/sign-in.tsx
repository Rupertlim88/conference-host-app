"use client";
// A visitor who has not signed in gets the site's own sign-in page, in the site's look.
import { useState } from "react";

/** Starts Google sign-in at the host app's sign-in, coming back to `next`. Gives the address the host app says to go
 *  to, or null when sign-in cannot start. */
export async function startSignIn(next: string, fetcher: typeof fetch = fetch): Promise<string | null> {
  try {
    const response = await fetcher("/api/auth/sign-in/social", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        provider: "google",
        callbackURL: next,
        errorCallbackURL: `/sign-in?error=1&next=${encodeURIComponent(next)}`,
      }),
    });
    if (!response.ok) return null;
    const body: unknown = await response.json().catch(() => null);
    return body !== null && typeof body === "object" && "url" in body && typeof body.url === "string" ? body.url : null;
  } catch {
    return null;
  }
}

/** The sign-in page: the meeting, who may sign in, and one button for Google sign-in. */
export function SignInPanel({ next, failed, googleReady }: { next: string; failed: boolean; googleReady: boolean }) {
  const [cannot, setCannot] = useState(!googleReady);
  const [busy, setBusy] = useState(false);
  async function signIn() {
    setBusy(true);
    setCannot(false);
    const to = await startSignIn(next);
    if (to) window.location.assign(to);
    else {
      setCannot(true);
      setBusy(false);
    }
  }
  return (
    <main className="sign-in">
      <section className="ticket">
        <p className="eb">107th AMS Annual Meeting · Denver</p>
        <h1>AMS 2027 programme</h1>
        <p className="sub-info">Tue 5 – Thu 14 Jan 2027</p>
      </section>
      <div className="sign-in-body">
        <h2>Sign in to see the programme</h2>
        <p>Anyone with a Google account may sign in. The programme is AMS&apos;s public one, and the matches come from the conference API.</p>
        {failed && <p className="alert" role="alert">That sign-in did not finish. Try again.</p>}
        <button type="button" className="primary" onClick={signIn} disabled={busy}>
          Sign in with Google
        </button>
        {cannot && (
          <p className="alert" role="alert">
            Sign-in could not start. Try again in a moment.
          </p>
        )}
      </div>
    </main>
  );
}
