import { useSite } from "../../store/SiteContext";
import { Card, Field, TextInput, TextArea, SectionTitle, Btn } from "../ui";
import { getAttemptLog, clearAttemptLog } from "../security";

export function SettingsSection() {
  const { data, mutate, exportData, importData, resetAll } = useSite();
  const s = data.settings;

  const set = (key: keyof typeof s, value: string) =>
    mutate((d) => { (d.settings as unknown as Record<string, string>)[key] = value; });

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const ok = importData(String(reader.result));
        alert(ok ? "تم استيراد البيانات بنجاح ✓" : "ملف غير صالح ✗");
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="الإعدادات العامة" desc="هوية الموقع، الأمان، المحتوى المدفوع، والنسخ الاحتياطي." />

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🏷 هوية الموقع</h3>
        <div className="grid gap-4">
          <Field label="اسم الموقع"><TextInput value={s.siteName} onChange={(e) => set("siteName", e.target.value)} /></Field>
          <Field label="وصف الموقع" hint="يظهر في التذييل وأسفل الشعار."><TextArea rows={2} value={s.siteDescription} onChange={(e) => set("siteDescription", e.target.value)} /></Field>
          <Field label="نص التذييل (Footer)" hint="اتركه فارغًا للنص الافتراضي."><TextInput value={s.footerText} onChange={(e) => set("footerText", e.target.value)} /></Field>
        </div>
      </Card>

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">🔐 الأمان وأكواد الدخول</h3>
        <div className="grid gap-4">
          <Field label="رمز الإدارة (Admin Code)" hint="الرمز الذي يُدخَل في صفحة الدخول المقيّد. الافتراضي: Ayoubsd2007">
            <TextInput value={s.adminCode} onChange={(e) => set("adminCode", e.target.value)} />
          </Field>
          <Field label="الرمز السري للمدخل المخفي" hint="عند كتابته داخل صندوق رسالة التواصل والضغط على إرسال يُفتح باب الدخول المقيّد. الافتراضي: 174741">
            <TextInput value={s.secretTrigger} onChange={(e) => set("secretTrigger", e.target.value)} />
          </Field>
          <Field label="كلمة مرور إضافية (اختيارية)" hint="كلمة مرور بديلة تعمل أيضًا للدخول.">
            <TextInput value={s.adminPassword} onChange={(e) => set("adminPassword", e.target.value)} />
          </Field>
        </div>
        <LoginAttemptsLog />
      </Card>

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">💎 حماية المحتوى المدفوع</h3>
        <label className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <input type="checkbox" checked={s.paidEnabled} onChange={(e) => mutate((d) => { d.settings.paidEnabled = e.target.checked; })} className="h-5 w-5 accent-[color:var(--brand)]" />
          <div>
            <div className="text-sm font-bold text-slate-700">تفعيل نظام الحماية</div>
            <div className="text-xs text-slate-400">عند التفعيل، الدروس المعلّمة كـ "مدفوع" تتطلب رمز وصول لفتحها.</div>
          </div>
        </label>
        <div className="grid gap-4">
          <Field label="رمز الوصول (Access Code)" hint="أعطِ هذا الرمز للمشتركين بعد الدفع."><TextInput value={s.accessCode} onChange={(e) => set("accessCode", e.target.value)} /></Field>
          <Field label="رسالة المحتوى المقفل"><TextArea rows={2} value={s.paidNotice} onChange={(e) => set("paidNotice", e.target.value)} /></Field>
        </div>
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-700">
          ملاحظة: هذه حماية على مستوى الواجهة مناسبة لحجب المحتوى عن الزوّار العاديين. للحماية الكاملة ضد المستخدمين المتقدمين، يلزم خادم/قاعدة بيانات حقيقية (راجع دليل الترقية).
        </p>
      </Card>

      <ContactSettingsCard />

      <ContactMessagesCard />

      <Card>
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">💾 النسخ الاحتياطي</h3>
        <p className="mb-4 text-sm text-slate-500">يُحفظ كل المحتوى تلقائيًا في متصفحك. صدّر نسخة احتياطية كملف أو استورد نسخة سابقة (مفيد للنقل بين الأجهزة).</p>
        <div className="flex flex-wrap gap-3">
          <Btn variant="soft" onClick={exportData}>⬇️ تصدير نسخة احتياطية</Btn>
          <Btn variant="soft" onClick={handleImport}>⬆️ استيراد نسخة</Btn>
          <Btn variant="danger" onClick={() => { if (window.confirm("سيتم استرجاع كل المحتوى للوضع الافتراضي وحذف تعديلاتك. متأكد؟")) resetAll(); }}>♻️ استعادة الوضع الافتراضي</Btn>
        </div>
      </Card>
    </div>
  );
}

