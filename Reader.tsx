import type { Block, Align, ImageWidth } from "../store/types";
import { getYouTubeEmbedUrl } from "../utils/youtube";

function InlineText({ text }: { text: string }) {
  // Bold text wrapped in (parentheses) for emphasis highlighting
  const parts = text.split(/(\([^)]*\))/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("(") && part.endsWith(")") ? (
          <strong key={i} className="font-bold text-[color:var(--brand)]">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

const alignClass: Record<Align, string> = {
  right: "text-right mr-0 ml-auto",
  center: "text-center mx-auto",
  left: "text-left ml-0 mr-auto",
};

const imgWidthClass: Record<ImageWidth, string> = {
  small: "max-w-[240px]",
  medium: "max-w-[440px]",
  large: "max-w-[680px]",
  full: "max-w-full w-full",
};

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="course-prose space-y-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return (
              <p key={i} className={`text-[15px] leading-loose text-slate-700 ${block.align ? alignClass[block.align] : ""}`}>
                <InlineText text={block.text} />
              </p>
            );

          case "h": {
            const lvl = block.level || 2;
            const sizes = { 1: "text-3xl", 2: "text-xl", 3: "text-lg" } as const;
            return (
              <h3
                key={i}
                className={`font-display mt-10 mb-1 flex items-center gap-3 font-extrabold text-slate-900 ${sizes[lvl]} ${
                  block.align ? alignClass[block.align] : ""
                }`}
              >
                <span className="inline-block h-7 w-1.5 rounded-full bg-gradient-to-b from-[color:var(--brand)] to-[color:var(--brand-dark)]" />
                {block.text}
              </h3>
            );
          }

          case "list":
            return (
              <ul key={i} className="space-y-2.5 pr-1">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 text-[15px] leading-relaxed text-slate-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--brand)]" />
                    <span><InlineText text={item} /></span>
                  </li>
                ))}
              </ul>
            );

          case "olist":
            return (
              <ol key={i} className="space-y-3">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 text-[15px] leading-relaxed text-slate-700">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[color:var(--brand)] to-[color:var(--brand-dark)] text-xs font-bold text-white shadow-sm">
                      {j + 1}
                    </span>
                    <span className="pt-0.5"><InlineText text={item} /></span>
                  </li>
                ))}
              </ol>
            );

          case "table":
            return (
              <div key={i} className="my-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full border-collapse text-right text-sm">
                  <thead>
                    <tr className="bg-gradient-to-l from-[color:var(--brand-dark)] to-[color:var(--brand)] text-white">
                      {block.headers.map((h, j) => (
                        <th key={j} className="px-4 py-3.5 font-bold whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, j) => (
                      <tr key={j} className={j % 2 ? "bg-slate-50" : "bg-white"}>
                        {row.map((cell, k) => (
                          <td key={k} className={`border-t border-slate-100 px-4 py-3 text-slate-700 ${k === 0 ? "font-semibold text-slate-900" : ""}`}>
                            <InlineText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "tip":
            return (
              <div key={i} className="my-5 flex gap-3 rounded-2xl border-r-4 border-emerald-500 bg-emerald-50 p-4">
                <span className="text-xl">💡</span>
                <div>
                  <div className="mb-1 text-xs font-bold text-emerald-700">نصيحة احترافية</div>
                  <p className="text-[14.5px] leading-relaxed text-emerald-900"><InlineText text={block.text} /></p>
                </div>
              </div>
            );

          case "warning":
            return (
              <div key={i} className="my-5 flex gap-3 rounded-2xl border-r-4 border-amber-500 bg-amber-50 p-4">
                <span className="text-xl">⚠️</span>
                <div>
                  <div className="mb-1 text-xs font-bold text-amber-700">تحذير / خطأ شائع</div>
                  <p className="text-[14.5px] leading-relaxed text-amber-900"><InlineText text={block.text} /></p>
                </div>
              </div>
            );

          case "secret":
            return (
              <div key={i} className="my-5 flex gap-3 rounded-2xl border-r-4 border-[color:var(--brand)] bg-blue-50 p-4">
                <span className="text-xl">🔑</span>
                <div>
                  <div className="mb-1 text-xs font-bold text-[color:var(--brand)]">سرّ احترافي</div>
                  <p className="text-[14.5px] font-medium leading-relaxed text-slate-800"><InlineText text={block.text} /></p>
                </div>
              </div>
            );

          case "example":
            return (
              <div key={i} className="my-5 rounded-2xl border border-cyan-200 bg-cyan-50/60 p-4">
                <div className="mb-1 flex items-center gap-2 text-xs font-bold text-cyan-700">
                  <span>📌</span> {block.title || "مثال عملي"}
                </div>
                <p className="text-[14.5px] leading-relaxed text-cyan-950"><InlineText text={block.text} /></p>
              </div>
            );

          case "quote":
            return (
              <blockquote key={i} className="font-serif-ar my-7 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-center text-lg font-bold leading-loose text-white shadow-lg">
                <span className="text-cyan-300">❝ </span>
                {block.text}
                <span className="text-cyan-300"> ❞</span>
              </blockquote>
            );

          // ---------- NEW BLOCKS ----------
          case "image": {
            if (!block.src) return null;
            const wrap = `${imgWidthClass[block.width || "large"]} ${alignClass[block.align || "center"]}`;
            const img = (
              <img
                src={block.src}
                alt={block.caption || ""}
                className="w-full rounded-2xl border border-slate-200 object-cover shadow-sm"
              />
            );
            return (
              <figure key={i} className={`my-6 ${wrap}`}>
                {block.href ? (
                  <a href={block.href} target="_blank" rel="noreferrer">{img}</a>
                ) : (
                  img
                )}
                {block.caption && (
                  <figcaption className="mt-2 text-center text-xs text-slate-400">{block.caption}</figcaption>
                )}
              </figure>
            );
          }

          case "video": {
            const embed = getYouTubeEmbedUrl(block.url);
            if (!embed) return null;
            return (
              <figure key={i} className="my-6">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-lg">
                  <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src={embed}
                      title={block.caption || "video"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
                {block.caption && (
                  <figcaption className="mt-2 text-center text-xs text-slate-400">{block.caption}</figcaption>
                )}
              </figure>
            );
          }

          case "button": {
            const styles: Record<string, string> = {
              primary: "bg-[color:var(--brand)] text-white hover:opacity-90 shadow-md",
              dark: "bg-slate-900 text-white hover:bg-slate-800",
              outline: "border-2 border-[color:var(--brand)] text-[color:var(--brand)] hover:bg-blue-50",
              soft: "bg-blue-50 text-[color:var(--brand)] hover:bg-blue-100",
            };
            return (
              <div key={i} className={`my-5 ${block.align === "center" ? "text-center" : block.align === "left" ? "text-left" : "text-right"}`}>
                <a
                  href={block.url || "#"}
                  target={block.newTab === false ? "_self" : "_blank"}
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-extrabold transition ${styles[block.style || "primary"]}`}
                >
                  {block.label || "زر"} ←
                </a>
              </div>
            );
          }

          case "link":
            return (
              <p key={i} className="my-2 text-[15px]">
                <a href={block.url || "#"} target="_blank" rel="noreferrer" className="font-bold text-[color:var(--brand)] underline underline-offset-4 hover:opacity-80">
                  🔗 {block.label || block.url}
                </a>
              </p>
            );

          case "divider":
            return <hr key={i} className="my-7 border-t-2 border-dashed border-slate-200" />;

          case "spacer": {
            const h = { sm: "h-4", md: "h-8", lg: "h-16" }[block.size || "md"];
            return <div key={i} className={h} />;
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
