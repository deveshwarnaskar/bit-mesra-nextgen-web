"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import logos from "@/data/recruiter-logos-v44.json";
import university from "@/data/new-university-v43.json";

export function RecruiterOrbit() {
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

  return <section className="v44-recruiters" aria-label="Selected companies from BIT Mesra's recruiter network">
    <div className="v44-orbit-toolbar">
      <span>Industry connections</span>
      <button type="button" aria-label={paused ? "Resume logo motion" : "Pause logo motion"} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
        {paused ? "Resume" : "Pause"}
      </button>
    </div>
    <div ref={root} className="v44-orbit" data-paused={paused} data-visible="false">
      <a className="v44-orbit-center" href={university.recruitersHref} target="_blank" rel="noreferrer">
        <span>From our<br />recruiter network</span><ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <ul aria-label="Recruiter logos">
        {logos.map((logo, index) => <li key={logo.id} className="v44-orbit-logo" style={{ "--orbit-start": (index * 100 / logos.length) + "%" } as CSSProperties} title={logo.name}>
          <Image src={logo.src} alt={logo.name} width={42} height={36} unoptimized />
        </li>)}
      </ul>
    </div>
  </section>;
}
