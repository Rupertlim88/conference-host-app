import { getHostServer } from "@repo/host-backend";

// The matches graph's requests. A pasted paper is read from PubMed, then the matching API is given up to 10 seconds.
export const maxDuration = 60;

const handler = (req: Request) => getHostServer().handleTrpc(req);

export { handler as GET, handler as POST };
