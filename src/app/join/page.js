import { redirect } from "next/navigation";
import { ProvideServiceForm } from "@/components/provider/provide-service-form";
import { getSession } from "@/lib/auth";
import { getWorkerProfileForUserId } from "@/lib/worker-for-user";

export const metadata = {
  title: "Join as Worker",
};

export default async function JoinPage() {
  const session = await getSession();
  if (session?.user?.id) {
    const profile = await getWorkerProfileForUserId(session.user.id);
    if (profile) {
      redirect("/");
    }
  }

  return <ProvideServiceForm joinMode />;
}
