import Link from "next/link";
import { AcademicSwitcher } from "@/components/AcademicSwitcher";
import { CAMPUSES, DEPARTMENTS, EVENTS, NAV_SECTIONS, NOTICES } from "@/data/site";
import { FACULTY } from "@/lib/data";

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
const Orbit = () => (
  <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="48"/><path d="M22 100h156M100 22v156"/><circle className="dot" cx="155" cy="45" r="5"/></svg>
);

const journeys = [
  { num:"01", label:"Future student", title:"Study at BIT", copy:"Programmes, eligibility, fees, scholarships, deadlines and application routes.", href:"/admissions", accent:"crimson" },
  { num:"02", label:"Current student", title:"Get things done", copy:"Academic resources, ERP, calendars, student services, clubs and support cells.", href:"/student-life", accent:"blue" },
  { num:"03", label:"Researcher", title:"Find a research home", copy:"Themes, laboratories, sponsored projects, faculty and collaboration pathways.", href:"/research", accent:"teal" },
  { num:"04", label:"Recruiter", title:"Meet BIT talent", copy:"Placement statistics, batch profile, internship pathways and recruitment guidance.", href:"/placements", accent:"gold" },
];

const legacy = [
  { year:"1955", title:"BIT Mesra is founded", copy:"B. M. Birla establishes the institute at Mesra with a practical, industry-aware vision for technical education." },
  { year:"1964", title:"Space becomes a discipline", copy:"The Department of Space Engineering & Rocketry begins—an early expression of BIT's appetite for fields before they become obvious." },
  { year:"Today", title:"A wider academic universe", copy:"Engineering, sciences, architecture, pharmacy, management and the humanities operate across a national network of campuses." },
];

