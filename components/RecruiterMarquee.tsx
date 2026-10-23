"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import logos from "@/data/recruiter-logos-v44.json";
import university from "@/data/new-university-v43.json";

export function RecruiterMarquee() {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      element.dataset.visible = String(entries.some(entry => entry.isIntersecting));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <section className="v45-recruiters" aria-label="Selected companies from BIT Mesra's recruiter network">
    <div className="v45-logo-toolbar">
      <a href={university.recruitersHref} target="_blank" rel="noreferrer">From our recruiter network <ArrowUpRight size={13} aria-hidden="true" /></a>
      <button type="button" aria-label={paused ? "Resume logo motion" : "Pause logo motion"} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
        {paused ? "Resume" : "Pause"}
      </button>
    </div>
    <div ref={root} className="v45-logo-window" data-paused={paused} data-visible="false">
      <div className="v45-logo-track">
        <ul className="v45-logo-group" aria-label="Recruiter logos">
          {logos.map(logo => <li key={logo.id} title={logo.name}><Image src={logo.src} alt={logo.name} width={104} height={46} loading="eager" unoptimized /></li>)}
        </ul>
        <ul className="v45-logo-group" aria-hidden="true" inert>
          {logos.map(logo => <li key={logo.id}><Image src={logo.src} alt="" width={104} height={46} loading="eager" unoptimized /></li>)}
        </ul>
      </div>
    </div>
  </section>;
}
