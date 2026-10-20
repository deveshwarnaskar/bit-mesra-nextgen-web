import Link from "next/link";

const searchHref = (label:string) => `/search?q=${encodeURIComponent(label)}`;

const groups = [
  ["Institution", ["Mandatory Disclosure","Career","Tender","JRF/SRF","Annual Report","NIRF","Right To Information (RTI)","FAQ"]],
  ["Student & community", ["Anti-Ragging Cell","Grievance Redressal","SC/ST Cell","ICC","Equal Opportunity Cell","Women Development Cell","Value Education Cell","Institute Caution Money Refund"]],
  ["Academic & digital", ["IQAC","AICTE","IIC BIT Mesra","AICTE IDEA Lab","Matlab Portal","ICT Cell","Apply for Institute Webmail","Register for MS Teams"]],
  ["More from BIT", ["Media Cell","BIT STEP","E-Booklet (BIT Plants)","List of Holidays","Conduct/Discipline and Appeal Rules","Quarter Allotment Notice","Ombudsperson in BIT Mesra","Information Corner"]],
] as const;

const mapUrl = "https://www.google.com/maps/search/?api=1&query=Birla+Institute+of+Technology+Mesra+Ranchi";
const mapEmbed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3661.3336971727745!2d85.4373260758897!3d23.412309901670756!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f4fb53f0c27be7%3A0x66180c1cf3c5e704!2sBirla%20Institute%20of%20Technology%20-%20Mesra!5e0!3m2!1sen!2sin!4v1742293192390!5m2!1sen!2sin";
const otherNavigation = [
 ["Old Website", "https://archive.bitmesra.ac.in/"],
 ["Apply for Institute Webmail", searchHref("Apply for Institute Webmail")],
 ["ICT Cell", "https://bitmesra.ac.in/content/1/445"],
 ["List of Holidays", "https://bitmesra.ac.in/content/1/405"],
 ["DST Purse", "https://bitmesra.ac.in/purse"],
 ["Blog", "https://bitmesra.ac.in/blog"],
 ["Register for MS Teams", searchHref("Register for MS Teams")],
 ["Right To Information (RTI)", searchHref("Right To Information (RTI)")],
] as const;

const campuses = [
  ["Mesra","/content/groups-1"], ["Patna","/content/groups-2"], ["Jaipur","/content/groups-3"], ["Deoghar","/content/groups-4"], ["Noida","/content/groups-5"], ["Kolkata","/content/groups-14"]
] as const;

export function Footer(){return <footer id="bit-guide-footer" className="site-footer nx-footer">
  <div className="footer-glow"></div>
  <div className="shell nx-footer-lead">
    <div><span>Birla Institute of Technology</span><h2>Mesra is a place.<br/>BIT is a network.</h2></div>
    <div className="nx-footer-campuses">{campuses.map(([name,href])=><Link href={href} key={name}>BIT {name}<span>↗</span></Link>)}</div>
  </div>
  <div className="shell footer-top nx-footer-top">
    <div className="footer-brand"><img src="/media/bit-logo-white.svg" alt=""/><h2>BIT Mesra</h2><p><a href={mapUrl} target="_blank" rel="noreferrer">Mesra, Ranchi, Jharkhand 835215, India</a></p><div className="footer-contact"><a href="tel:+916512276052">+91 651 2276052</a><a href="mailto:registrar@bitmesra.ac.in">registrar@bitmesra.ac.in</a></div><div className="nx-footer-cta"><a href="https://erpportal.bitmesra.ac.in/" target="_blank" rel="noreferrer">Student ERP ↗</a><Link href="/search">Search everything ↗</Link></div></div>
    {groups.map(([title,items])=><details className="footer-group" key={title}><summary>{title}<span aria-hidden="true">+</span></summary><div>{items.map(item=><Link href={searchHref(item)} key={item}>{item}</Link>)}</div></details>)}
    <div className="v30-footer-map"><iframe title="BIT Mesra campus location on Google Maps" src={mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /><a href={mapUrl} target="_blank" rel="noreferrer" className="v30-map-link">Open in Maps ↗</a></div>
    <nav className="v30-footer-other" aria-labelledby="footer-other-navigation"><h3 id="footer-other-navigation">Other Navigation</h3><div>{otherNavigation.map(([label,href])=><Link key={label} href={href}>{label}</Link>)}</div></nav>
  </div>
  <div className="shell footer-bottom nx-footer-bottom"><p>© 2026 Birla Institute of Technology, Mesra · Concept prototype</p><div><Link href="/source-map">Complete content index</Link><span>•</span><Link href="/faculty">Faculty directory</Link><span>•</span><a href="https://bitmesra.ac.in/virtual-tour/" target="_blank" rel="noreferrer">Virtual tour ↗</a></div></div>
</footer>}
