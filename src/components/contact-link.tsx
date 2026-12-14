import { site } from "@/config";

/** Administrator bilan aloqa havolasi; src/config.ts da telegram kiritilmagan bo'lsa — oddiy matn. */
export function ContactLink({ children }: { children: React.ReactNode }) {
  if (!site.telegram) return <>{children}</>;
  return (
    <a href={site.telegram} target="_blank" rel="noreferrer" className="font-semibold text-accent hover:underline">
      {children}
    </a>
  );
}
