import Link from "next/link";
import type { ReactNode } from "react";
import { Cta, PageHero } from "./Sections";

const pages = [
  ["/about", "About"], ["/faq", "FAQ"], ["/shipping-policy", "Shipping"], ["/returns-policy", "Returns and refunds"],
  ["/privacy", "Privacy"], ["/terms", "Terms"], ["/contact", "Contact"],
];

/** Draft policy pages. Text in [square brackets] must be filled in and checked by a CA or lawyer before launch. */
export function Policy({ title, intro, sections, children }: { title: string; intro: string; sections: [string, string][]; children?: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="ClownMart" title={title} text={intro} />
      <div className="doc">
        <nav className="card" aria-label="Help pages">
          {pages.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <article>
          {sections.map(([heading, text], i) => (
            <section key={heading} className="card" data-reveal>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <div><h2>{heading}</h2><p>{text}</p></div>
            </section>
          ))}
          {children}
        </article>
      </div>
      <Cta title="Still have a question?" text="Write to us and we will help." href="/contact" label="Contact us" />
    </>
  );
}
