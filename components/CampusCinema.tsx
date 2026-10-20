"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import source from "@/data/home-reference-v9.json";
import padFrames from "@/data/campus-pad-track-v15.json";
import auraFrames from "@/data/campus-pad-aura-v30.json";
import { OpeningSlideshow } from "./OpeningSlideshow";

gsap.registerPlugin(ScrollTrigger);
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const FILM_WIDTH = 1920;
const FILM_HEIGHT = 1080;

function padsAt(time: number) {
  const nextIndex = padFrames.findIndex(frame => frame.time > time);
  if (nextIndex === 0) return padFrames[0].pads;
  if (nextIndex < 0) return padFrames[padFrames.length - 1].pads;
  const previous = padFrames[nextIndex - 1];
  const next = padFrames[nextIndex];
  const mix = clamp((time - previous.time) / (next.time - previous.time));
  return previous.pads.map((pad, index) => ({
    x: pad.x + (next.pads[index].x - pad.x) * mix,
    y: pad.y + (next.pads[index].y - pad.y) * mix,
    width: pad.width + (next.pads[index].width - pad.width) * mix,
    height: pad.height + (next.pads[index].height - pad.height) * mix,
  }));
}

export function CampusCinema() {
  const root = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const controls = useRef<Array<HTMLDivElement | null>>([]);
  const auraPaths = useRef<Array<SVGPathElement | null>>([]);
  const [activePillar, setActivePillar] = useState<number | null>(null);

  useEffect(() => {
    const element = root.current;
    const video = film.current;
    if (!element || !video) return;
    const stage = element.querySelector<HTMLElement>(".v9-cinema-stage");
    const scene = element.querySelector<HTMLElement>(".v10-pad-scene");
    const buttons = element.querySelectorAll<HTMLButtonElement>(".v10-pad-face");
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let progress = media.matches ? 1 : 0;
    let target = 0;

    const fitScene = () => {
      if (!stage || !scene) return;
      const { width, height } = stage.getBoundingClientRect();
      const openingTop = element.getBoundingClientRect().top + window.scrollY;
      element.style.setProperty("--opening-inset", `${Math.max(0, height - (window.innerHeight - openingTop))}px`);
      // Desktop uses the complete section canvas: no colored side gutters and
      // no cropped pad artwork. The control plane shares both scaling axes.
      const contain = width <= 700;
      stage.style.setProperty("--film-fit", contain ? "contain" : "fill");
      const scale = Math.min(width / FILM_WIDTH, height / FILM_HEIGHT);
      const filmWidth = contain ? FILM_WIDTH * scale : width;
      const filmHeight = contain ? FILM_HEIGHT * scale : height;
      scene.style.width = `${filmWidth}px`;
      scene.style.height = `${filmHeight}px`;
      scene.style.left = `${(width - filmWidth) / 2}px`;
      scene.style.top = `${(height - filmHeight) / 2}px`;
    };

    const positionPads = (time: number) => {
      const displayedTime = Math.floor(time * 24 + 0.0001) / 24;
      const auraIndex = Math.max(0, Math.min(auraFrames.length - 1, Math.round(displayedTime * 24) - 133));
      element.style.setProperty("--pad-aura-visible", String(clamp((time - 6) / 0.7)));
      padsAt(displayedTime).forEach((pad, index) => {
        const control = controls.current[index];
        if (!control) return;
        control.style.setProperty("--pad-x", `${pad.x}%`);
        control.style.setProperty("--pad-y", `${pad.y}%`);
        control.style.setProperty("--pad-width", `${pad.width}%`);
        control.style.setProperty("--pad-height", `${pad.height}%`);
        const outline = auraPaths.current[index];
        const path = auraFrames[auraIndex].paths[index];
        if (outline && outline.getAttribute("d") !== path) outline.setAttribute("d", path);
      });
      // Use the displayed video's time, not the scroll target, so an in-flight
      // seek cannot leave the live controls ahead of the visible blue pads.
      const visible = media.matches || (progress > 0.1 && time >= 6);
      element.style.setProperty("--dock", String(media.matches ? 1 : clamp((time - 5.7) / 0.3)));
      element.dataset.reveal = String(visible);
      element.dataset.filmTime = time.toFixed(3);
      element.style.setProperty("--mission-symbol", String(clamp((time - 7.4) / 0.6)));
      buttons.forEach(button => { button.tabIndex = visible ? 0 : -1; });
      if (scene) scene.inert = !visible;
    };

    const seek = () => {
      if (video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return;
      if (Math.abs(video.currentTime - target) > 0.02) video.currentTime = target;
    };

    const update = () => {
      const p = progress;
      element.style.setProperty("--intro", String(1 - clamp(p / 0.1)));
      element.style.setProperty("--architecture", String(clamp((p - 0.055) / 0.055)));
      element.style.setProperty("--holographic", "0");
      element.style.setProperty("--progress", String(p));
      element.dataset.progress = p.toFixed(3);
      element.dataset.intro = String(p < 0.1);
      const duration = Number.isFinite(video.duration) ? video.duration : 10;
      target = clamp((p - 0.1) / 0.78) * Math.max(0, duration - 0.005);
      positionPads(media.matches ? duration : video.currentTime);
      seek();
    };
    const onSeeked = () => { positionPads(video.currentTime); seek(); };
    const onMetadata = () => { fitScene(); update(); };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePillar(null);
    };
    const resize = new ResizeObserver(fitScene);
    if (stage) resize.observe(stage);
    fitScene();
    video.addEventListener("loadedmetadata", onMetadata);
    video.addEventListener("seeked", onSeeked);
    window.addEventListener("keydown", onEscape);

    const context = gsap.context(() => {
      const playhead = { p: 0 };
      gsap.to(playhead, {
        p: 1, ease: "none",
        scrollTrigger: {
          trigger: element,
          start: () => "top top+=" + (document.querySelector("header")?.getBoundingClientRect().height ?? 82),
          end: "bottom bottom", scrub: 0.16, invalidateOnRefresh: true,
        },
        onUpdate: () => { progress = media.matches ? 1 : playhead.p; update(); },
      });
    }, element);
    const onMedia = () => { progress = media.matches ? 1 : Number(element.dataset.progress ?? 0); update(); ScrollTrigger.refresh(); };
    media.addEventListener("change", onMedia);
    update();
    return () => {
      resize.disconnect(); context.revert();
      video.removeEventListener("loadedmetadata", onMetadata);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("keydown", onEscape);
      media.removeEventListener("change", onMedia);
    };
  }, []);

  return <section className="v9-cinema v15-cinema v16-cinema" ref={root} aria-label="BIT Mesra campus" id="campus-film">
    <div className="v9-cinema-stage">
      <OpeningSlideshow notices={source.notices} />
      <video ref={film} className="v9-film v9-film-architecture" poster="/media/cinematic/campus-blueprint-v23-poster.jpg" muted playsInline preload="auto" aria-hidden="true" tabIndex={-1}>
        <source src="/media/cinematic/campus-blueprint-v23.mp4" type="video/mp4" />
      </video>
      <div className="v9-opening v9-shell">
        <p>BIRLA INSTITUTE OF TECHNOLOGY</p><h1 aria-label="BIT Mesra"><span className="v16-hero-bit">BIT</span><span className="v16-hero-mesra">Mesra</span></h1>
        <div className="v9-opening-bottom"><span>RANCHI, JHARKHAND <i /> EST. 1955</span><Link href="/admissions" className="v9-cta">Apply Now <span><ArrowUpRight /></span></Link></div>
      </div>
      <div className="v9-film-caption"><span>Birla Institute of Technology, Mesra</span><span>1955 — 2026</span></div>
      <div className="v10-pad-scene" role="group" aria-label="Explore our vision, mission and history" inert>
        {source.pillars.map((pillar, index) => <div key={pillar.title} ref={node => { controls.current[index] = node; }} className="v10-pad-control" data-active={activePillar === index}
          onPointerEnter={event => { if (event.pointerType === "mouse") setActivePillar(index); }}
          onPointerLeave={event => { if (event.pointerType === "mouse") setActivePillar(null); }}
          onFocus={event => { if (event.target.matches(":focus-visible")) setActivePillar(index); }}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActivePillar(null); }}>
          <svg className="v30-pad-aura" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs><path id={`campus-aura-edge-${index}`} ref={node => { auraPaths.current[index] = node; }} d={auraFrames[0].paths[index]} vectorEffect="non-scaling-stroke" /></defs>
            <use className="v31-pad-wave" href={`#campus-aura-edge-${index}`} vectorEffect="non-scaling-stroke" />
            <use className="v31-pad-wave" href={`#campus-aura-edge-${index}`} vectorEffect="non-scaling-stroke" />
          </svg>
          <button type="button" className="v10-pad-face" aria-label={pillar.title} aria-expanded={activePillar === index} aria-controls={`campus-pillar-${index}`} tabIndex={-1} onClick={() => setActivePillar(activePillar === index ? null : index)}>
            {index === 1 ? <span className="v16-mission-symbol" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="29" cy="35" r="21" /><circle cx="29" cy="35" r="12" /><circle cx="29" cy="35" r="3" /><path d="M29 35 53 11M41 11h12v12" /></svg></span> : null}
          </button>
          <div className="v10-pad-description" id={`campus-pillar-${index}`} inert={activePillar !== index}>
            <h2>{pillar.title}</h2><p>{pillar.copy.replace("leadershipEstablished", "leadership. Established")}</p><Link href={pillar.href} tabIndex={activePillar === index ? 0 : -1}>Read more <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>)}
      </div>
      <a className="v9-scroll-hint" href="#welcome">Scroll to discover <ArrowDown /><span><i /></span></a>
      <a className="v9-skip-film" href="#welcome">Skip to main page <ArrowDown /></a>
    </div>
  </section>;
}