export default function Home() {
  const featured = FACULTY.slice(0, 5);
  return <div className="nx-home">
    <section className="nx-hero">
      <div className="nx-hero-image" aria-hidden="true" />
      <div className="nx-hero-vignette" aria-hidden="true" />
      <div className="nx-hero-lines" aria-hidden="true" />
      <div className="nx-shell nx-hero-shell">
        <div className="nx-hero-rail" aria-hidden="true"><span>BIT</span><i></i><span>MESRA</span><i></i><span>1955</span></div>
        <div className="nx-hero-copy">
          <div className="nx-status"><i></i><span>Deemed to be University · Ranchi, Jharkhand</span></div>
          <h1>Built to imagine<br/><em>what comes next.</em></h1>
          <p>Seven decades of engineering ambition, research and public purpose—on a 780-acre residential campus where disciplines are meant to collide.</p>
          <div className="nx-hero-actions">
            <Link href="/admissions" className="nx-button nx-button-bright">Explore admissions <Arrow/></Link>
            <Link href="/academics" className="nx-button nx-button-ghost">Discover academics</Link>
          </div>
        </div>
        <div className="nx-hero-index">
          <div className="nx-hero-seal"><span>Est.</span><strong>1955</strong><small>Mesra · Ranchi</small></div>
          <div className="nx-hero-metric"><strong>71+</strong><span>years of legacy</span></div>
          <div className="nx-hero-metric"><strong>79</strong><span>programmes offered</span></div>
          <div className="nx-hero-metric"><strong>901</strong><span>faculty records indexed</span></div>
        </div>
      </div>
      <div className="nx-pulse">
        <div className="nx-shell nx-pulse-inner">
          <span className="nx-pulse-label"><i></i> Institute pulse</span>
          <p>Special Round Admission Notification / Internal Branch Sliding for M.Tech. Candidates</p>
          <Link href="/search?q=Admission%20Notification">Open notice <span>↗</span></Link>
        </div>
      </div>
    </section>

    <section className="nx-section nx-shell nx-intro">
      <div className="nx-intro-heading">
        <span className="nx-overline">One university · many journeys</span>
        <h2>Don&apos;t learn the website.<br/><em>Tell it what you need.</em></h2>
      </div>
      <div className="nx-intro-copy">
        <p>The development site exposes a large institutional information set. This prototype keeps that breadth, but reorganises the experience around the people actually looking for it.</p>
        <div className="nx-proof-line"><span>60 fresh public pages</span><span>901 current faculty records</span><span>3,883 archive records</span></div>
      </div>
    </section>

    <section className="nx-shell nx-journeys" aria-label="Visitor journeys">
      {journeys.map((journey) => (
        <Link key={journey.num} href={journey.href} className={`nx-journey nx-journey-${journey.accent}`}>
          <span className="nx-journey-num">{journey.num}</span>
          <div><span className="nx-overline">{journey.label}</span><h3>{journey.title}</h3><p>{journey.copy}</p></div>
          <i className="nx-round-arrow"><Arrow/></i>
        </Link>
      ))}
    </section>

    <section className="nx-section nx-now">
      <div className="nx-shell">
        <div className="nx-section-head nx-section-head-light">
          <div><span className="nx-overline">The institute in one glance</span><h2>An information architecture<br/>with no dead ends.</h2></div>
          <p>Every major domain surfaced on the audited development site remains reachable—from governance and admissions to research, support cells, alumni and directories.</p>
        </div>
        <div className="nx-domain-grid">
          {NAV_SECTIONS.map((section, index) => (
            <Link key={section.slug} href={`/${section.slug}`} className="nx-domain-card">
              <span>{String(index + 1).padStart(2,"0")}</span>
              <div><h3>{section.title}</h3><p>{section.intro}</p></div>
              <b>Explore <Arrow/></b>
            </Link>
          ))}
        </div>
        <div className="nx-utility-dock">
          <span>Fast lane</span>
          <Link href="/search?q=Academic%20Calendar">Academic calendar</Link>
          <Link href="/faculty">Faculty directory</Link>
          <Link href="/search?q=notice">Notices</Link>
          <a href="https://erpportal.bitmesra.ac.in/" target="_blank" rel="noreferrer">Student ERP ↗</a>
          <Link href="/contact">Contact</Link>
        </div>
      </div>
    </section>

    <section className="nx-section nx-shell nx-academics">
      <div className="nx-section-head">
        <div><span className="nx-overline">Academic ecosystem</span><h2>Choose a level.<br/><em>Keep a horizon.</em></h2></div>
        <p>Programme discovery should feel like exploration, not a PDF hunt. Start with the academic level, then move into departments, people and source material.</p>
      </div>
      <AcademicSwitcher />
      <div className="nx-department-marquee">
        <div className="nx-dept-title"><span>20 departments & centres</span><Link href="/departments">View directory ↗</Link></div>
        <div className="nx-dept-grid">
          {DEPARTMENTS.map((department, index) => (
            <Link href={`/search?q=${encodeURIComponent(department)}`} key={department}><span>{String(index + 1).padStart(2,"0")}</span>{department}</Link>
          ))}
        </div>
      </div>
    </section>

    <section className="nx-research">
      <div className="nx-shell nx-research-shell">
        <div className="nx-research-heading">
          <div className="nx-orbit"><Orbit/></div>
          <span className="nx-overline">Research at BIT</span>
          <h2>Serious questions<br/>need <em>crossing lines.</em></h2>
          <p>Three themes highlighted by the development site, reframed as an immersive research gateway with direct routes into the indexed source material.</p>
          <Link href="/research" className="nx-arrow-link nx-arrow-link-light">Enter the research ecosystem <span>↗</span></Link>
        </div>
        <div className="nx-research-stack">
          <Link href="/content/node-44" className="nx-research-card nx-research-card-large">
            <img src="/media/research-3.png" alt=""/>
            <div><span>01 · Intelligent systems</span><h3>AI, Cybersecurity<br/>& Data Science</h3><p>Intelligence, data-driven methods and secure digital infrastructure.</p><b>Explore theme ↗</b></div>
          </Link>
          <div className="nx-research-pair">
            <Link href="/content/node-43" className="nx-research-card"><img src="/media/research-2.png" alt=""/><div><span>02 · Energy transition</span><h3>Sustainable Energy & Electric Mobility</h3><b>Explore ↗</b></div></Link>
            <Link href="/content/node-42" className="nx-research-card"><img src="/media/research-1.png" alt=""/><div><span>03 · Beyond Earth</span><h3>Space Engineering & Rocketry</h3><b>Explore ↗</b></div></Link>
          </div>
        </div>
      </div>
    </section>

    <section className="nx-section nx-legacy">
      <div className="nx-shell">
        <div className="nx-section-head">
          <div><span className="nx-overline">Legacy is a launchpad</span><h2>History, without<br/><em>living in the past.</em></h2></div>
          <p>The story of BIT works best when milestones explain the institution&apos;s character: practical education, early bets on emerging fields and a culture of building.</p>
        </div>
        <div className="nx-legacy-stage">
          <div className="nx-legacy-photo"><img src="/media/hero-6.jpeg" alt="BIT Mesra campus"/><span>Mesra · Ranchi · 23.412° N</span></div>
          <div className="nx-legacy-list">
            {legacy.map((item, index) => <article key={item.year}><span>{String(index + 1).padStart(2,"0")}</span><strong>{item.year}</strong><div><h3>{item.title}</h3><p>{item.copy}</p></div></article>)}
            <Link href="/about" className="nx-arrow-link">Read the BIT story <span>↗</span></Link>
          </div>
        </div>
      </div>
    </section>

    <section className="nx-people">
      <div className="nx-shell nx-people-shell">
        <div className="nx-people-copy">
          <span className="nx-overline">People of BIT</span>
          <h2>Find the person<br/>behind the field.</h2>
          <p>The audited development site contains 901 public faculty records across 76 directory pages. Here they become one searchable, filterable directory instead of a long paginated list.</p>
          <form action="/faculty" className="nx-faculty-search"><label htmlFor="faculty-home-search">Search the directory</label><div><input id="faculty-home-search" name="q" placeholder="Name, department or designation"/><button type="submit">Search <span>↗</span></button></div></form>
          <Link href="/faculty" className="nx-arrow-link">Browse all 901 indexed records <span>↗</span></Link>
        </div>
        <div className="nx-people-collage">
          {featured.map((member, index) => (
            <a className={`nx-person nx-person-${index + 1}`} href={member.profile} target="_blank" rel="noreferrer" key={member.profile}>
              {member.photo ? <img src={member.photo} alt={member.alt || member.name}/> : <div className="nx-person-placeholder">BIT</div>}
              <span>{member.department}</span><strong>{member.name}</strong><small>{member.designation}</small>
            </a>
          ))}
          <div className="nx-people-count"><strong>901</strong><span>public faculty<br/>records indexed</span></div>
        </div>
      </div>
    </section>

    <section className="nx-section nx-shell nx-campuses">
      <div className="nx-section-head">
        <div><span className="nx-overline">One institute · many places</span><h2>A network with<br/><em>Mesra at its heart.</em></h2></div>
        <p>Campus discovery uses the same visual system and information hierarchy, so moving between locations never feels like moving between unrelated websites.</p>
      </div>
      <div className="nx-campus-map">
        <div className="nx-campus-main">
          <img src="/media/campus-mesra.png" alt="BIT Mesra campus"/>
          <div><span>Main residential campus</span><h3>BIT Mesra</h3><p>Ranchi, Jharkhand · 780 acres</p><Link href="/content/groups-1">Explore Mesra ↗</Link></div>
        </div>
        <div className="nx-campus-list">
          {CAMPUSES.slice(1).map((campus, index) => <Link key={campus.name} href={campus.href}><span>{String(index + 2).padStart(2,"0")}</span><img src={campus.image} alt=""/><div><small>{campus.role}</small><strong>BIT {campus.name}</strong></div><b>↗</b></Link>)}
        </div>
      </div>
    </section>

    <section className="nx-section nx-updates">
      <div className="nx-shell nx-updates-grid">
        <div className="nx-noticeboard">
          <div className="nx-mini-head"><div><span className="nx-overline">Noticeboard</span><h2>What changed?</h2></div><Link href="/search?q=notice">All notices ↗</Link></div>
          <div className="nx-notice-list">
            {NOTICES.map((notice, index) => <Link href={`/search?q=${encodeURIComponent(notice.title)}`} key={notice.title}><span>{String(index + 1).padStart(2,"0")}</span><div><small>{notice.date} · {notice.tag}</small><h3>{notice.title}</h3></div><b>↗</b></Link>)}
          </div>
        </div>
        <aside className="nx-events">
          <span className="nx-overline">Upcoming</span><h2>On campus</h2>
          {EVENTS.map(event => <Link href={`/search?q=${encodeURIComponent(event.title)}`} key={event.title}><div className="nx-event-date"><strong>{event.day}</strong><span>{event.mon}</span></div><div><h3>{event.title}</h3><p>{event.meta}</p></div><b>↗</b></Link>)}
          <Link href="/search?q=events" className="nx-events-all">See all indexed events →</Link>
        </aside>
      </div>
    </section>

    <section className="nx-index-section">
      <div className="nx-shell nx-index-grid">
        <div>
          <span className="nx-overline">No information sacrificed</span>
          <h2>Beautiful at the surface.<br/><em>Complete underneath.</em></h2>
          <p>The redesign does not win by deleting the difficult parts of a university website. It layers a clear interface over the information we actually captured.</p>
        </div>
        <div className="nx-index-stats">
          <Link href="/source-map"><strong>60</strong><span>fresh public development-site pages</span><b>Source map ↗</b></Link>
          <Link href="/faculty"><strong>901</strong><span>current faculty directory records</span><b>Faculty ↗</b></Link>
          <Link href="/search"><strong>3,883</strong><span>older structured archive records, clearly labelled</span><b>Unified search ↗</b></Link>
          <Link href="/departments"><strong>20</strong><span>departments & centres surfaced for discovery</span><b>Departments ↗</b></Link>
        </div>
      </div>
    </section>

    <section className="nx-final-cta">
      <div className="nx-final-image" aria-hidden="true"></div>
      <div className="nx-shell nx-final-inner">
        <span className="nx-overline">Admissions 2026–27</span>
        <h2>Your next chapter<br/>can start at Mesra.</h2>
        <p>Find the programme, requirements and application route that fit where you want to go.</p>
        <div><Link href="/admissions" className="nx-button nx-button-bright">Explore admissions <Arrow/></Link><Link href="/search" className="nx-button nx-button-ghost">Search everything</Link></div>
      </div>
    </section>
  </div>;
}
