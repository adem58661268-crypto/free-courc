import type { Block, BlockType, Align } from "../store/types";
import { Btn, TextInput, TextArea, StringListEditor, OrderControls } from "./ui";
import { fileToDataUrl, pickImageFile } from "../utils/image";
import { getYouTubeThumb } from "../utils/youtube";

const BLOCK_LABELS: Record<BlockType, string> = {
  p: "📄 فقرة",
  h: "🔹 عنوان",
  list: "• قائمة",
  olist: "1. قائمة مرقّمة",
  table: "▦ جدول",
  tip: "💡 نصيحة",
  warning: "⚠️ تنبيه",
  secret: "🔑 سرّ",
  example: "📌 مثال",
  quote: "❝ اقتباس",
  image: "🖼 صورة",
  video: "▶️ فيديو",
  button: "🔘 زر/رابط",
  link: "🔗 رابط نصي",
  divider: "─ فاصل",
  spacer: "␣ مسافة",
};

// grouped for the add menu
const BLOCK_GROUPS: { label: string; types: BlockType[] }[] = [
  { label: "نص", types: ["p", "h", "list", "olist", "quote", "table"] },
  { label: "وسائط", types: ["image", "video"] },
  { label: "روابط", types: ["button", "link"] },
  { label: "تنبيهات", types: ["tip", "warning", "secret", "example"] },
  { label: "تخطيط", types: ["divider", "spacer"] },
];

function emptyBlock(type: BlockType): Block {
  switch (type) {
    case "list":
    case "olist":
      return { type, items: [""] };
    case "table":
      return { type, headers: ["العمود 1", "العمود 2"], rows: [["", ""]] };
    case "example":
      return { type, title: "", text: "" };
    case "image":
      return { type, src: "", width: "large", align: "center", caption: "" };
    case "video":
      return { type, url: "", caption: "" };
    case "button":
      return { type, label: "اضغط هنا", url: "", style: "primary", align: "right", newTab: true };
    case "link":
      return { type, label: "", url: "" };
    case "divider":
      return { type };
    case "spacer":
      return { type, size: "md" };
    case "h":
      return { type, text: "", level: 2 };
    default:
      return { type, text: "" } as Block;
  }
}

