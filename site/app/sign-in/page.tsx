import { getHostServer } from "@repo/host-backend";
import { redirect } from "next/navigation";

import { firstParam, safeNext, signedIn } from "@/views/guest";
import { SignInPanel } from "@/views/sign-in";

export const metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> };

export default async function SignInPage({ searchParams }: Props) {
  const query = await searchParams;
  const next = safeNext(firstParam(query.next));
  if (await signedIn()) redirect(next);
  return <SignInPanel next={next} failed={Boolean(firstParam(query.error))} googleReady={getHostServer().config.google !== null} />;
}
