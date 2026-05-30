import { useState } from "react";
import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import { Card, SectionTitle, Btn, Field, TextInput, OrderControls } from "../ui";
import { BlockEditor } from "../BlockEditor";

export function PagesSection() {
  const { data, mutate } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);

  const move = (from: number, to: number) =>
    mutate((d) => { const [m] = d.pages.splice(from, 1); d.pages.splice(to, 0, m); });

  if (editingId) {
    return <PageEditor pageId={editingId} onBack={() => setEditingId(null)} />;
  }

  const addPage = () =>
    mutate((d) => {
      d.pages.push({
        id: uid("page"),
        slug: `page-${d.pages.length + 1}`,
        title: "صفحة جديدة",
        icon: "📄",
        published: true,
        blocks: [{ type: "h", text: "عنوان الصفحة" }, { type: "p", text: "اكتب محتوى الصفحة هنا..." }],
      });
    });

  return (
    <div className="space-y-5">
      <SectionTitle
        title="الصفحات"
        desc="أنشئ صفحات مخصّصة (من نحن، تواصل معنا...) تظهر في قائمة الموقع."
        action={<Btn onClick={addPage}>+ صفحة جديدة</Btn>}
      />

      <div className="space-y-3">
        {data.pages.map((p, i) => (
          <Card key={p.id}>
            <div className="flex flex-wrap items-center gap-3">
              <OrderControls index={i} total={data.pages.length} onMove={move} />
              <span className="text-2xl">{p.icon}</span>
              <div className="flex-1">
                <div className="font-bold text-slate-800">{p.title}</div>
                <div className="text-xs text-slate-400">/{p.slug}</div>
              </div>
              <button
                onClick={() => mutate((d) => { d.pages[i].published = !d.pages[i].published; })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  p.published ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                }`}
              >
                {p.published ? "● منشورة" : "○ مخفية"}
              </button>
              <button
                onClick={() => mutate((d) => { d.pages[i].showInMenu = d.pages[i].showInMenu === false; })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  p.showInMenu !== false ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"
                }`}
                title="إظهار في القائمة العلوية"
              >
                {p.showInMenu !== false ? "☰ بالقائمة" : "☰ مخفية بالقائمة"}
              </button>
              <Btn variant="soft" onClick={() => setEditingId(p.id)}>✏️ تحرير</Btn>
              <Btn
                variant="danger"
                className="!px-2.5 !py-2"
                onClick={() => {
                  if (window.confirm(`حذف صفحة "${p.title}"؟`))
                    mutate((d) => { d.pages = d.pages.filter((x) => x.id !== p.id); });
                }}
              >
                🗑
              </Btn>
            </div>
          </Card>
        ))}
        {data.pages.length === 0 && (
          <Card>
            <p className="py-8 text-center text-slate-400">لا توجد صفحات. أضف صفحة جديدة.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function PageEditor({ pageId, onBack }: { pageId: string; onBack: () => void }) {
  const { data, mutate } = useSite();
  const i = data.pages.findIndex((p) => p.id === pageId);
  const page = data.pages[i];
  if (!page) {
    return (
      <div>
        <Btn variant="soft" onClick={onBack}>→ رجوع</Btn>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Btn variant="soft" onClick={onBack}>→ رجوع للصفحات</Btn>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">
          ✓ التغييرات تُحفظ تلقائيًا
        </span>
      </div>

      <Card>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="أيقونة">
            <TextInput
              value={page.icon}
              onChange={(e) => mutate((d) => { d.pages[i].icon = e.target.value; })}
              className="text-center text-xl"
            />
          </Field>
          <Field label="عنوان الصفحة">
            <TextInput value={page.title} onChange={(e) => mutate((d) => { d.pages[i].title = e.target.value; })} />
          </Field>
          <Field label="الرابط (slug)" hint="حروف إنجليزية بدون مسافات.">
            <TextInput
              value={page.slug}
              onChange={(e) =>
                mutate((d) => {
                  d.pages[i].slug = e.target.value.replace(/\s+/g, "-").toLowerCase();
                })
              }
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">محتوى الصفحة</h3>
        <BlockEditor blocks={page.blocks} onChange={(blocks) => mutate((d) => { d.pages[i].blocks = blocks; })} />
      </Card>
    </div>
  );
}