export function BlockEditor({ blocks, onChange }: { blocks: Block[]; onChange: (b: Block[]) => void }) {
  const update = (i: number, b: Block) => {
    const copy = [...blocks];
    copy[i] = b;
    onChange(copy);
  };
  const remove = (i: number) => onChange(blocks.filter((_, j) => j !== i));
  const duplicate = (i: number) => {
    const copy = [...blocks];
    copy.splice(i + 1, 0, structuredClone(blocks[i]));
    onChange(copy);
  };
  const moveTo = (from: number, to: number) => {
    if (to < 0 || to >= blocks.length) return;
    const copy = [...blocks];
    const [m] = copy.splice(from, 1);
    copy.splice(to, 0, m);
    onChange(copy);
  };
  const add = (type: BlockType) => onChange([...blocks, emptyBlock(type)]);

  return (
    <div className="space-y-3">
      {blocks.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-400">
          لا يوجد محتوى بعد. أضف كتلة من الأسفل لبدء بناء الدرس.
        </p>
      )}

      {blocks.map((block, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-3 transition">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <OrderControls index={i} total={blocks.length} onMove={moveTo} />
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[color:var(--brand)]">
                {BLOCK_LABELS[block.type]}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => duplicate(i)} className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100" title="نسخ">⧉</button>
              <button onClick={() => remove(i)} className="rounded-md px-2 py-1 text-red-500 hover:bg-red-50" title="حذف">🗑</button>
            </div>
          </div>
          <BlockFields block={block} onChange={(b) => update(i, b)} />
        </div>
      ))}

      {/* Add menu */}
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3">
        <div className="mb-2 text-xs font-bold text-slate-500">+ إضافة كتلة محتوى</div>
        <div className="space-y-2">
          {BLOCK_GROUPS.map((g) => (
            <div key={g.label} className="flex flex-wrap items-center gap-2">
              <span className="w-14 text-[11px] font-bold text-slate-400">{g.label}:</span>
              {g.types.map((t) => (
                <button
                  key={t}
                  onClick={() => add(t)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[color:var(--brand)] hover:bg-blue-50 hover:text-[color:var(--brand)]"
                >
                  {BLOCK_LABELS[t]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AlignButtons({ value, onChange }: { value?: Align; onChange: (a: Align) => void }) {
  const opts: [Align, string][] = [["right", "يمين"], ["center", "وسط"], ["left", "يسار"]];
  return (
    <div className="flex gap-1">
      {opts.map(([a, label]) => (
        <button
          key={a}
          onClick={() => onChange(a)}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            (value || "right") === a ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function BlockFields({ block, onChange }: { block: Block; onChange: (b: Block) => void }) {
  switch (block.type) {
    case "p":
      return (
        <div className="space-y-2">
          <TextArea rows={3} value={block.text} placeholder="اكتب النص... (ضع كلمة بين قوسين لتمييزها بلون)" onChange={(e) => onChange({ ...block, text: e.target.value })} />
          <AlignButtons value={block.align} onChange={(align) => onChange({ ...block, align })} />
        </div>
      );

    case "tip":
    case "warning":
    case "secret":
    case "quote":
      return <TextArea rows={3} value={block.text} placeholder="اكتب النص هنا..." onChange={(e) => onChange({ ...block, text: e.target.value })} />;

    case "h":
      return (
        <div className="space-y-2">
          <TextInput value={block.text} placeholder="نص العنوان" onChange={(e) => onChange({ ...block, text: e.target.value })} />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">الحجم:</span>
            {([1, 2, 3] as const).map((lv) => (
              <button
                key={lv}
                onClick={() => onChange({ ...block, level: lv })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${(block.level || 2) === lv ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
              >
                {lv === 1 ? "كبير" : lv === 2 ? "متوسط" : "صغير"}
              </button>
            ))}
            <AlignButtons value={block.align} onChange={(align) => onChange({ ...block, align })} />
          </div>
        </div>
      );

    case "example":
      return (
        <div className="space-y-2">
          <TextInput value={block.title || ""} placeholder="عنوان المثال (اختياري)" onChange={(e) => onChange({ ...block, title: e.target.value })} />
          <TextArea rows={3} value={block.text} placeholder="نص المثال..." onChange={(e) => onChange({ ...block, text: e.target.value })} />
        </div>
      );

    case "list":
    case "olist":
      return <StringListEditor items={block.items} onChange={(items) => onChange({ ...block, items })} addLabel="إضافة بند" />;

    case "table":
      return <TableEditor block={block} onChange={onChange} />;

    case "image":
      return <ImageBlockFields block={block} onChange={onChange} />;

    case "video": {
      const thumb = getYouTubeThumb(block.url);
      return (
        <div className="space-y-2">
          <TextInput value={block.url} placeholder="رابط فيديو يوتيوب..." onChange={(e) => onChange({ ...block, url: e.target.value })} />
          {thumb && <img src={thumb} alt="" className="h-20 w-36 rounded-lg object-cover" />}
          <TextInput value={block.caption || ""} placeholder="تعليق أسفل الفيديو (اختياري)" onChange={(e) => onChange({ ...block, caption: e.target.value })} />
        </div>
      );
    }

    case "button":
      return (
        <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <TextInput value={block.label} placeholder="نص الزر" onChange={(e) => onChange({ ...block, label: e.target.value })} />
            <TextInput value={block.url} placeholder="الرابط https://..." onChange={(e) => onChange({ ...block, url: e.target.value })} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">النمط:</span>
            {(["primary", "dark", "outline", "soft"] as const).map((st) => (
              <button
                key={st}
                onClick={() => onChange({ ...block, style: st })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${(block.style || "primary") === st ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
              >
                {st === "primary" ? "أساسي" : st === "dark" ? "داكن" : st === "outline" ? "إطار" : "ناعم"}
              </button>
            ))}
            <AlignButtons value={block.align} onChange={(align) => onChange({ ...block, align })} />
          </div>
        </div>
      );

    case "link":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <TextInput value={block.label} placeholder="نص الرابط" onChange={(e) => onChange({ ...block, label: e.target.value })} />
          <TextInput value={block.url} placeholder="https://..." onChange={(e) => onChange({ ...block, url: e.target.value })} />
        </div>
      );

    case "spacer":
      return (
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">حجم المسافة:</span>
          {(["sm", "md", "lg"] as const).map((s) => (
            <button
              key={s}
              onClick={() => onChange({ ...block, size: s })}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${(block.size || "md") === s ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
            >
              {s === "sm" ? "صغيرة" : s === "md" ? "متوسطة" : "كبيرة"}
            </button>
          ))}
        </div>
      );

    case "divider":
      return <p className="text-xs text-slate-400">خط فاصل بين الأقسام.</p>;

    default:
      return null;
  }
}

function ImageBlockFields({ block, onChange }: { block: Extract<Block, { type: "image" }>; onChange: (b: Block) => void }) {
  const upload = () =>
    pickImageFile(async (file) => {
      const dataUrl = await fileToDataUrl(file);
      onChange({ ...block, src: dataUrl });
    });

  return (
    <div className="space-y-3">
      {block.src && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
          <img src={block.src} alt="" className="mx-auto max-h-48 rounded-lg object-contain" />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Btn variant="soft" onClick={upload}>📤 رفع من الجهاز</Btn>
        {block.src && <Btn variant="danger" onClick={() => onChange({ ...block, src: "" })}>إزالة</Btn>}
      </div>
      <TextInput value={block.src.startsWith("data:") ? "" : block.src} placeholder="أو الصق رابط صورة خارجي https://..." onChange={(e) => onChange({ ...block, src: e.target.value })} />
      <TextInput value={block.caption || ""} placeholder="تعليق أسفل الصورة (اختياري)" onChange={(e) => onChange({ ...block, caption: e.target.value })} />
      <TextInput value={block.href || ""} placeholder="رابط عند الضغط على الصورة (اختياري)" onChange={(e) => onChange({ ...block, href: e.target.value })} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">الحجم:</span>
          {(["small", "medium", "large", "full"] as const).map((w) => (
            <button
              key={w}
              onClick={() => onChange({ ...block, width: w })}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${(block.width || "large") === w ? "bg-[color:var(--brand)] text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
            >
              {w === "small" ? "صغير" : w === "medium" ? "وسط" : w === "large" ? "كبير" : "كامل"}
            </button>
          ))}
        </div>
        <AlignButtons value={block.align} onChange={(align) => onChange({ ...block, align })} />
      </div>
    </div>
  );
}

function TableEditor({ block, onChange }: { block: Extract<Block, { type: "table" }>; onChange: (b: Block) => void }) {
  const setHeader = (c: number, val: string) => {
    const headers = [...block.headers];
    headers[c] = val;
    onChange({ ...block, headers });
  };
  const setCell = (r: number, c: number, val: string) => {
    const rows = block.rows.map((row) => [...row]);
    rows[r][c] = val;
    onChange({ ...block, rows });
  };
  const addCol = () => onChange({ ...block, headers: [...block.headers, `عمود ${block.headers.length + 1}`], rows: block.rows.map((row) => [...row, ""]) });
  const removeCol = (c: number) => {
    if (block.headers.length <= 1) return;
    onChange({ ...block, headers: block.headers.filter((_, i) => i !== c), rows: block.rows.map((row) => row.filter((_, i) => i !== c)) });
  };
  const addRow = () => onChange({ ...block, rows: [...block.rows, block.headers.map(() => "")] });
  const removeRow = (r: number) => onChange({ ...block, rows: block.rows.filter((_, i) => i !== r) });

  return (
    <div className="space-y-2 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {block.headers.map((h, c) => (
              <th key={c} className="p-1">
                <div className="flex items-center gap-1">
                  <TextInput value={h} onChange={(e) => setHeader(c, e.target.value)} className="!py-1.5 text-xs font-bold" />
                  <button onClick={() => removeCol(c)} className="shrink-0 rounded-md bg-red-50 px-1.5 py-1 text-xs text-red-500 hover:bg-red-100">✕</button>
                </div>
              </th>
            ))}
            <th className="p-1"><Btn variant="soft" className="!px-2 !py-1.5 text-xs" onClick={addCol}>+عمود</Btn></th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="p-1"><TextInput value={cell} onChange={(e) => setCell(r, c, e.target.value)} className="!py-1.5 text-xs" /></td>
              ))}
              <td className="p-1"><button onClick={() => removeRow(r)} className="rounded-md bg-red-50 px-2 py-1.5 text-xs text-red-500 hover:bg-red-100">🗑</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Btn variant="soft" className="text-xs" onClick={addRow}>+ إضافة صف</Btn>
    </div>
  );
}
