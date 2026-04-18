import { Suspense } from "react";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
import { LoginForm } from "@/components/auth/login-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Sign in",
};

function LoginFallback() {
  return (
    <div className="flex justify-center py-16">
      <Spinner className="h-8 w-8 text-[#1e40af]" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthPageLayout
      title="Sign in"
      subtitle="Enter your email and password to access your account and provider tools."
    >
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </AuthPageLayout>
  );
}
