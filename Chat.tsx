import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import { Card, SectionTitle, Btn } from "../ui";

const MAX_DIM = 1600; // px — downscale large images to save storage
const JPEG_QUALITY = 0.82;

/** Read a file, downscale it, and return a data URL to keep localStorage small. */
function processImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const scale = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas error"));
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === "image/png";
        resolve(canvas.toDataURL(isPng ? "image/png" : "image/jpeg", JPEG_QUALITY));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Reusable upload button used in the media section and the picker. */
export function MediaUploadButton({ onUploaded }: { onUploaded?: (id: string) => void }) {
  const { mutate } = useSite();

  const handle = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = async () => {
      const files = Array.from(input.files || []);
      for (const file of files) {
        try {
          const dataUrl = await processImage(file);
          const id = uid("media");
          mutate((d) => {
            d.media.unshift({ id, name: file.name, dataUrl, createdAt: Date.now() });
          });
          onUploaded?.(id);
        } catch {
          alert(`تعذّر رفع الصورة: ${file.name}`);
        }
      }
    };
    input.click();
  };

  return (
    <Btn onClick={handle}>📤 رفع صور</Btn>
  );
}

export function MediaSection() {
  const { data, mutate } = useSite();

  return (
    <div className="space-y-6">
      <SectionTitle
        title="مكتبة الوسائط"
        desc="ارفع الصور من جهازك واستخدمها في أي مكان بالموقع."
        action={<MediaUploadButton />}
      />

      <Card>
        {data.media.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mb-3 text-5xl">🖼</div>
            <p className="text-slate-500">لا توجد صور بعد.</p>
            <p className="mt-1 text-sm text-slate-400">اضغط "رفع صور" لإضافة أول صورة من جهازك.</p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              عدد الصور: <span className="font-bold text-slate-700">{data.media.length}</span>
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {data.media.map((m) => (
                <div key={m.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <div className="aspect-square overflow-hidden">
                    <img src={m.dataUrl} alt={m.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2">
                    <span className="truncate text-xs text-slate-500" title={m.name}>
                      {m.name}
                    </span>
                    <Btn
                      variant="danger"
                      className="!px-2 !py-1.5 text-xs"
                      onClick={() => {
                        if (window.confirm("حذف هذه الصورة؟ ستختفي من أي مكان تستخدمها فيه."))
                          mutate((d) => {
                            d.media = d.media.filter((x) => x.id !== m.id);
                          });
                      }}
                    >
                      🗑
                    </Btn>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
