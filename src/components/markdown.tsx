import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkCallouts from "@/lib/remark-callouts";
import { CodeBlock } from "./code-block";

// Kontent va bazadagi tarjimalardagi HTML: faqat xavfsiz teglar (script, style, on*, javascript: olib tashlanadi).
// KaTeX va highlight.js sanitizatsiyadan KEYIN ishlaydi — ularning chiqishi ishonchli.
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [["className", /^language-./, "math-inline", "math-display"] as [string, RegExp, string, string]],
    blockquote: [...(defaultSchema.attributes?.blockquote ?? []), ["className", "callout", /^callout-/] as [string, string, RegExp]],
    p: [["className", "callout-title"] as [string, string]],
  },
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-cp">
      {/* Funksiya sifatida chaqiriladi: natija — tayyor daraxt, uni keshlash mumkin (topics/[slug]/page.tsx). */}
      {ReactMarkdown({
        children,
        remarkPlugins: [remarkGfm, remarkMath, remarkCallouts],
        // rehype-raw — matndagi HTML (masalan <details>) uchun.
        rehypePlugins: [rehypeRaw, [rehypeSanitize, schema], rehypeKatex, [rehypeHighlight, { detect: false, ignoreMissing: true }]],
        components: {
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="table-wrap" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
        },
      })}
    </div>
  );
}
