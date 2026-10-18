"use client";

import { Children, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

type Props = { children: ReactNode; label: string; className?: string; panelId?: string; labelledBy?: string };

export function MotionGallery({ children, label, className = "", panelId, labelledBy }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const id = panelId || generatedId;
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const element = root.current;
    const rail = track.current;
    if (!element || !rail) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.visible = String(entry.isIntersecting);
    }, { threshold: 0.08 });
    observer.observe(element);
    const update = () => {
      const start = rail.scrollLeft < 3;
      const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 3;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    rail.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(rail);
    update();
    return () => { observer.disconnect(); resize.disconnect(); rail.removeEventListener("scroll", update); };
  }, []);
  const move = (direction: number) => {
    const rail = track.current;
    if (!rail) return;
    const card = rail.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({ left: direction * ((card?.offsetWidth || rail.clientWidth) + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.setProperty("--rx", (0.5 - y) * 6 + "deg");
    element.style.setProperty("--ry", (x - 0.5) * 7 + "deg");
    element.style.setProperty("--shine", x * 100 + "%");
  };
  return <div ref={root} className="v14-gallery" data-visible="false">
    <div className="v14-gallery-controls">
      <span className="v14-gallery-rule" aria-hidden="true" />
      <button aria-label={"Previous " + label} aria-controls={id} disabled={edges.start} onClick={() => move(-1)}><ArrowLeft /></button>
      <button aria-label={"Next " + label} aria-controls={id} disabled={edges.end} onClick={() => move(1)}><ArrowRight /></button>
    </div>
    <div ref={track} id={id} role={panelId ? "tabpanel" : "region"} aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy} tabIndex={0} onKeyDown={keyboard} className={"v14-gallery-track " + className}>
      {Children.map(children, (child, index) => child ? <div className="v14-gallery-entry" style={{ "--index": index } as CSSProperties}>
        <div className="v14-gallery-depth" onPointerMove={tilt} onPointerLeave={event => {
          event.currentTarget.style.setProperty("--rx", "0deg"); event.currentTarget.style.setProperty("--ry", "0deg");
        }}>{child}</div>
      </div> : null)}
    </div>
  </div>;
}
