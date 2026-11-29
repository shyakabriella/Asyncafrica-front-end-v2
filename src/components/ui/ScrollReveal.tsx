"use client";

import { useEffect } from "react";

export default function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const { target } = entry;
        observer.unobserve(target);
        const parent = target.parentElement;
        const index = parent?.classList.contains("mobile-carousel")
          ? Array.prototype.indexOf.call(parent.children, target)
          : 0;
        target.animate?.(
          [{ opacity: .64, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 440, delay: (index % 3) * 40, easing: "cubic-bezier(.2,.65,.3,1)" },
        );
      }
    }, { threshold: 0.12 });

    function watch(node: Element) {
      const observe = (element: Element) => {
        if (observed.has(element)) return;
        observed.add(element);
        observer.observe(element);
      };
      if (node.matches("[data-reveal]")) observe(node);
      node.querySelectorAll("[data-reveal]").forEach(observe);
    }

    const main = document.getElementById("main-content");
    if (!main) return;
    watch(main);
    const updates = new MutationObserver((records) => {
      for (const record of records) for (const node of Array.from(record.addedNodes)) {
        if (node instanceof Element) watch(node);
      }
    });
    updates.observe(main, { childList: true, subtree: true });
    return () => { observer.disconnect(); updates.disconnect(); };
  }, []);

  return null;
}
