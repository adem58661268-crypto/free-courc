import { useState } from "react";
import { useSite } from "../store/SiteContext";
import { Btn } from "./ui";
import { MediaUploadButton } from "./sections/MediaSection";

/** Inline picker to choose an image from the media library (or none). */
export function MediaPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { data, mediaUrl } = useSite();
  const [open, setOpen] = useState(false);
  const current = mediaUrl(value);

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {current ? (
            <img src={current} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-slate-400">لا توجد صورة</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Btn variant="soft" onClick={() => setOpen((o) => !o)}>
            🖼 اختيار من المكتبة
          </Btn>
          {value && (
            <Btn variant="danger" onClick={() => onChange("")}>
              إزالة الصورة
            </Btn>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">مكتبة الصور</span>
            <MediaUploadButton
              onUploaded={(id) => {
                onChange(id);
                setOpen(false);
              }}
            />
          </div>
          {data.media.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-400">لا توجد صور بعد. ارفع صورة من زر الأعلى.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {data.media.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onChange(m.id);
                    setOpen(false);
                  }}
                  className={`overflow-hidden rounded-lg border-2 transition ${
                    value === m.id ? "border-blue-500 ring-2 ring-blue-100" : "border-transparent hover:border-blue-300"
                  }`}
                  title={m.name}
                >
                  <img src={m.dataUrl} alt={m.name} className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
