import { useState } from "react";
import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import type { Lesson, ChapterIcon } from "../../store/types";
import { Card, SectionTitle, Btn, Field, TextInput, StringListEditor, OrderControls } from "../ui";
import { BlockEditor } from "../BlockEditor";
import { IconPicker } from "../IconPicker";
import { IconView } from "../../components/IconView";

const defaultIcon = (): ChapterIcon => ({ kind: "emoji", value: "📘", color: "#dbeafe", size: 56 });

export function ChaptersSection() {
  const { data, mutate } = useSite();
  const [editingLesson, setEditingLesson] = useState<{ chapterId: string; lessonId: string } | null>(null);
  const [iconEditor, setIconEditor] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const move = (from: number, to: number) =>
    mutate((d) => { const [m] = d.chapters.splice(from, 1); d.chapters.splice(to, 0, m); });

  if (editingLesson) {
    return <LessonEditor info={editingLesson} onBack={() => setEditingLesson(null)} />;
  }

  const addChapter = () =>
    mutate((d) => {
      d.chapters.push({
        id: uid("ch"), title: "فصل جديد", subtitle: "وصف الفصل", icon: defaultIcon(),
        lessons: [{ id: uid("ls"), title: "الدرس الأول", blocks: [], summary: [], actions: [], isFree: true }],
      });
    });

  const sortAZ = () => mutate((d) => { d.chapters.sort((a, b) => a.title.localeCompare(b.title, "ar")); });

  const total = data.chapters.length;
  const q = search.trim();

  return (
    <div className="space-y-5">
      <SectionTitle title="الفصول والدروس" desc="رتّب بالأسهم ▲▼ أو بكتابة رقم الترتيب أو بالسحب ⠿." action={<Btn onClick={addChapter}>+ فصل جديد</Btn>} />

      {/* Toolbar: search + sort */}
      <Card className="!p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <TextInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث في الفصول..." className="!pr-9" />
          </div>
          <Btn variant="soft" className="text-xs" onClick={sortAZ}>⇅ ترتيب أبجدي</Btn>
          <span className="text-xs font-bold text-slate-400">{total} فصلًا</span>
        </div>
      </Card>

      <div className="space-y-3">
        {data.chapters.map((ch, ci) => {
          if (q && !ch.title.includes(q) && !ch.subtitle.includes(q)) return null;
          return (
            <Card key={ch.id}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--brand)] text-sm font-black text-white">{ci + 1}</span>
                <OrderControls index={ci} total={total} onMove={move} />
                <button onClick={() => setIconEditor(iconEditor === ch.id ? null : ch.id)} title="تغيير الأيقونة">
                  <IconView icon={ch.icon} />
                </button>
                <div className="min-w-[200px] flex-1 space-y-2">
                  <TextInput value={ch.title} placeholder="عنوان الفصل" onChange={(e) => mutate((d) => { d.chapters[ci].title = e.target.value; })} className="font-bold" />
                  <TextInput value={ch.subtitle} placeholder="وصف الفصل" onChange={(e) => mutate((d) => { d.chapters[ci].subtitle = e.target.value; })} className="text-sm" />
                </div>
                <Btn variant="danger" onClick={() => { if (window.confirm(`حذف الفصل "${ch.title}" وكل دروسه؟`)) mutate((d) => { d.chapters = d.chapters.filter((x) => x.id !== ch.id); }); }}>🗑 حذف</Btn>
              </div>

              {iconEditor === ch.id && (
                <div className="mt-3"><IconPicker icon={ch.icon} onChange={(icon) => mutate((d) => { d.chapters[ci].icon = icon; })} /></div>
              )}

              <LessonsList chapterId={ch.id} onEdit={(lessonId) => setEditingLesson({ chapterId: ch.id, lessonId })} />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function LessonsList({ chapterId, onEdit }: { chapterId: string; onEdit: (lessonId: string) => void }) {
  const { data, mutate } = useSite();
  const ci = data.chapters.findIndex((c) => c.id === chapterId);
  const chapter = data.chapters[ci];

  const moveLesson = (from: number, to: number) =>
    mutate((d) => { const arr = d.chapters[ci].lessons; const [m] = arr.splice(from, 1); arr.splice(to, 0, m); });

  const moveToChapter = (lessonId: string, targetChapterId: string) =>
    mutate((d) => {
      const src = d.chapters[ci];
      const idx = src.lessons.findIndex((l) => l.id === lessonId);
      if (idx < 0) return;
      const [moved] = src.lessons.splice(idx, 1);
      const target = d.chapters.find((c) => c.id === targetChapterId);
      if (target) target.lessons.push(moved);
    });

  const total = chapter.lessons.length;

  return (
    <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">الدروس ({total})</span>
        <Btn variant="soft" className="!py-1.5 text-xs" onClick={() => mutate((d) => { d.chapters[ci].lessons.push({ id: uid("ls"), title: "درس جديد", blocks: [], summary: [], actions: [], isFree: true }); })}>+ درس</Btn>
      </div>
      <div className="space-y-2">
        {chapter.lessons.map((ls, li) => {
          const hasVideo = ls.blocks.some((b) => b.type === "video");
          const hasImage = ls.blocks.some((b) => b.type === "image");
          return (
            <div key={ls.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-200 text-xs font-black text-slate-600">{li + 1}</span>
              <OrderControls index={li} total={total} onMove={moveLesson} />
              <span className="min-w-[120px] flex-1 truncate text-sm font-medium text-slate-700">{ls.title}</span>
              {hasVideo && <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-500">▶ فيديو</span>}
              {hasImage && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">🖼 صور</span>}
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${ls.isFree === false ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}>
                {ls.isFree === false ? "🔒 مدفوع" : "مجاني"}
              </span>
              {data.chapters.length > 1 && (
                <select
                  value=""
                  onChange={(e) => { if (e.target.value) moveToChapter(ls.id, e.target.value); }}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none focus:border-[color:var(--brand)]"
                  title="نقل إلى فصل آخر"
                >
                  <option value="">↪ نقل إلى...</option>
                  {data.chapters.filter((c) => c.id !== chapterId).map((c) => (<option key={c.id} value={c.id}>{c.title}</option>))}
                </select>
              )}
              <Btn variant="soft" className="!py-1.5 text-xs" onClick={() => onEdit(ls.id)}>✏️ تحرير</Btn>
              <Btn variant="danger" className="!px-2.5 !py-1.5 text-xs" onClick={() => { if (window.confirm(`حذف الدرس "${ls.title}"؟`)) mutate((d) => { d.chapters[ci].lessons = d.chapters[ci].lessons.filter((x) => x.id !== ls.id); }); }}>🗑</Btn>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LessonEditor({ info, onBack }: { info: { chapterId: string; lessonId: string }; onBack: () => void }) {
  const { data, mutate } = useSite();
  const ci = data.chapters.findIndex((c) => c.id === info.chapterId);
  const li = data.chapters[ci]?.lessons.findIndex((l) => l.id === info.lessonId) ?? -1;
  const lesson: Lesson | undefined = data.chapters[ci]?.lessons[li];

  if (!lesson) {
    return (<div><Btn variant="soft" onClick={onBack}>→ رجوع</Btn><p className="mt-4 text-slate-500">الدرس غير موجود.</p></div>);
  }

  const setLesson = (patch: Partial<Lesson>) => mutate((d) => { Object.assign(d.chapters[ci].lessons[li], patch); });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Btn variant="soft" onClick={onBack}>→ رجوع للفصول</Btn>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">✓ التغييرات تُحفظ تلقائيًا</span>
      </div>

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">معلومات الدرس</h3>
        <div className="space-y-4">
          <Field label="عنوان الدرس">
            <TextInput value={lesson.title} onChange={(e) => setLesson({ title: e.target.value })} />
          </Field>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <input type="checkbox" checked={lesson.isFree !== false} onChange={(e) => setLesson({ isFree: e.target.checked })} className="h-5 w-5 accent-[color:var(--brand)]" />
            <div>
              <div className="text-sm font-bold text-slate-700">درس مجاني</div>
              <div className="text-xs text-slate-400">عند إلغاء التحديد يصبح الدرس مدفوعًا ويتطلب رمز وصول (يُفعّل من الإعدادات).</div>
            </div>
          </label>
        </div>
      </Card>

      <Card>
        <h3 className="font-display mb-1 text-lg font-extrabold text-slate-900">🧱 محتوى الدرس (Block Builder)</h3>
        <p className="mb-4 text-sm text-slate-500">أضف نصوصًا وصورًا وفيديوهات وأزرارًا في أي ترتيب. اسحب ⠿ لإعادة الترتيب، وانسخ ⧉ أو احذف 🗑 أي كتلة.</p>
        <BlockEditor blocks={lesson.blocks} onChange={(blocks) => setLesson({ blocks })} />
      </Card>

      <Card>
        <h3 className="font-display mb-3 text-lg font-extrabold text-slate-900">📝 ملخص الدرس</h3>
        <StringListEditor items={lesson.summary} onChange={(summary) => setLesson({ summary })} addLabel="إضافة نقطة" />
      </Card>

      <Card>
        <h3 className="font-display mb-3 text-lg font-extrabold text-slate-900">🎯 خطوات تنفيذية</h3>
        <StringListEditor items={lesson.actions} onChange={(actions) => setLesson({ actions })} addLabel="إضافة خطوة" />
      </Card>
    </div>
  );
}
