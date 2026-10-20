"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent } from "react";
import { ArrowsOutCardinal, ArrowUpRight, PaperPlaneTilt, X } from "@phosphor-icons/react";
import { answerGuideQuestion } from "@/lib/bit-guide-replies";
import type { GuideReply } from "@/lib/bit-guide-replies";

const corners = ["bottom-right", "bottom-left", "top-left", "top-right"] as const;
type Corner = typeof corners[number];
type Message = GuideReply & { id: number; role: "user" | "assistant" };
const greeting: Message = { id: 0, role: "assistant", text: "Hi! I can help you find admissions, programmes, facilities and campus information." };

export function BitGuide() {
  const [corner, setCorner] = useState<Corner>("bottom-right");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [positionStatus, setPositionStatus] = useState("");
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const request = useRef<AbortController | null>(null);
  const suppressClick = useRef(false);
  const drag = useRef({ x: 0, y: 0, dx: 0, dy: 0, left: 0, top: 0, width: 0, height: 0, active: false, moved: false });


  useEffect(() => {
    const element = root.current;
    const apply = document.querySelector<HTMLElement>(".v9-opening-bottom .v9-cta");
    if (!element || !apply) return;
    const header = document.querySelector("header");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const button = apply.getBoundingClientRect();
      element.style.setProperty("--guide-intro-right", `${Math.max(16, innerWidth - button.right)}px`);
      element.style.setProperty("--guide-intro-bottom", `${innerHeight - button.top + 10}px`);
      element.style.setProperty("--guide-intro-header", `${header?.getBoundingClientRect().bottom ?? 82}px`);
      element.dataset.introAnchor = "true";
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const resize = new ResizeObserver(schedule);
    resize.observe(apply);
    if (header) resize.observe(header);
    const stage = apply.closest(".v9-cinema-stage");
    if (stage) resize.observe(stage);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  useEffect(() => () => { request.current?.abort(); }, []);
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus({ preventScroll: true }); }
    };
    document.addEventListener("keydown", escape);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", escape); };
  }, [open]);
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy, open]);

  const dock = (next: Corner) => {
    setCorner(next);
    setPositionStatus("Chat moved to " + next.replace("-", " ") + ".");
  };
  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const r = event.currentTarget.getBoundingClientRect();
    drag.current = { x: event.clientX, y: event.clientY, dx: 0, dy: 0, left: r.left, top: r.top, width: r.width, height: r.height, active: true, moved: false };
    suppressClick.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = event.clientX - d.x, dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    const topLimit = (document.querySelector("header")?.getBoundingClientRect().bottom || 72) + 10;
    d.dx = Math.max(10 - d.left, Math.min(innerWidth - 10 - d.width - d.left, dx));
    d.dy = Math.max(topLimit - d.top, Math.min(innerHeight - 10 - d.height - d.top, dy));
    event.currentTarget.dataset.dragging = "true";
    event.currentTarget.style.transform = `translate3d(${d.dx}px,${d.dy}px,0)`;
  };
  const endDrag = (event: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (d.moved && !cancelled) {
      const side = d.left + d.dx + d.width / 2 < innerWidth / 2 ? "left" : "right";
      const vertical = d.top + d.dy + d.height / 2 < innerHeight / 2 ? "top" : "bottom";
      dock(`${vertical}-${side}` as Corner);
    }
    suppressClick.current = d.moved;
    event.currentTarget.style.transform = "";
    delete event.currentTarget.dataset.dragging;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const ask = async (text: string) => {
    const question = text.trim().slice(0, 300);
    if (!question || busy || request.current) return;
    setDraft("");
    const outgoing: Message = { id: ++sequence.current, role: "user", text: question };
    setMessages(previous => [...previous, outgoing].slice(-30));
    setBusy(true);
    const controller = new AbortController(); request.current = controller;
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 10000);
    try {
      const answer = await answerGuideQuestion(question, controller.signal);
      const incoming: Message = { ...answer, id: ++sequence.current, role: "assistant" };
      setMessages(previous => [...previous, incoming].slice(-30));
    } catch {
      if (controller.signal.aborted && !timedOut) return;
      const fallback: Message = { id: ++sequence.current, role: "assistant", text: "The search took too long. Please try again, or use the site search.", links: [{ title: "Site search", href: "/search?q=" + encodeURIComponent(question) }] };
      setMessages(previous => [...previous, fallback].slice(-30));
    } finally { clearTimeout(timeout); request.current = null; if (!controller.signal.aborted || timedOut) setBusy(false); }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void ask(draft); };

  return <div ref={root} className="bit-guide" data-corner={corner}>
    <span className="bit-guide-sr" role="status">{positionStatus}</span>
    {open ? <section id="bit-guide-panel" className="bit-guide-panel" role="dialog" aria-modal="false" aria-labelledby="bit-guide-title">
      <header className="bit-guide-header">
        <div><h2 id="bit-guide-title">BIT Guide</h2><p>Public website assistant</p></div>
        <div className="bit-guide-tools">
          <button type="button" aria-label="Move chat to the next corner" onClick={() => dock(corners[(corners.indexOf(corner) + 1) % corners.length])}><ArrowsOutCardinal aria-hidden="true" /></button>
          <button type="button" aria-label="Close chat" onClick={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}><X aria-hidden="true" /></button>
        </div>
      </header>
      <div className="bit-guide-log" ref={log} role="log" aria-live="polite" aria-relevant="additions" aria-label="Chat messages">
        {messages.map(message => <div className="bit-guide-message" data-role={message.role} key={message.id}>
          <span className="bit-guide-sr">{message.role === "user" ? "You" : "BIT Guide"}: </span><p>{message.text}</p>
          {message.links ? <div className="bit-guide-links">{message.links.map(link => <Link key={link.href} href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}>{link.title}<ArrowUpRight aria-hidden="true" /></Link>)}</div> : null}
        </div>)}
        {messages.length === 1 ? <div className="bit-guide-suggestions">{["Admissions", "Courses", "Campus facilities"].map(topic => <button type="button" key={topic} onClick={() => void ask(topic)}>{topic}</button>)}</div> : null}
        {busy ? <p className="bit-guide-busy" role="status">Looking through the site…</p> : null}
      </div>
      <form className="bit-guide-form" onSubmit={submit}>
        <label className="bit-guide-sr" htmlFor="bit-guide-input">Message BIT Guide</label>
        <div><input id="bit-guide-input" ref={input} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask about BIT Mesra…" maxLength={300} autoComplete="off" enterKeyHint="send" /><button type="submit" aria-label="Send message" disabled={busy || !draft.trim()}><PaperPlaneTilt weight="fill" aria-hidden="true" /></button></div>
        <p>Replies use this site’s public information.</p>
      </form>
    </section> : null}
    <button ref={trigger} type="button" className="bit-guide-trigger" draggable={false} onDragStart={event => event.preventDefault()} aria-label={open ? "Close BIT Guide chat" : "Open BIT Guide chat"} aria-expanded={open} aria-controls={open ? "bit-guide-panel" : undefined} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={event => endDrag(event)} onPointerCancel={event => endDrag(event, true)} onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } setOpen(value => !value); }}>
      <picture><source media="(prefers-reduced-motion: reduce)" srcSet="/media/chatbot/bit-robot-poster.png" /><Image src="/media/chatbot/bit-robot-wave.webp" alt="" width={176} height={176} unoptimized draggable={false} /></picture>
    </button>
  </div>;
}
