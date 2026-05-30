import { useSite } from "../../store/SiteContext";
import { uid } from "../../store/dnd";
import { Card, Field, TextInput, TextArea, SectionTitle, Btn, OrderControls } from "../ui";

export function HomeSection() {
  const { data, mutate } = useSite();
  const s = data.settings;
  const set = (key: keyof typeof s, value: string) => mutate((d) => { (d.settings as unknown as Record<string, string>)[key] = value; });

  return (
    <div className="space-y-6">
      <SectionTitle title="الصفحة الرئيسية" desc="تحكّم كامل في كل نص وعنصر يظهر في الصفحة الرئيسية." />

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">قسم الغلاف (Hero)</h3>
        <div className="grid gap-4">
          <Field label="الشارة العلوية (Badge)"><TextInput value={s.heroBadge} onChange={(e) => set("heroBadge", e.target.value)} /></Field>
          <Field label="عنوان الكورس"><TextInput value={s.courseTitle} onChange={(e) => set("courseTitle", e.target.value)} /></Field>
          <Field label="العنوان الفرعي"><TextArea rows={2} value={s.courseSubtitle} onChange={(e) => set("courseSubtitle", e.target.value)} /></Field>
          <Field label="الشعار التسويقي"><TextArea rows={2} value={s.courseTagline} onChange={(e) => set("courseTagline", e.target.value)} /></Field>
          <Field label="نص الزر الثانوي (تصفّح المحتوى)"><TextInput value={s.secondaryBtnLabel} onChange={(e) => set("secondaryBtnLabel", e.target.value)} /></Field>
          <p className="rounded-xl bg-blue-50 p-3 text-xs text-[color:var(--brand)]">💡 لتعديل نص ولون وسلوك الزر الرئيسي «ابدأ الكورس الآن» اذهب إلى قسم «الأزرار».</p>
        </div>
      </Card>

      <VideoAndGateCard />

      <StatsEditor />

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">قسم "عن الكورس"</h3>
        <div className="grid gap-4">
          <Field label="الشارة"><TextInput value={s.aboutBadge} onChange={(e) => set("aboutBadge", e.target.value)} /></Field>
          <Field label="العنوان"><TextInput value={s.aboutTitle} onChange={(e) => set("aboutTitle", e.target.value)} /></Field>
          <Field label="الفقرة الأولى"><TextArea rows={4} value={s.aboutText1} onChange={(e) => set("aboutText1", e.target.value)} /></Field>
          <Field label="الفقرة الثانية"><TextArea rows={3} value={s.aboutText2} onChange={(e) => set("aboutText2", e.target.value)} /></Field>
        </div>
      </Card>

      <LearnPointsEditor />

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">قسم الدعوة للعمل (CTA)</h3>
        <div className="grid gap-4">
          <Field label="العنوان"><TextInput value={s.ctaTitle} onChange={(e) => set("ctaTitle", e.target.value)} /></Field>
          <Field label="النص"><TextArea rows={2} value={s.ctaText} onChange={(e) => set("ctaText", e.target.value)} /></Field>
          <p className="rounded-xl bg-blue-50 p-3 text-xs text-[color:var(--brand)]">💡 زر هذا القسم يُدار من قسم «الأزرار».</p>
        </div>
      </Card>
    </div>
  );
}

function StatsEditor() {
  const { data, mutate } = useSite();
  const move = (from: number, to: number) => mutate((d) => { const [m] = d.stats.splice(from, 1); d.stats.splice(to, 0, m); });

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-extrabold text-slate-900">📊 أرقام الإحصائيات</h3>
        <Btn variant="soft" onClick={() => mutate((d) => { d.stats.push({ id: uid("st"), number: "0", label: "عنصر جديد", icon: "⭐", color: "#22d3ee" }); })}>+ إضافة</Btn>
      </div>
      <div className="space-y-2">
        {data.stats.map((st, i) => (
          <div key={st.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
            <OrderControls index={i} total={data.stats.length} onMove={move} />
            <TextInput value={st.icon} onChange={(e) => mutate((d) => { d.stats[i].icon = e.target.value; })} className="!w-14 text-center" />
            <TextInput value={st.number} onChange={(e) => mutate((d) => { d.stats[i].number = e.target.value; })} className="!w-20 text-center font-bold" placeholder="الرقم" />
            <TextInput value={st.label} onChange={(e) => mutate((d) => { d.stats[i].label = e.target.value; })} className="flex-1" placeholder="النص" />
            <input type="color" value={st.color} onChange={(e) => mutate((d) => { d.stats[i].color = e.target.value; })} className="h-9 w-10 cursor-pointer rounded border border-slate-200" />
            <Btn variant="danger" className="!px-2.5 !py-2" onClick={() => mutate((d) => { d.stats = d.stats.filter((x) => x.id !== st.id); })}>🗑</Btn>
          </div>
        ))}
      </div>
    </Card>
  );
}

