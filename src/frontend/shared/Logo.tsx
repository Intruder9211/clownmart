/** Animated once; people who prefer reduced motion get the still picture. */
export function Logo() {
  return (
    <picture>
      <source srcSet="/images/logo.png" media="(prefers-reduced-motion: reduce)" />
      <img className="logo" src="/images/logo.gif" alt="ClownMart" width={480} height={219} />
    </picture>
  );
}
