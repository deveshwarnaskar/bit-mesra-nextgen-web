"use client";

import { useEffect, useRef } from "react";

type Statistic = { value: string; label: string };

export function WelcomeStats({ stats }: { stats: Statistic[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const numbers = Array.from(element.querySelectorAll<HTMLElement>("strong"));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const parsed = stats.map(stat => {
      const parts = stat.value.match(/^([\d,]+)(.*)$/);
      return { target: Number(parts?.[1].replaceAll(",", "") ?? 0), suffix: parts?.[2] ?? "", commas: Boolean(parts?.[1].includes(",")) };
    });
    let frame = 0;
    let started = false;
    let finished = false;
    const finish = () => {
      cancelAnimationFrame(frame);
      numbers.forEach((number, index) => { number.textContent = stats[index].value; });
      element.dataset.counting = "complete";
      finished = true;
    };
    const start = () => {
      if (started || finished) return;
      started = true;
      if (media.matches) { finish(); return; }
      element.dataset.counting = "running";
      const begin = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - begin) / 1550);
        const eased = 1 - Math.pow(1 - progress, 3);
        numbers.forEach((number, index) => {
          const item = parsed[index];
          const value = Math.floor(item.target * eased);
          number.textContent = (item.commas ? value.toLocaleString("en-US") : String(value)) + item.suffix;
        });
        if (progress < 1) frame = requestAnimationFrame(tick); else finish();
      };
      frame = requestAnimationFrame(tick);
    };
    const onMedia = () => { if (media.matches) finish(); };
    media.addEventListener("change", onMedia);
    if (media.matches) finish();
    else numbers.forEach((number, index) => { number.textContent = "0" + parsed[index].suffix; });
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { start(); observer.disconnect(); }
    }, { threshold: 0.35, rootMargin: "0px 0px -5% 0px" });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); media.removeEventListener("change", onMedia); };
  }, [stats]);

  return <div className="v9-stats" ref={root}>
    {stats.map(stat => <div key={stat.label}><strong aria-label={stat.value}>{stat.value}</strong><span>{stat.label}</span></div>)}
  </div>;
}
