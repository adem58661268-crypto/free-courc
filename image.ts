import { useState } from "react";
import { useSite } from "../store/SiteContext";

export function ContactForm({ navigate }: { navigate: (hash: string) => void }) {
  const { data, mutate } = useSite();
  const s = data.settings;
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  if (!s.contactEnabled) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    // Hidden admin entrance: if the message equals the secret trigger,
    // silently redirect to the restricted access page instead of sending.
    if (message.trim() === s.secretTrigger) {
      setMessage("");
      setEmail("");
      navigate("#/admin");
      return;
    }

    if (!email.trim() || !message.trim()) return;
    mutate((d) => {
      d.contactMessages.unshift({
        id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        email: email.trim(),
        message: message.trim(),
        ts: Date.now(),
        read: false,
      });
    });
    setEmail("");
    setMessage("");
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section className="mb-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 md:p-10">
        <div className="mb-6 text-center">
          <div className="mb-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[color:var(--brand)]">✉️ تواصل</div>
          <h2 className="font-display text-2xl font-black text-slate-900 md:text-3xl">{s.contactTitle}</h2>
          {s.contactDesc && <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">{s.contactDesc}</p>}
        </div>

        {sent ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <div className="mb-2 text-4xl">✅</div>
            <p className="font-bold text-emerald-700">{s.contactSuccessMessage}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">{s.contactEmailLabel}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">{s.contactMessageLabel}</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                rows={5}
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-[color:var(--brand)] focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[color:var(--brand)] px-6 py-3.5 text-base font-extrabold text-white shadow-lg transition hover:opacity-90"
            >
              {s.contactButtonLabel} ←
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
