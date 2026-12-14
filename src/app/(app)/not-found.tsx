import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-6xl font-extrabold" aria-hidden>
        <span className="text-gradient">404</span>
      </p>
      <h1 className="text-xl font-bold">Bunday sahifa yo&apos;q yoki u hali ochilmagan</h1>
      <Link href="/topics" className="font-semibold text-accent hover:underline">
        Mavzularga qaytish
      </Link>
    </div>
  );
}