function LoginAttemptsLog() {
  const log = getAttemptLog();
  const recent = [...log].reverse().slice(0, 8);
  const fails = log.filter((l) => !l.ok).length;
  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">📋 سجل محاولات الدخول ({log.length} — فشل: {fails})</span>
        {log.length > 0 && <button onClick={() => { clearAttemptLog(); location.reload(); }} className="text-xs font-bold text-red-500 hover:underline">مسح السجل</button>}
      </div>
      {recent.length === 0 ? (
        <p className="text-xs text-slate-400">لا توجد محاولات مسجّلة.</p>
      ) : (
        <div className="space-y-1">
          {recent.map((l, i) => (
            <div key={i} className="flex items-center justify-between text-[11px]">
              <span className={l.ok ? "font-bold text-emerald-600" : "font-bold text-red-500"}>{l.ok ? "✓ نجاح" : "✗ فشل"}</span>
              <span className="text-slate-400">{new Date(l.ts).toLocaleString("ar")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactSettingsCard() {
  const { data, mutate } = useSite();
  const s = data.settings;
  const set = (key: keyof typeof s, value: string) => mutate((d) => { (d.settings as unknown as Record<string, string>)[key] = value; });
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-extrabold text-slate-900">✉️ قسم التواصل (الصفحة الرئيسية)</h3>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-600">
          <input type="checkbox" checked={s.contactEnabled} onChange={(e) => mutate((d) => { d.settings.contactEnabled = e.target.checked; })} className="h-5 w-5 accent-[color:var(--brand)]" />
          {s.contactEnabled ? "ظاهر" : "مخفي"}
        </label>
      </div>
      <div className="grid gap-4">
        <Field label="العنوان"><TextInput value={s.contactTitle} onChange={(e) => set("contactTitle", e.target.value)} /></Field>
        <Field label="الوصف"><TextArea rows={2} value={s.contactDesc} onChange={(e) => set("contactDesc", e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="نص حقل البريد"><TextInput value={s.contactEmailLabel} onChange={(e) => set("contactEmailLabel", e.target.value)} /></Field>
          <Field label="نص حقل الرسالة"><TextInput value={s.contactMessageLabel} onChange={(e) => set("contactMessageLabel", e.target.value)} /></Field>
          <Field label="نص زر الإرسال"><TextInput value={s.contactButtonLabel} onChange={(e) => set("contactButtonLabel", e.target.value)} /></Field>
          <Field label="رسالة النجاح"><TextInput value={s.contactSuccessMessage} onChange={(e) => set("contactSuccessMessage", e.target.value)} /></Field>
        </div>
      </div>
    </Card>
  );
}

function ContactMessagesCard() {
  const { data, mutate } = useSite();
  const msgs = data.contactMessages;

  const exportCsv = () => {
    const rows = [["email", "message", "date"]];
    msgs.forEach((m) => rows.push([m.email, m.message.replace(/"/g, '""'), new Date(m.ts).toLocaleString("ar")]));
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "contact-messages.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-extrabold text-slate-900">📨 الرسائل المستلمة ({msgs.length})</h3>
        <div className="flex gap-2">
          {msgs.length > 0 && <Btn variant="soft" onClick={exportCsv}>⬇️ تصدير</Btn>}
          {msgs.length > 0 && <Btn variant="danger" onClick={() => { if (window.confirm("حذف كل الرسائل؟")) mutate((d) => { d.contactMessages = []; }); }}>🗑 حذف الكل</Btn>}
        </div>
      </div>
      {msgs.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">لا توجد رسائل بعد.</p>
      ) : (
        <div className="space-y-2">
          {msgs.map((m) => (
            <div key={m.id} className={`rounded-xl border p-3 ${m.read ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50/40"}`}>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <a href={`mailto:${m.email}`} className="text-sm font-bold text-[color:var(--brand)] hover:underline">{m.email}</a>
                <span className="text-[11px] text-slate-400">{new Date(m.ts).toLocaleString("ar")}</span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{m.message}</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => mutate((d) => { const x = d.contactMessages.find((y) => y.id === m.id); if (x) x.read = !x.read; })} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200">{m.read ? "تعليم كغير مقروء" : "تعليم كمقروء"}</button>
                <button onClick={() => mutate((d) => { d.contactMessages = d.contactMessages.filter((y) => y.id !== m.id); })} className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-500 hover:bg-red-100">حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
