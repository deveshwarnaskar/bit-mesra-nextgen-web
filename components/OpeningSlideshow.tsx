"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const slides = [
  { caption: "70 years · Platinum Jubilee Celebration", src: "jubilee.jpg", alt: "BIT Mesra platinum jubilee celebration", position: "center" },
  { caption: "XXXV Convocation", src: "convocation.jpg", alt: "BIT Mesra convocation ceremony", position: "center" },
  { src: "workshop.jpg", alt: "Students working in the mechanical engineering workshop", position: "center" },
  { src: "sunset.jpg", alt: "BIT Mesra campus and main building at sunset", position: "center" },
  { src: "students.jpg", alt: "Students walking along the palm-lined campus road", position: "center" },
  { src: "rocket.jpg", alt: "Rocket exhibit on the wooded BIT Mesra campus", position: "center" },
  { src: "concert.jpg", alt: "Performance at BIT Mesra's annual cultural festival", position: "center" },
];

export function OpeningSlideshow() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const cinema = root.current?.closest<HTMLElement>(".v9-cinema");
      // The slideshow belongs only to the opening photograph. Scrolling starts
      // the existing film, and freezes this image layer until the user returns.
      if (media.matches || document.hidden || root.current?.matches(":hover, :focus-within") || Number(cinema?.dataset.progress ?? 0) > 0.01) return;
      setActive(value => (value + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return <div className="v9-opening-photo v11-opening-slideshow" ref={root} data-slide={active} tabIndex={0} role="region" aria-label="BIT Mesra campus photographs; hover or focus to pause" aria-roledescription="slideshow">
    {slides.map((slide, index) => <div key={slide.src} className={`v11-opening-slide v16-slide${active === index ? " is-current" : ""}${"caption" in slide ? " v16-event-slide" : ""}`} aria-hidden={active !== index}>
      <Image src={`/media/slideshow-v11/${slide.src}`} alt={slide.alt} fill priority={index === 0} loading={index === 0 ? "eager" : "lazy"} sizes="100vw" quality={85} style={{objectPosition:slide.position}} />
      {"caption" in slide ? <><div className="v16-event-shade" /><p className="v16-slide-caption">{slide.caption}</p></> : null}
    </div>)}
    <Image src="/media/cinematic/campus-blueprint-v15-poster.jpg" alt="BIT Mesra main building and campus lawns" fill sizes="100vw" unoptimized loading="eager" className="v11-reduced-campus" />
  </div>;
}
