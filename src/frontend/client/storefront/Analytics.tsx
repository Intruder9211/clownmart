"use client";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";

const CONSENT = "cm_analytics";

export function track(event: "add_to_cart" | "purchase", data: Record<string, unknown>) {
  const w = window as any;
  w.gtag?.("event", event, data);
  w.fbq?.("track", event === "purchase" ? "Purchase" : "AddToCart", data);
}

/** Google Analytics and Meta Pixel load only after the visitor accepts. */
export function Analytics({ gaId, pixelId }: { gaId?: string; pixelId?: string }) {
  const ga = gaId && /^G-[A-Z0-9]+$/.test(gaId) ? gaId : "";
  const pixel = pixelId && /^\d+$/.test(pixelId) ? pixelId : "";
  const [choice, setChoice] = useState<string | null>();
  const path = usePathname();
  useEffect(() => setChoice(localStorage.getItem(CONSENT)), []);
  // the pixel script counts the first page itself
  const [first] = useState(path);
  useEffect(() => {
    if (path !== first) (window as any).fbq?.("track", "PageView");
  }, [path, first]);

  if (!ga && !pixel) return null;
  const choose = (value: string) => {
    localStorage.setItem(CONSENT, value);
    setChoice(value);
  };
  if (choice === null) {
    return (
      <div className="consent card">
        <span>May we use analytics cookies to improve the shop?</span>
        <button className="btn" onClick={() => choose("yes")}>Accept</button>
        <button className="btn ghost" onClick={() => choose("no")}>Decline</button>
      </div>
    );
  }
  if (choice !== "yes") return null;
  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />
          <Script id="ga">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>
      )}
      {pixel && (
        <Script id="pixel">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>
      )}
    </>
  );
}
