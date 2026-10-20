type GuideLink = { title: string; href: string };
export type GuideReply = { text: string; links?: GuideLink[] };

const stopWords = new Set("a an the is are was do does can could would should i me my we you your tell please about what where when how to of for in at on bit mesra want know".split(" "));

export async function answerGuideQuestion(question: string, signal: AbortSignal): Promise<GuideReply> {
  const q = question.toLowerCase();
  if (/^(hi|hello|hey|thanks|thank you)[!.\s]*$/.test(q)) return { text: "Hi! Ask me about admissions, programmes, research, facilities or campus contacts." };
  if (/admission|apply|application|enquir/.test(q) && !/fee|cost|deadline|eligib|last date/.test(q)) return {
    text: "The Admissions page brings together programme information and enquiry options. You can also check the admission notice board on the home page.",
    links: [{ title: "Admissions", href: "/admissions" }, { title: "Admission notice board", href: "/#notice-board" }],
  };
  if (/course|programme|program|undergrad|postgrad|ph\.?d|academics/.test(q) && !/fee|cost|eligib/.test(q)) return {
    text: "Explore undergraduate, postgraduate, Ph.D. and online programmes through Academic Programs.",
    links: [{ title: "Academic Programs", href: "/academics" }, { title: "Departments", href: "/departments" }],
  };
  if (/facilit|library|hostel|sports|student life|campus life/.test(q)) return {
    text: "The Student Life page is the starting point for campus facilities, library resources, hostels and student services.",
    links: [{ title: "Student Life and campus facilities", href: "/student-life" }],
  };
  if (/research|grant|laborator/.test(q)) return {
    text: "You can explore research areas and sponsored projects in Research at BIT Mesra.",
    links: [{ title: "Research and sponsored projects", href: "/#research" }, { title: "Research information", href: "/research" }],
  };
  if (/contact|address|located|location|where.*campus/.test(q)) return {
    text: "BIT Mesra is in Mesra, Ranchi, Jharkhand 835215, India. The registrar contact listed on the site is +91 651 2276052 and registrar@bitmesra.ac.in.",
    links: [{ title: "Campus location and contacts", href: "/#bit-guide-footer" }],
  };
  const query = (q.match(/[\p{L}\p{N}]+/gu) || []).filter(t => !stopWords.has(t)).slice(0, 5).join(" ") || question;
  const searchHref = "/search?q=" + encodeURIComponent(query);
  try {
    const response = await fetch("/api/archive-search?q=" + encodeURIComponent(query), { signal });
    if (!response.ok) throw new Error("Search unavailable");
    const data = await response.json() as { results?: { title?: string; sourceUrl?: string }[] };
    const links = (data.results || []).filter(r => typeof r.title === "string" && typeof r.sourceUrl === "string" && /^https?:\/\//.test(r.sourceUrl)).slice(0, 3).map(r => ({ title: r.title!, href: r.sourceUrl! }));
    return links.length ? { text: "These public pages match your question. Open one for the details.", links: [...links, { title: "See all search results", href: searchHref }] } : {
      text: "I couldn’t find a clear match in the site index. Try a shorter topic, or use the full search below. For dates, fees and eligibility, check the current official notice.",
      links: [{ title: "Search the public site", href: searchHref }],
    };
  } catch (error) {
    if (signal.aborted) throw error;
    return { text: "I couldn’t search the site just now. You can try the full search page.", links: [{ title: "Open site search", href: searchHref }] };
  }
}
