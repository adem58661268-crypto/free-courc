import type { ChapterIcon } from "../store/types";

export function IconView({ icon, className = "" }: { icon: ChapterIcon; className?: string }) {
  const size = icon.size || 48;
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-md ${className}`}
      style={{ width: size, height: size, background: icon.kind === "emoji" ? icon.color : "transparent" }}
    >
      {icon.kind === "image" && icon.value ? (
        <img src={icon.value} alt="" className="h-full w-full object-cover" />
      ) : (
        <span style={{ fontSize: size * 0.5 }}>{icon.value || "📘"}</span>
      )}
    </span>
  );
}

export function Logo({ kind, value, size = 40 }: { kind: "emoji" | "image"; value: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[color:var(--brand)] to-[color:var(--brand-dark)] shadow-md"
      style={{ width: size, height: size }}
    >
      {kind === "image" && value ? (
        <img src={value} alt="" className="h-full w-full object-cover" />
      ) : (
        <span style={{ fontSize: size * 0.5 }}>{value || "▶️"}</span>
      )}
    </span>
  );
}
