import { Suspense } from "react";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
import { SignupForm } from "@/components/auth/signup-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Sign up",
};

function SignupFallback() {
  return (
    <div className="flex justify-center py-16">
      <Spinner className="h-8 w-8 text-[#1e40af]" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <AuthPageLayout
      title="Create account"
      subtitle="Join WorkerBook to list your services, set pricing in PKR, and manage bookings from one place."
    >
      <Suspense fallback={<SignupFallback />}>
        <SignupForm />
      </Suspense>
    </AuthPageLayout>
  );
}
