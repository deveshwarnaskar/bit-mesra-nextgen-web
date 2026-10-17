"use client";

import { useState } from "react";
import Link from "next/link";

const PATHS = [
  {
    code: "UG",
    label: "Undergraduate",
    headline: "Build the foundation for difficult problems.",
    copy: "Technology, design, science and business programmes with a residential campus experience and room to explore beyond a single discipline.",
    degrees: ["B.Tech", "B.Arch", "B.Pharm", "BBA", "BCA", "B.Sc", "Integrated B.Sc–M.Sc"],
    tone: "crimson",
  },
  {
    code: "PG",
    label: "Postgraduate",
    headline: "Go deeper. Work closer to the frontier.",
    copy: "Advanced programmes built around specialist coursework, laboratories, research groups and industry-facing problem solving.",
    degrees: ["M.Tech", "M.Sc", "MBA", "MCA", "M.Pharm", "M.Plan", "MA Liberal Arts"],
    tone: "teal",
  },
  {
    code: "PhD",
    label: "Doctoral",
    headline: "Turn an open question into original work.",
    copy: "Doctoral pathways across engineering, sciences, management and the humanities, connected to sponsored research and interdisciplinary facilities.",
    degrees: ["Engineering", "Sciences", "Pharmacy", "Management", "Humanities", "Interdisciplinary"],
    tone: "gold",
  },
  {
    code: "ON",
    label: "Online",
    headline: "BIT learning, designed for a wider radius.",
    copy: "UGC-recognized online pathways that extend the institute's academic ecosystem beyond the residential campus.",
    degrees: ["Online programmes", "Flexible delivery", "UGC-recognized pathways"],
    tone: "ink",
  },
] as const;

export function AcademicSwitcher() {
  const [active, setActive] = useState(0);
  const item = PATHS[active];

  return (
    <div className={`nx-academic-switcher nx-tone-${item.tone}`}>
      <div className="nx-academic-tabs" role="tablist" aria-label="Academic levels">
        {PATHS.map((path, index) => (
          <button
            key={path.code}
            type="button"
            role="tab"
            aria-selected={active === index}
            className={active === index ? "is-active" : ""}
            onClick={() => setActive(index)}
          >
            <span>{path.code}</span>
            <strong>{path.label}</strong>
          </button>
        ))}
      </div>
      <div className="nx-academic-panel" role="tabpanel">
        <div>
          <span className="nx-overline">{item.label} study</span>
          <h3>{item.headline}</h3>
          <p>{item.copy}</p>
          <Link href={`/search?q=${encodeURIComponent(item.label)}`} className="nx-arrow-link">
            Explore {item.label.toLowerCase()} programmes <span>↗</span>
          </Link>
        </div>
        <div className="nx-degree-cloud" aria-label={`${item.label} programme families`}>
          {item.degrees.map((degree) => <span key={degree}>{degree}</span>)}
        </div>
      </div>
    </div>
  );
}
