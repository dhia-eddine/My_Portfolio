import { useEffect } from "react";

/**
 * Lets anything marked data-reveal rise in the first time it scrolls into
 * view. Only what is still below the fold is hidden, and only once this runs,
 * so nothing is lost without JavaScript.
 */
export const useReveals = (page) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
          if (!isIntersecting && boundingClientRect.top > 0) return;
          target.dataset.reveal = "shown";
          seen.unobserve(target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.dataset.reveal = "waiting";
      seen.observe(element);
    });
    return () => seen.disconnect();
  }, [page]);
};
