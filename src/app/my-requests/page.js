import { redirect } from "next/navigation";
import { MyRequestsClient } from "@/components/requests/my-requests-client";
import { getSession } from "@/lib/auth";
import { getWorkerProfileForUserId } from "@/lib/worker-for-user";

export const metadata = {
  title: "My requests",
};

export default async function MyRequestsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getWorkerProfileForUserId(session.user.id);
  if (profile) {
    redirect("/dashboard");
  }

  return <MyRequestsClient />;
}
