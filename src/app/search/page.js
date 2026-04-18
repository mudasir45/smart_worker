import { Suspense } from "react";
import { WorkerSearchClient } from "@/components/search/worker-search-client";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Find Workers",
  description:
    "Search verified electricians, plumbers, carpenters, and mechanics on WorkerBook.",
};

function SearchFallback() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
      <Spinner className="h-8 w-8 text-[#1e40af]" />
      <p className="text-sm text-[#64748b]">Loading search…</p>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <WorkerSearchClient />
    </Suspense>
  );
}
