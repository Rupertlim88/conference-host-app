import Link from "next/link";
import { Shell } from "@/views/shell";

export default function NotFound() {
  return (
    <Shell owner={false} current={null}>
      <section className="ticket">
        <h1>Not found</h1>
        <p className="sub-info">AMS&apos;s published programme holds nothing at this address.</p>
        <p className="hot-line">
          <Link prefetch={false} href="/">Conferences and Symposia ›</Link> <Link prefetch={false} href="/calendar">Meeting Calendar ›</Link>
        </p>
      </section>
    </Shell>
  );
}
