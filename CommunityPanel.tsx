import { useState } from "react";
import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import { Card, SectionTitle, Btn, Field, TextInput } from "../ui";
import { BlockEditor } from "../BlockEditor";

export function PopupsSection() {
  const { data, mutate } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (editingId) {
    const idx = data.popups.findIndex((p) => p.id === editingId);
    const popup = data.popups[idx];
    if (!popup) return <Btn variant="soft" onClick={() => setEditingId(null)}>→ رجوع</Btn>;
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <Btn variant="soft" onClick={() => setEditingId(null)}>→ رجوع للنوافذ</Btn>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">✓ يُحفظ تلقائيًا</span>
        </div>
        <Card>
          <Field label="عنوان النافذة"><TextInput value={popup.title} onChange={(e) => mutate((d) => { d.popups[idx].title = e.target.value; })} /></Field>
        </Card>
        <Card>
          <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">محتوى النافذة</h3>
          <BlockEditor blocks={popup.blocks} onChange={(blocks) => mutate((d) => { d.popups[idx].blocks = blocks; })} />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionTitle
        title="النوافذ المنبثقة (Popups)"
        desc="أنشئ نوافذ تظهر عند الضغط على أي زر (اربطها من قسم الأزرار → الإجراء: نافذة منبثقة)."
        action={<Btn onClick={() => mutate((d) => { d.popups.push({ id: uid("popup"), title: "نافذة جديدة", blocks: [{ type: "p", text: "محتوى النافذة..." }] }); })}>+ نافذة جديدة</Btn>}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {data.popups.map((p) => (
          <Card key={p.id}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-slate-800">{p.title}</div>
                <div className="text-xs text-slate-400">{p.blocks.length} كتلة محتوى</div>
              </div>
              <div className="flex gap-2">
                <Btn variant="soft" onClick={() => setEditingId(p.id)}>✏️ تحرير</Btn>
                <Btn variant="danger" className="!px-2.5 !py-2" onClick={() => { if (window.confirm(`حذف نافذة "${p.title}"؟`)) mutate((d) => { d.popups = d.popups.filter((x) => x.id !== p.id); }); }}>🗑</Btn>
              </div>
            </div>
          </Card>
        ))}
        {data.popups.length === 0 && <Card><p className="py-6 text-center text-sm text-slate-400">لا توجد نوافذ.</p></Card>}
      </div>
    </div>
  );
}
