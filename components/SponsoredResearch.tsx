"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import grants from "@/data/research-grants-v24.json";

export function SponsoredResearch() {
  const rail = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const position = useRef<HTMLOutputElement>(null);
  const drag = useRef({ active: false, moved: false, start: 0, scroll: 0 });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const slides = Array.from(element.querySelectorAll<HTMLElement>(".v24-grant-slide"));
    const update = () => {
      frame = 0;
      const max = element.scrollWidth - element.clientWidth;
      const fraction = max > 0 ? Math.min(1, Math.max(0, element.scrollLeft / max)) : 0;
      if (previous.current) previous.current.disabled = element.scrollLeft < 2;
      if (next.current) next.current.disabled = max < 2 || element.scrollLeft > max - 2;
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      const step = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : 1;
      if (position.current) position.current.value = `${String(Math.min(slides.length, Math.round(element.scrollLeft / step) + 1)).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      const middle = element.scrollLeft + element.clientWidth / 2;
      slides.forEach(slide => {
        const distance = Math.max(-1, Math.min(1, (slide.offsetLeft + slide.offsetWidth / 2 - middle) / element.clientWidth));
        slide.style.setProperty("--card-angle", media.matches ? "0deg" : `${distance * -5}deg`);
        slide.style.setProperty("--card-rise", media.matches ? "0px" : `${Math.abs(distance) * 9}px`);
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    element.addEventListener("scroll", schedule, { passive: true });
    media.addEventListener("change", schedule);
    const resize = new ResizeObserver(schedule); resize.observe(element);
    update();
    return () => { cancelAnimationFrame(frame); element.removeEventListener("scroll", schedule); media.removeEventListener("change", schedule); resize.disconnect(); };
  }, []);

  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    const slides = Array.from(element.querySelectorAll<HTMLElement>(".v24-grant-slide"));
    const step = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : element.clientWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * step, behavior: reduce ? "instant" : "smooth" });
  };

  return <div className="v24-sponsored" aria-label="Sponsored research">
    <div className="v24-grants-toolbar"><div><span className="v24-live-dot" aria-hidden="true" />Recent Grants <span className="v24-grants-count">04 projects</span></div><div className="v24-rail-navigation"><output ref={position} aria-label="Research rail position">01 / 04</output><button type="button" ref={previous} aria-label="Previous research projects" onClick={() => move(-1)}><ArrowLeft /></button><button type="button" ref={next} aria-label="Next research projects" onClick={() => move(1)}><ArrowRight /></button></div></div>
    <div id="sponsored-research-rail" ref={rail} className="v24-grants-rail" tabIndex={0} role="region" aria-label="Recent sponsored research grants; scroll horizontally"
      onKeyDown={e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); } }}
      onPointerDown={e => { if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("a,button")) return; drag.current = { active: true, moved: false, start: e.clientX, scroll: e.currentTarget.scrollLeft }; }}
      onPointerMove={e => { const d = drag.current; if (!d.active) return; if (e.buttons !== 1) { d.active = false; e.currentTarget.classList.remove("is-dragging"); return; } const distance = e.clientX - d.start; if (Math.abs(distance) > 6) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add("is-dragging"); } if (d.moved) e.currentTarget.scrollLeft = d.scroll - distance; }}
      onPointerUp={e => { drag.current.active = false; e.currentTarget.classList.remove("is-dragging"); if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
      onLostPointerCapture={e => { drag.current.active = false; e.currentTarget.classList.remove("is-dragging"); }}
      onPointerCancel={e => { drag.current.active = false; e.currentTarget.classList.remove("is-dragging"); }}>
      {grants.projects.map((project, index) => <div className="v24-grant-slide" key={project.name}><article className="v24-grant-card">
        <header><Image src={project.image} alt={project.name} width={72} height={72} sizes="72px" draggable={false} /><div><h3>{project.name}</h3><p>{project.department}</p></div><span className="v24-project-number" aria-hidden="true">0{index + 1}</span></header>
        <a href={project.href} target="_blank" rel="noreferrer" className="v24-project-title" title={project.title}>{project.title}<ArrowUpRight aria-hidden="true" /></a>
        <div className="v24-project-funder"><span>Funding Agency</span><strong>{project.agency}</strong></div>
        <footer><div><span>Project Amount</span><strong>{project.amount}</strong></div><span className="v24-project-status"><i aria-hidden="true" />{project.status}</span></footer>
      </article></div>)}
    </div>
    <div className="v24-rail-progress" aria-hidden="true"><span ref={progress} /></div>
  </div>;
}
