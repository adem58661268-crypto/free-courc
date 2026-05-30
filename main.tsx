import { Fragment } from "react";

const URL_RE = /(https?:\/\/[^\s]+)/g;

/** Renders text with auto-linked URLs. Inverts link color when on a colored bubble. */
export function RichText({ text, light = false }: { text: string; light?: boolean }) {
  const parts = text.split(URL_RE);
  return (
    <>
      {parts.map((part, i) => {
        if (part.match(URL_RE)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className={`break-all underline underline-offset-2 ${light ? "text-white" : "text-[color:var(--brand)]"} font-medium hover:opacity-80`}
            >
              {part}
            </a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
