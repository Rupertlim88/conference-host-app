import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { SignInPanel, startSignIn } from "@/views/sign-in";

const words = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("the sign-in page", () => {
  test("names the meeting, says who may sign in, and offers Google sign-in", () => {
    const text = words(renderToStaticMarkup(<SignInPanel next="/" failed={false} googleReady />));
    expect(text).toContain("107th AMS Annual Meeting");
    expect(text).toContain("Anyone with a Google account may sign in.");
    expect(text).toContain("Sign in with Google");
    expect(text).not.toContain("did not finish");
  });

  test("says when a sign-in did not finish, or cannot start", () => {
    expect(words(renderToStaticMarkup(<SignInPanel next="/" failed googleReady />))).toContain("That sign-in did not finish. Try again.");
    expect(words(renderToStaticMarkup(<SignInPanel next="/" failed={false} googleReady={false} />))).toContain("Sign-in could not start.");
  });

  test("starts Google sign-in coming back to the page asked for, and gives where to go", async () => {
    const sent: RequestInit[] = [];
    const fetcher = (async (_url: string, init: RequestInit) => {
      sent.push(init);
      return new Response(JSON.stringify({ url: "https://accounts.google.com/o/oauth2/auth?x=1", redirect: true }), { status: 200 });
    }) as unknown as typeof fetch;
    expect(await startSignIn("/sessions/S3", fetcher)).toBe("https://accounts.google.com/o/oauth2/auth?x=1");
    expect(JSON.parse(String(sent[0]!.body))).toEqual({
      provider: "google",
      callbackURL: "/sessions/S3",
      errorCallbackURL: "/sign-in?error=1&next=%2Fsessions%2FS3",
    });
    const refused = (async () => new Response("no", { status: 500 })) as unknown as typeof fetch;
    expect(await startSignIn("/", refused)).toBeNull();
  });
});
