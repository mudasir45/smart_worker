import { getSession } from "@/lib/auth";
import { getWorkerProfileForUserId } from "@/lib/worker-for-user";

/**
 * Marketing / footer CTAs: guests and seekers without a profile → `/join`;
 * logged-in users who already registered a worker profile → `/dashboard`.
 */
export async function getWorkerAreaNav() {
  const session = await getSession();
  if (!session?.user?.id) {
    return { href: "/join", hasWorkerProfile: false };
  }
  const profile = await getWorkerProfileForUserId(session.user.id);
  return {
    href: profile ? "/dashboard" : "/join",
    hasWorkerProfile: !!profile,
  };
}
