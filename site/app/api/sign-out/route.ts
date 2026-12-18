import { getHostServer } from "@repo/host-backend";

// Signing out, from the frame's form: the backend ends the session and sends the browser to the sign-in page.
export function POST(req: Request) {
  return getHostServer().handleSignOut(req);
}
