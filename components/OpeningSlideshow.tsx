"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const slides = [
  { caption: "70 years · Platinum Jubilee Celebration", src: "jubilee-clean-v18.png", alt: "BIT Mesra platinum jubilee celebration", position: "center" },
  { caption: "XXXV Convocation", src: "convocation-clean-v18.png", alt: "BIT Mesra convocation ceremony", position: "center" },
  { src: "workshop.jpg", alt: "Students working in the mechanical engineering workshop", position: "center" },
  { src: "sunset.jpg", alt: "BIT Mesra campus and main building at sunset", position: "center" },
  { src: "students.jpg", alt: "Students walking along the palm-lined campus road", position: "center" },
  { src: "rocket.jpg", alt: "Rocket exhibit on the wooded BIT Mesra campus", position: "center" },
  { src: "concert.jpg", alt: "Performance at BIT Mesra's annual cultural festival", position: "center" },
];

export function OpeningSlideshow({notices, showCampusFallback = true}: {notices: Array<{title: string; date: string}>; showCampusFallback?: boolean}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState(0);
  const lastChange = useRef(0);
  const changeSlide = (step: number) => {
    lastChange.current = Date.now();
    setActive(value => (value + step + slides.length) % slides.length);
  };
  const handleKeys = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changeSlide(event.key === "ArrowLeft" ? -1 : 1);
    }
  };
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const cinema = root.current?.closest<HTMLElement>(".v9-cinema");
      // The slideshow belongs only to the opening photograph. Scrolling starts
      // the existing film, and freezes this image layer until the user returns.
      if (media.matches || document.hidden || root.current?.matches(":hover, :focus-within") || cinema?.querySelector(".v17-slide-controls:hover, .v17-slide-controls:focus-within, .v17-hero-notices:hover, .v17-hero-notices:focus-within") || Number(cinema?.dataset.progress ?? 0) > 0.01) return;
      if (Date.now() - lastChange.current < 5000) return;
      setActive(value => (value + 1) % slides.length);
    }, 5000);
    const noticeTimer = window.setInterval(() => {
      const cinema = root.current?.closest<HTMLElement>(".v9-cinema");
      if (media.matches || document.hidden || Number(cinema?.dataset.progress ?? 0) > 0.01 || cinema?.querySelector(".v17-hero-notices:hover, .v17-hero-notices:focus-within")) return;
      setNotice(value => (value + 1) % notices.length);
    }, 6500);
    return () => { window.clearInterval(timer); window.clearInterval(noticeTimer); };
  }, [notices.length]);

  return <><div className="v9-opening-photo v11-opening-slideshow" ref={root} data-slide={active} onKeyDown={handleKeys} tabIndex={0} role="region" aria-label="BIT Mesra campus photographs; hover or focus to pause" aria-roledescription="slideshow">
    {slides.map((slide, index) => <div key={slide.src} className={`v11-opening-slide v16-slide${active === index ? " is-current" : ""}${"caption" in slide ? " v16-event-slide" : ""}`} aria-hidden={active !== index}>
      <Image src={`/media/slideshow-v11/${slide.src}`} alt={slide.alt} fill priority={index === 0} loading={index === 0 ? "eager" : "lazy"} sizes="100vw" quality={85} style={{objectPosition:slide.position}} />
      {"caption" in slide ? <p className="v16-slide-caption">{slide.caption}</p> : null}
    </div>)}
    {showCampusFallback ? <Image src="/media/cinematic/campus-blueprint-v23-poster.jpg" alt="BIT Mesra main building and campus lawns" fill sizes="100vw" unoptimized loading="eager" className="v11-reduced-campus" /> : null}
  </div>
    <>
      <div className="v17-slide-controls" onKeyDown={handleKeys} role="group" aria-label="Slideshow controls">
        <button type="button" className="v17-slide-edge v17-slide-prev" aria-label="Previous photograph" onClick={() => changeSlide(-1)}><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg></span></button>
        <button type="button" className="v17-slide-edge v17-slide-next" aria-label="Next photograph" onClick={() => changeSlide(1)}><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m10 5 7 7-7 7"/></svg></span></button>
      </div>
      <aside className="v17-hero-notices" aria-label="Latest notices">
        <span className="v17-notice-label">Announcement</span>
        <div className="v17-notice-headline"><Link aria-label={`${notices[notice].date}: ${notices[notice].title}`} href={`/search?q=${encodeURIComponent(notices[notice].title)}`}>{notices[notice].title}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg></Link></div>
        <div className="v17-notice-navigation"><span>{String(notice+1).padStart(2,"0")} / {String(notices.length).padStart(2,"0")}</span><a href="#notice-board" aria-label="Go to notice board"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a></div>
      </aside>
    </>
  </>;
}
