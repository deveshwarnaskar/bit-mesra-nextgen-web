"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { CAMPUSES } from "@/data/site";

export function CampusShowcase() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.visible = String(entry.isIntersecting);
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const change = (step: number) => setActive(previous => (previous + step + CAMPUSES.length) % CAMPUSES.length);
  return <div ref={root} className="v14-campus-showcase" data-visible="false">
    <div className="v14-campus-stage" id="campus-postcards">
      {CAMPUSES.map((campus, index) => {
        let offset = (index - active + CAMPUSES.length) % CAMPUSES.length;
        if (offset > 3) offset -= CAMPUSES.length;
        const selected = index === active;
        return <Link key={campus.name} href={campus.href} className="v14-campus-postcard"
          aria-hidden={!selected} inert={!selected} tabIndex={selected ? 0 : -1}
          data-selected={selected} style={{ "--offset": offset, "--distance": Math.abs(offset), zIndex: 10 - Math.abs(offset) } as CSSProperties}>
          <div className="v14-campus-photo"><Image src={index === 0 ? "/media/cinematic/campus-opening.jpg" : campus.image}
            alt={"BIT " + campus.name} fill sizes="(max-width: 700px) 76vw, 42vw" /></div>
          <span>BIT {campus.name.toUpperCase()} <ArrowUpRight /></span>
        </Link>;
      })}
    </div>
    <div className="v14-campus-navigation">
      <button className="v14-campus-arrow" onClick={() => change(-1)} aria-label="Previous campus" aria-controls="campus-postcards"><ArrowLeft /></button>
      <div className="v14-campus-selectors" role="group" aria-label="Choose a campus">
        {CAMPUSES.map((campus, index) => <button key={campus.name} aria-pressed={index === active}
          onClick={() => setActive(index)} aria-controls="campus-postcards">{campus.name}</button>)}
      </div>
      <button className="v14-campus-arrow" onClick={() => change(1)} aria-label="Next campus" aria-controls="campus-postcards"><ArrowRight /></button>
    </div>
  </div>;
}
