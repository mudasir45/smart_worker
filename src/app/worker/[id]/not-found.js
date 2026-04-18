import Link from "next/link";
import { Container } from "@/components/ui/container";

export default function WorkerNotFound() {
  return (
    <main className="flex flex-1 flex-col bg-[#f8fafc] py-16">
      <Container className="max-w-lg text-center">
        <h1 className="text-2xl font-bold text-[#0f172a]">Worker not found</h1>
        <p className="mt-3 text-[#64748b]">
          This profile does not exist or may have been removed.
        </p>
        <Link
          href="/search"
          className="mt-8 inline-flex rounded-xl bg-[#f97316] px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
        >
          Back to search
        </Link>
      </Container>
    </main>
  );
}
