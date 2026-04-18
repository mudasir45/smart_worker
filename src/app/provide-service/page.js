import { redirect } from "next/navigation";

export const metadata = {
  title: "Provide service",
};

export default function ProvideServicePage() {
  redirect("/join");
}