function LearnPointsEditor() {
  const { data, mutate } = useSite();
  const move = (from: number, to: number) => mutate((d) => { const [m] = d.learnPoints.splice(from, 1); d.learnPoints.splice(to, 0, m); });
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-extrabold text-slate-900">🎓 بطاقات "ماذا ستتعلم"</h3>
        <Btn variant="soft" onClick={() => mutate((d) => { d.learnPoints.push({ id: uid("lp"), icon: "⭐", title: "مهارة جديدة", desc: "وصف المهارة" }); })}>+ إضافة بطاقة</Btn>
      </div>
      <div className="space-y-3">
        {data.learnPoints.map((lp, i) => (
          <div key={lp.id} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="pt-1"><OrderControls index={i} total={data.learnPoints.length} onMove={move} /></div>
            <TextInput value={lp.icon} onChange={(e) => mutate((d) => { d.learnPoints[i].icon = e.target.value; })} className="!w-16 text-center text-xl" />
            <div className="flex-1 space-y-2">
              <TextInput value={lp.title} placeholder="العنوان" onChange={(e) => mutate((d) => { d.learnPoints[i].title = e.target.value; })} />
              <TextInput value={lp.desc} placeholder="الوصف" onChange={(e) => mutate((d) => { d.learnPoints[i].desc = e.target.value; })} />
            </div>
             <Btn variant="danger" className="!px-2.5 !py-2" onClick={() => mutate((d) => { d.learnPoints = d.learnPoints.filter((x) => x.id !== lp.id); })}>🗑</Btn>
          </div>
        ))}
      </div>
    </Card>
  );
}

function VideoAndGateCard() {
  const { data, mutate } = useSite();
  const s = data.settings;
  const set = (key: keyof typeof s, value: string) => mutate((d) => { (d.settings as unknown as Record<string, string>)[key] = value; });

  return (
    <>
      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">▶️ فيديو تعريفي بالكورس</h3>
        <label className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <input type="checkbox" checked={s.introVideoEnabled} onChange={(e) => mutate((d) => { d.settings.introVideoEnabled = e.target.checked; })} className="h-5 w-5 accent-[color:var(--brand)]" />
          <div><div className="text-sm font-bold text-slate-700">عرض فيديو يوتيوب في الصفحة الرئيسية</div><div className="text-xs text-slate-400">يُضمَّن تلقائيًا ويُشغَّل داخل الموقع مباشرة.</div></div>
        </label>
        <div className="grid gap-4">
          <Field label="رابط فيديو يوتيوب"><TextInput value={s.introVideoUrl} placeholder="https://www.youtube.com/watch?v=..." onChange={(e) => set("introVideoUrl", e.target.value)} /></Field>
          <Field label="عنوان فوق الفيديو (اختياري)"><TextInput value={s.introVideoTitle} onChange={(e) => set("introVideoTitle", e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="مكان الظهور">
              <div className="flex gap-1.5">
                {([["top", "الأعلى"], ["about", "بعد التعريف"], ["bottom", "الأسفل"]] as const).map(([v, l]) => (
                  <button key={v} onClick={() => mutate((d) => { d.settings.introVideoPosition = v; })} className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold ${s.introVideoPosition === v ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
                ))}
              </div>
            </Field>
            <Field label="الحجم">
              <div className="flex gap-1.5">
                {([["medium", "متوسط"], ["large", "كبير"], ["full", "كامل"]] as const).map(([v, l]) => (
                  <button key={v} onClick={() => mutate((d) => { d.settings.introVideoWidth = v; })} className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold ${s.introVideoWidth === v ? "bg-[color:var(--brand)] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
                ))}
              </div>
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🚪 سلوك أزرار الفصول (Funnel)</h3>
        <label className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <input type="checkbox" checked={s.chapterGateEnabled} onChange={(e) => mutate((d) => { d.settings.chapterGateEnabled = e.target.checked; })} className="h-5 w-5 accent-[color:var(--brand)]" />
          <div><div className="text-sm font-bold text-slate-700">تحويل الضغط على الفصول إلى صفحة «ابدأ الكورس»</div><div className="text-xs text-slate-400">عند التفعيل، الضغط على أي فصل ينقل الزائر لصفحة بداية بها زر يُوجَّه حسب إعداداتك (قسم الأزرار).</div></div>
        </label>
        <div className="grid gap-4">
          <Field label="عنوان صفحة البداية"><TextInput value={s.gateTitle} onChange={(e) => set("gateTitle", e.target.value)} /></Field>
          <Field label="نص صفحة البداية"><TextArea rows={2} value={s.gateText} onChange={(e) => set("gateText", e.target.value)} /></Field>
        </div>
      </Card>
    </>
  );
}
