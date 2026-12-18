import { getHostServer } from "@repo/host-backend";

// The site's requests. Asking the matching API for a talk's matches gives it up to 10 seconds.
export const maxDuration = 60;

const handler = (req: Request) => getHostServer().handleTrpc(req);

export { handler as GET, handler as POST };
