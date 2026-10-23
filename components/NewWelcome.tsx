import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, Flag, ClockCounterClockwise } from "@phosphor-icons/react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { WelcomeInfo } from "./WelcomeInfo";
import { WelcomeStats } from "./WelcomeStats";
import source from "@/data/home-reference-v9.json";
import grants from "@/data/research-grants-v24.json";
import pillars from "@/data/new-welcome-v42.json";
import university from "@/data/new-university-v43.json";

const stats = [...source.stats, grants.grantStatistic];
const icons = [Eye, Flag, ClockCounterClockwise];

export function NewWelcome() {
  return (
    <section className="v9-welcome v9-shell v12-flow-section v42-welcome" id="welcome" aria-labelledby="v9-welcome-title">
      <AuroraBackground variant="silk" />
      <div className="v9-welcome-top v42-welcome-top">
        <div className="v42-identity v9-reveal">
          <h2 id="v9-welcome-title"><small>Welcome to</small>BIT Mesra<span>.</span></h2>
          <figure className="v42-portrait">
            <Image src="/media/welcome-v42/prof-indranil-manna.jpg" alt="Prof. Indranil Manna" width={1274} height={1200} sizes="(max-width: 760px) 170px, (max-width: 1100px) 250px, 280px" />
            <figcaption><strong>Prof. Indranil Manna</strong><span>Vice Chancellor, BIT Mesra</span></figcaption>
          </figure>
        </div>
        <div className="v43-welcome-content">
          <WelcomeInfo welcome={source.welcome} />
          <div className="v43-university-details">
            <div className="v43-credentials" role="group" aria-label="Accreditation and university recognition">
              {university.credentials.map(item => <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
                <small>{item.label}</small><strong>{item.value}</strong><span>{item.detail}</span>
              </a>)}
            </div>
            <div className="v43-recruiters">
              <a className="v43-recruiters-label" href={university.recruitersHref} target="_blank" rel="noreferrer">From our recruiter network <ArrowUpRight aria-hidden="true" /></a>
              <ul aria-label="Selected recruiters">{university.recruiters.map(name => <li key={name}>{name}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
      <WelcomeStats stats={stats} />
      <div className="v42-pillars" aria-label="Our vision, mission and history">
        {pillars.map((pillar, index) => {
          const Icon = icons[index];
          const copy = pillar.key === "mission" ? pillar.copy.slice(0, 2) : pillar.copy;
          return (
            <article className={"v42-pillar v42-pillar-" + pillar.key + " v9-reveal"} key={pillar.key} aria-labelledby={"welcome-" + pillar.key + "-title"}>
              <div className="v42-pillar-mark"><Icon size={26} weight="duotone" aria-hidden="true" /><span aria-hidden="true">0{index + 1}</span></div>
              <h3 id={"welcome-" + pillar.key + "-title"}>{pillar.title}</h3>
              {pillar.subtitle ? <p className="v42-pillar-subtitle">{pillar.subtitle}</p> : null}
              {copy.length > 1 ? <ul>{copy.map(line => <li key={line}>{line}</li>)}</ul> : <p>{copy[0]}</p>}
              <Link className="v9-link" href={pillar.href} aria-label={"Read more about " + pillar.title.toLowerCase()}>Read More <ArrowUpRight aria-hidden="true" /></Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
