import Link from "next/link";
import { Header } from "@/components/header";
import { ContactLink } from "@/components/contact-link";
import { site } from "@/config";
import { getVisitor } from "@/lib/auth";
import { getCachedProblemCount, getCourse, getCourseTopics } from "@/lib/content";
import { logError } from "@/lib/log";

const STEPS = [
  {
    title: "Mavzuni o'qing",
    text: "Har bir mavzuda qisqa nazariya, misollar va C++ dagi tayyor kod bor.",
  },
  {
    title: "Masalalarni yeching",
    text: "Masalalar Codeforces, AtCoder va Kep.uz'dan saralangan — o'sha saytlarda yechasiz.",
  },
  {
    title: "Natija o'zi yoziladi",
    text: "Handle'laringizni ulasangiz, yechgan masalalaringiz kursda avtomatik belgilanadi.",
  },
];

export default async function Home() {
  const user = await getVisitor();
  const parts = getCourse();
  const chapterCount = parts.reduce((n, p) => n + p.chapters.length, 0);
  const topicCount = getCourseTopics().filter((t) => t.content).length;
  const problemCount = await getCachedProblemCount().catch((e) => logError("home.problem_count", e));

  return (
    <>
      <Header user={user} />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4">
        <section className="py-20 text-center sm:py-28">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-muted">Competitive Programming</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
            <span className="text-gradient">{site.name}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
            Algoritmlar va ma&apos;lumotlar tuzilmalarini noldan o&apos;rganing: tartibli mavzular, tushunarli
            tushuntirishlar va har bir mavzu bo&apos;yicha saralangan masalalar.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href={user ? "/topics" : "/login"}
              className="rounded-lg bg-gradient-to-r from-accent to-accent-2 px-6 py-3 font-bold text-[#0b0b12] hover:brightness-110"
            >
              {user ? "Kursga o'tish" : "Kirish"}
            </Link>
          </div>
          <dl className="mx-auto mt-14 flex max-w-md justify-around gap-4">
            <Stat label="bo'lim" value={chapterCount} />
            <Stat label="mavzu" value={topicCount} />
            {problemCount !== undefined && <Stat label="masala" value={problemCount} />}
          </dl>
        </section>

        <section className="grid gap-4 pb-20 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.title} className="card p-5">
              <div className="text-sm font-extrabold text-accent">0{i + 1}</div>
              <h2 className="mt-2 text-lg font-bold">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </section>

      </main>
      <footer className="mx-auto w-full max-w-5xl space-y-2 border-t border-line px-4 py-8 text-center text-sm text-faint">
        <p>
          Ro&apos;yxatdan o&apos;tish faqat <ContactLink>administrator</ContactLink> orqali.{" "}
          <Link href="/privacy" className="underline hover:text-fg">
            Maxfiylik
          </Link>
        </p>
        <p>
          © {new Date().getFullYear()} {site.author}
        </p>
      </footer>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-extrabold">{value}</dd>
    </div>
  );
}
