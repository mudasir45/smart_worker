import { redirect } from "next/navigation";

/** Legacy URL: forwards query string to `/search`. */
export default async function FindWorkersRedirect({ searchParams }) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) q.append(key, v);
    } else {
      q.set(key, value);
    }
  }
  const s = q.toString();
  redirect(s ? `/search?${s}` : "/search");
}
