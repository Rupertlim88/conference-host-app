// A visitor who has not signed in gets the graph's own sign-in page, in the graph's look.

// startSignIn also runs in the browser, inlined in the page, so it uses only its arguments and the browser's own names.

/** Starts Google sign-in at the host app's sign-in, coming back to the graph. Gives the address the host app says to
 *  go to, or null when sign-in cannot start. */
export async function startSignIn(fetcher = fetch) {
  try {
    const response = await fetcher("/api/auth/sign-in/social", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: "/graph", errorCallbackURL: "/graph?error=1" }),
    });
    if (!response.ok) return null;
    const body = await response.json().catch(() => null);
    return body !== null && typeof body === "object" && typeof body.url === "string" ? body.url : null;
  } catch {
    return null;
  }
}

/** The sign-in page: the graph's header and look, and one button for Google sign-in. */
export function signInPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matches graph</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
:root { --bg: #0d1117; --panel: #151b24; --border: #263040; --text: #e3e8ef; --muted: #8b97a8; --accent: #7cc4ff; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--bg); color: var(--text); font: 14px/1.5 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif; }
body { display: flex; flex-direction: column; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 16px; background: var(--panel); border-bottom: 1px solid var(--border); }
header h1 { margin: 0; font-size: 15px; font-weight: 600; }
.badge { padding: 2px 8px; border: 1px solid var(--border); border-radius: 999px; font-size: 12px; color: var(--muted); }
main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px 16px; text-align: center; }
main h2 { margin: 0; font-size: 20px; font-weight: 600; }
main p { margin: 0; max-width: 360px; color: var(--muted); }
.alert { color: #ffb4a8; }
.alert[hidden] { display: none; }
button { margin-top: 8px; padding: 10px 16px; font: inherit; font-weight: 600; color: var(--bg); background: var(--accent); border: 1px solid var(--accent); border-radius: 6px; cursor: pointer; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
</head>
<body>
<header>
<h1>Matches graph</h1>
<span class="badge">Public data only</span>
</header>
<main>
<h2>Sign in to see the matches graph</h2>
<p>Anyone with a Google account may sign in.</p>
<p class="alert" id="unfinished" role="alert" hidden>That sign-in did not finish. Try again.</p>
<button type="button" id="sign-in">Sign in with Google</button>
<p class="alert" id="cannot" role="alert" hidden>Sign-in could not start. Try again in a moment.</p>
</main>
<script>
${startSignIn}
document.getElementById("unfinished").hidden = new URLSearchParams(location.search).get("error") === null;
document.getElementById("sign-in").addEventListener("click", async () => {
  document.getElementById("cannot").hidden = true;
  const next = await startSignIn();
  if (next) location.assign(next);
  else document.getElementById("cannot").hidden = false;
});
</script>
</body>
</html>
`;
}
