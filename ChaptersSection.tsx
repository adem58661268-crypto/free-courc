import { useState } from "react";
import type { ChapterIcon } from "../store/types";
import { IconView } from "../components/IconView";
import { fileToDataUrl, pickImageFile } from "../utils/image";
import { Btn, TextInput } from "./ui";

const EMOJI_PRESETS = ["📘", "🎬", "🧠", "🖱️", "⏱️", "📱", "🎥", "💬", "⚙️", "🔍", "🎯", "🚀", "⚠️", "💰", "👑", "📅", "🏆", "⭐", "🔥", "📈", "🎓", "💡"];
const COLOR_PRESETS = ["#dbeafe", "#cffafe", "#dcfce7", "#fef9c3", "#fee2e2", "#fae8ff", "#f1f5f9", "#1e293b", "#2563eb", "#0891b2"];

export function IconPicker({ icon, onChange }: { icon: ChapterIcon; onChange: (i: ChapterIcon) => void }) {
  const [tab, setTab] = useState<"emoji" | "upload" | "url">(icon.kind === "image" ? "url" : "emoji");

  const upload = () =>
    pickImageFile(async (file) => {
      const dataUrl = await fileToDataUrl(file, 256, 0.85);
      onChange({ ...icon, kind: "image", value: dataUrl });
    });

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-4 flex items-center gap-4">
        <IconView icon={icon} />
        <div className="text-sm text-slate-500">معاينة الأيقونة</div>
      </div>

      <div className="mb-3 flex gap-1.5">
        {[
          ["emoji", "😀 إيموجي"],
          ["upload", "📤 رفع"],
          ["url", "🔗 رابط"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === id ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "emoji" && (
        <div className="flex flex-wrap gap-1.5">
          {EMOJI_PRESETS.map((e) => (
            <button
              key={e}
              onClick={() => onChange({ ...icon, kind: "emoji", value: e })}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border text-lg transition ${
                icon.kind === "emoji" && icon.value === e ? "border-[color:var(--brand)] bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              {e}
            </button>
          ))}
          <TextInput
            value={icon.kind === "emoji" ? icon.value : ""}
            onChange={(e) => onChange({ ...icon, kind: "emoji", value: e.target.value })}
            placeholder="أو الصق إيموجي"
            className="!w-28 text-center"
          />
        </div>
      )}

      {tab === "upload" && <Btn variant="soft" onClick={upload}>📤 رفع أيقونة من الجهاز</Btn>}

      {tab === "url" && (
        <TextInput
          value={icon.kind === "image" ? icon.value : ""}
          onChange={(e) => onChange({ ...icon, kind: "image", value: e.target.value })}
          placeholder="https://example.com/icon.png"
        />
      )}

      {/* Color + size (for emoji icons) */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 text-xs font-bold text-slate-600">لون الخلفية</div>
          <div className="flex flex-wrap items-center gap-1.5">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => onChange({ ...icon, color: c })}
                className={`h-7 w-7 rounded-lg border-2 ${icon.color === c ? "border-slate-800" : "border-white"}`}
                style={{ background: c }}
              />
            ))}
            <input
              type="color"
              value={icon.color}
              onChange={(e) => onChange({ ...icon, color: e.target.value })}
              className="h-7 w-9 cursor-pointer rounded border border-slate-200"
            />
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-xs font-bold text-slate-600">الحجم: {icon.size}px</div>
          <input
            type="range"
            min={32}
            max={80}
            value={icon.size}
            onChange={(e) => onChange({ ...icon, size: Number(e.target.value) })}
            className="w-full accent-[color:var(--brand)]"
          />
        </div>
      </div>
    </div>
  );
}
