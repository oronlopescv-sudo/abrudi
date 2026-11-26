"use client";

import { Icon } from "./Icons";

export default function BackToTop() {
  function onClick() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button className="to-top" type="button" data-to-top aria-label="Voltar ao topo" onClick={onClick}>
      <Icon name="chevron-up" />
    </button>
  );
}
