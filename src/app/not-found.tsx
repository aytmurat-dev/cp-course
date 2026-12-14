import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { getVisitor } from "@/lib/auth";

export const metadata: Metadata = { title: "Sahifa topilmadi" };

// getVisitor() sahifani dinamik qiladi — aks holda CSP nonce'i bo'lmaydi va skriptlar bloklanadi.
export default async function NotFound() {
  return (
    <>
      <Header user={await getVisitor()} />
      <main id="main" className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <p className="text-6xl font-extrabold" aria-hidden>
          <span className="text-gradient">404</span>
        </p>
        <h1 className="text-xl font-bold">Sahifa topilmadi</h1>
        <Link href="/" className="font-semibold text-accent hover:underline">
          Bosh sahifaga qaytish
        </Link>
      </main>
    </>
  );
}
