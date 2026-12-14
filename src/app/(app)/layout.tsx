import type { Metadata } from "next";
import { Header } from "@/components/header";
import { requireUser } from "@/lib/auth";

// Login ortidagi sahifalar qidiruv tizimlariga kerak emas.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
    </>
  );
}
