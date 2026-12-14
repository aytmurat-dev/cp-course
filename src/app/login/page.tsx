import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/next-path";
import { ContactLink } from "@/components/contact-link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Kirish" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeNextPath((await searchParams).next);
  const user = await getCurrentUser();
  if (user) redirect(next ?? (user.role === "admin" ? "/admin" : "/topics"));

  return (
    <>
      <Header user={null} hideLogin />
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <h1 className="text-center text-3xl font-extrabold">
            <span className="text-gradient">Kirish</span>
          </h1>
          <p className="mt-2 text-center text-sm text-muted">
            Login va parolni kurs administratoridan oling.
          </p>
          <LoginForm next={next ?? undefined} />
          <p className="mt-4 text-center text-sm text-muted">
            Parolni unutdingizmi? <ContactLink>Administratorga yozing</ContactLink> — u yangi parol beradi.
          </p>
          <p className="mt-2 text-center text-sm">
            <Link href="/privacy" className="text-muted underline hover:text-fg">
              Maxfiylik
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
