import Link from "next/link";

const groups = [
  ["Institute", ["Mandatory Disclosure","Career","Information Corner","Annual Report","NIRF","Right To Information (RTI)"]],
  ["Student services", ["Anti-Ragging Cell","Grievance Redressal","ICC","SC/ST Cell","Women Development Cell","List of Holidays"]],
  ["Digital", ["ERP","Apply for Institute Webmail","ICT Cell","Matlab Portal","Register for MS Teams","Old Website"]],
] as const;

export function Footer(){return <footer className="site-footer">
  <div className="footer-glow"></div>
  <div className="shell footer-top">
    <div className="footer-brand"><img src="/media/bit-logo-white.svg" alt=""/><h2>BIT Mesra</h2><p>Mesra, Ranchi, Jharkhand 835215, India</p><div className="footer-contact"><a href="tel:+916512276052">+91 651 2276052</a><a href="mailto:registrar@bitmesra.ac.in">registrar@bitmesra.ac.in</a></div></div>
    {groups.map(([title,items])=><div className="footer-group" key={title}><h3>{title}</h3>{items.map(item=><Link href={`/search?q=${encodeURIComponent(item)}`} key={item}>{item}</Link>)}</div>)}
  </div>
  <div className="shell footer-bottom"><p>© 2026 Birla Institute of Technology, Mesra · Concept prototype</p><div><Link href="/source-map">Content coverage</Link><span>•</span><a href="https://bitm.cygnusdvlp.in/" target="_blank" rel="noreferrer">Supplied development site ↗</a></div></div>
</footer>}
