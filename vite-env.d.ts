import { useSite } from "../store/SiteContext";
import { useUI } from "../store/UIContext";
import { BlockRenderer } from "../components/BlockRenderer";
import { getYouTubeEmbedUrl } from "../utils/youtube";

export function ModalHost() {
  const { data } = useSite();
  const { modal, closeModal } = useUI();
  if (!modal) return null;

  const popup = modal.kind === "popup" ? data.popups.find((p) => p.id === modal.popupId) : null;
  const embed = modal.kind === "video" ? getYouTubeEmbedUrl(modal.url) : null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm" onClick={closeModal}>
      <div className="animate-fade-up relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={closeModal} className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg text-slate-600 shadow-md transition hover:bg-white">
          ✕
        </button>

        {modal.kind === "video" && (
          embed ? (
            <div className="relative w-full bg-black" style={{ paddingTop: "56.25%" }}>
              <iframe className="absolute inset-0 h-full w-full" src={`${embed}?autoplay=1`} title="video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            </div>
          ) : (
            <div className="p-10 text-center text-slate-500">رابط الفيديو غير صالح.</div>
          )
        )}

        {modal.kind === "popup" && popup && (
          <div className="max-h-[80vh] overflow-y-auto p-7">
            <h2 className="font-display mb-5 text-2xl font-black text-slate-900">{popup.title}</h2>
            <BlockRenderer blocks={popup.blocks} />
          </div>
        )}

        {modal.kind === "popup" && !popup && (
          <div className="p-10 text-center text-slate-500">النافذة غير موجودة.</div>
        )}
      </div>
    </div>
  );
}
