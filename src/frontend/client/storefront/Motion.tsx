"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scrolling and scroll-in reveals for anything marked data-reveal. */
export function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (calm()) return;
    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (calm()) return;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const items = el.dataset.reveal === "items" ? Array.from(el.children) : el;
        gsap.from(items, { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, clearProps: "all", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    });
    return () => context.revert();
  }, [path]);

  return null;
}
