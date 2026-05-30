import { useState, useEffect, useCallback } from "react";
import { SiteProvider } from "./store/SiteContext";
import { UIProvider } from "./store/UIContext";
import { CommunityProvider } from "./community/store";
import { initAnalytics, trackPageview } from "./analytics/track";
import { Home } from "./public/Home";
import { Reader } from "./public/Reader";
import { PageView } from "./public/PageView";
import { StartGate } from "./public/StartGate";
import { ModalHost } from "./public/ModalHost";
import { AdminApp } from "./admin/AdminApp";

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || "#/");
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const navigate = useCallback((h: string) => {
    window.location.hash = h;
    window.scrollTo({ top: 0 });
  }, []);
  return { hash, navigate };
}

function Router() {
  const { hash, navigate } = useHashRoute();
  const path = hash.replace(/^#/, "");
  const [pathname, query] = path.split("?");
  const params = new URLSearchParams(query || "");

  // track page views on the public site (skip admin)
  useEffect(() => {
    if (!pathname.startsWith("/admin")) trackPageview(pathname || "/");
  }, [pathname]);

  if (pathname.startsWith("/admin")) {
    return <AdminApp onExit={() => navigate("#/")} />;
  }
  if (pathname.startsWith("/start")) {
    return <StartGate navigate={navigate} />;
  }
  if (pathname.startsWith("/learn")) {
    return <Reader navigate={navigate} initialChapter={params.get("c") || undefined} initialLesson={params.get("l") || undefined} />;
  }
  if (pathname.startsWith("/p/")) {
    const slug = pathname.replace("/p/", "");
    return <PageView navigate={navigate} slug={slug} />;
  }
  return <Home navigate={navigate} />;
}

export default function App() {
  useEffect(() => {
    initAnalytics();
  }, []);
  return (
    <SiteProvider>
      <UIProvider>
        <CommunityProvider>
          <Router />
          <ModalHost />
        </CommunityProvider>
      </UIProvider>
    </SiteProvider>
  );
}
