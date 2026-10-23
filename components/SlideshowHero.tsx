"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import source from "@/data/home-reference-v9.json";
import { OpeningSlideshow } from "./OpeningSlideshow";

export function SlideshowHero() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    const stage = element?.querySelector<HTMLElement>(".v9-cinema-stage");
    const apply = element?.querySelector<HTMLElement>(".v9-opening-bottom .v9-cta");
    if (!element || !stage || !apply) return;
    let frame = 0;
    const updateDock = () => {
      frame = 0;
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 82;
      element.dataset.guideIntro = String(apply.getBoundingClientRect().top > headerBottom + 100);
      // Pause the photograph timers once the hero leaves the viewport.
      element.dataset.progress = element.getBoundingClientRect().bottom > headerBottom ? "0" : "1";
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(updateDock); };
    const fit = () => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      const height = Math.max(320, innerHeight - top);
      element.style.setProperty("--slideshow-height", `${height}px`);
      element.style.setProperty("--opening-inset", `${Math.max(0, stage.getBoundingClientRect().height - height)}px`);
      updateDock();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(stage);
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", schedule, { passive: true });
    fit();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return <section ref={root} id="slideshow-hero" className="v9-cinema v16-cinema v41-slideshow-only"
    aria-label="BIT Mesra slideshow" data-intro="true" data-guide-intro="true" data-progress="0">
    <div className="v9-cinema-stage">
      <OpeningSlideshow notices={source.notices} showCampusFallback={false} />
      <div className="v9-opening v9-shell">
        <p>BIRLA INSTITUTE OF TECHNOLOGY</p>
        <h1 aria-label="BIT Mesra"><span className="v16-hero-bit">BIT</span><span className="v16-hero-mesra">Mesra</span></h1>
        <div className="v9-opening-bottom"><span>RANCHI, JHARKHAND <i /> EST. 1955</span><Link href="/admissions" className="v9-cta">Apply Now <span><ArrowUpRight /></span></Link></div>
      </div>
      <a className="v9-scroll-hint" href="#welcome">Scroll to discover <ArrowDown /><span><i /></span></a>
      <a className="v9-skip-film" href="#welcome">Skip to main page <ArrowDown /></a>
    </div>
  </section>;
}
