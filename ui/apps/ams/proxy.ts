import type { NextRequest } from "next/server";

import { graphOnly } from "@/shared/graph-only";

// Every request passes the check that, on the demo, lets only the matches graph through.
export function proxy(request: NextRequest) {
  return graphOnly(request);
}
