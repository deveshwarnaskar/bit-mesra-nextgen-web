"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Sparkle } from "@phosphor-icons/react";
import grants from "@/data/research-grants-v24.json";

export function WelcomeInfo({ welcome }: { welcome: ReactNode }) {
  const [panel, setPanel] = useState<"about" | "equipped">("about");
  return <div className="v24-welcome-info">
    <div className="v24-welcome-switch" role="group" aria-label="Welcome information">
      <button type="button" aria-pressed={panel === "about"} aria-controls="welcome-about" onClick={() => setPanel("about")}>About BIT Mesra</button>
      <button type="button" aria-pressed={panel === "equipped"} aria-controls="welcome-equipped" onClick={() => setPanel("equipped")}>Equipped for innovators <Sparkle aria-hidden="true" /></button>
    </div>
    <div id="welcome-about" className={"v9-welcome-copy v9-reveal " + (panel === "about" ? "is-current" : "")}>
      <p>{welcome}</p><Link href="/about" className="v9-link">Know More <ArrowUpRight /></Link>
    </div>
    <aside id="welcome-equipped" aria-labelledby="welcome-equipped-title" className={"v24-equipped v9-reveal " + (panel === "equipped" ? "is-current" : "")}>
      <div className="v24-equipped-heading"><span><Sparkle weight="duotone" aria-hidden="true" /></span><h3 id="welcome-equipped-title">{grants.equipped.title}</h3></div>
      <p>{grants.equipped.copy}</p><Link href="/student-life" className="v9-link" aria-label="Know more about campus facilities">Know More <ArrowUpRight aria-hidden="true" /></Link>
    </aside>
  </div>;
}
