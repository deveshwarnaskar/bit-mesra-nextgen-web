import Link from "next/link";
import { NAV_SECTIONS } from "@/data/site";

const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const SearchIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>;

export function Header() {
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <div className="utility-bar">
      <div className="shell utility-inner">
        <div className="utility-links"><Link href="/source-map">Prototype source map</Link><Link href="/faculty">Faculty directory</Link><a href="https://bitmesra.ac.in/" target="_blank" rel="noreferrer">Current website</a></div>
        <div className="utility-links right"><a href="tel:+916512276052">0651 2276052</a><a href="mailto:registrar@bitmesra.ac.in">registrar@bitmesra.ac.in</a></div>
      </div>
    </div>
    <header className="site-header">
      <div className="shell header-main">
        <Link className="brand" href="/" aria-label="BIT Mesra home">
          <img src="/media/bit-logo.svg" alt="" />
          <span><strong>BIT Mesra</strong><small>Birla Institute of Technology</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_SECTIONS.map((section) => (
            <div className="nav-menu" key={section.slug}>
              <Link href={`/${section.slug}`}>{section.slug === "student-life" ? "Student Life" : section.slug === "placements" ? "Placements" : section.slug[0].toUpperCase()+section.slug.slice(1)} <Arrow /></Link>
              <div className="mega-panel">
                <div className="mega-intro"><span>{section.eyebrow}</span><h3>{section.title}</h3><p>{section.intro}</p><Link className="text-link" href={`/${section.slug}`}>Explore section →</Link></div>
                <div className="mega-groups">{section.groups.map((group)=><div key={group.title}><h4>{group.title}</h4>{group.items.slice(0,6).map(item=><Link key={item.label} href={item.href}>{item.label}</Link>)}</div>)}</div>
              </div>
            </div>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="icon-button" href="/search" aria-label="Search"><SearchIcon/></Link>
          <a className="erp-button" href="https://erpportal.bitmesra.ac.in/" target="_blank" rel="noreferrer">ERP <span>↗</span></a>
          <details className="mobile-menu">
            <summary aria-label="Open menu"><span></span><span></span><span></span></summary>
            <div className="mobile-sheet"><div className="mobile-sheet-head"><strong>Explore BIT Mesra</strong></div>
              {NAV_SECTIONS.map(section=><details key={section.slug}><summary>{section.title}<span>＋</span></summary><div>{section.groups.flatMap(g=>g.items).slice(0,10).map(item=><Link key={item.label} href={item.href}>{item.label}</Link>)}<Link className="mobile-all" href={`/${section.slug}`}>View all →</Link></div></details>)}
              <div className="mobile-quick"><Link href="/faculty">Faculty directory</Link><Link href="/search">Search</Link><a href="https://erpportal.bitmesra.ac.in/">ERP portal ↗</a></div>
            </div>
          </details>
        </div>
      </div>
    </header>
  </>;
}
