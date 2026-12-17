"use client";

import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { Loader } from "@/components/ui/loader";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = ["What did you build at IBM?", "Tell me about Forge", "Are you available?"];

/**
 * Chat grounded in site.ts (see lib/persona.ts), answered in first person by /api/ask.
 * Not modal: the page stays usable behind it.
 */
function useVerse() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setOn(root.hasAttribute("data-verse"));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-verse"] });
    return () => mo.disconnect();
  }, []);
  return on;
}

/** Spider-Society glyph for the watch face. */
const Glyph = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <ellipse cx="12" cy="9" rx="2.2" ry="2.6" />
    <ellipse cx="12" cy="15" rx="2.8" ry="3.6" />
    <path d="M10 8 6.5 4 4 5.5M14 8l3.5-4 2.5 1.5M9.6 11 5 9.5 2.5 11M14.4 11l4.6-1.5 2.5 1.5M9.6 14 5 15.5 3.5 19M14.4 14l4.6 1.5 1.5 3.5M10 17.5 7.5 21M14 17.5l2.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Spidey in the same flat, ink-outlined style as the hammock Spidey (Spidey.tsx), standing with
 *  his arms up. `head` draws just the mask; the tracker hangs the full figure upside down. */
const Mascot = ({ head, className }: { head?: boolean; className?: string }) => (
  <svg
    viewBox={head ? "11 0 18 19" : "7 0 26 52"}
    className={className ?? (head ? "tk-head" : "tk-mascot")}
    aria-hidden
    stroke="#141218"
    strokeWidth="1.3"
    strokeLinejoin="round"
    strokeLinecap="round"
    overflow="visible"
  >
    {!head && (
      <>
        <path d="M15.5 32 14.5 47h5l.5-15z" fill="#2546d8" />
        <path d="M24.5 32 25.5 47h-5l-.5-15z" fill="#2546d8" />
        <path d="M14.3 44h5.4l-.2 6h-5.6z" fill="#e2283b" />
        <path d="M25.7 44h-5.4l.2 6h5.6z" fill="#e2283b" />
        <path d="M12.5 18.5 9 9.5l3-1.5 3.5 9M27.5 18.5 31 9.5l-3-1.5-3.5 9" fill="#2546d8" />
        <path d="M12 17.5h16l-2.5 15h-11z" fill="#2546d8" />
        <path d="M15 17.5h10l-1.6 15h-6.8z" fill="#e2283b" />
        <path d="M20 21.5v6M17.6 22.6l4.8 3.8M22.4 22.6l-4.8 3.8" strokeWidth="0.9" />
      </>
    )}
    <ellipse cx="20" cy="9.5" rx="7.2" ry="8.2" fill="#e2283b" />
    <path d="M20 1.3v16.4M12.9 9.5h14.2M15 3.6l10 11.8M25 3.6 15 15.4" strokeWidth="0.45" opacity="0.6" />
    <g fill="#fff" strokeWidth="1.1">
      <path d="M18.6 9.6c-.6 2.2-3 3-4.8 2.1-.6-2.2.6-4.6 2.6-5.1.9 1 1.9 1.8 2.2 3z" />
      <path d="M21.4 9.6c.6 2.2 3 3 4.8 2.1.6-2.2-.6-4.6-2.6-5.1-.9 1-1.9 1.8-2.2 3z" />
    </g>
  </svg>
);

export function Ask() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);
  // Phones: the panel is a full-screen sheet sized to the visual viewport, so the keyboard never covers the input.
  const [vv, setVv] = useState<{ top: number; height: number } | null>(null);
  // In the verse the chat becomes a Spider-Society wrist tracker (styles: globals.css, "Tracker").
  const verse = useVerse();

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("ask:open", show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("ask:open", show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const v = window.visualViewport;
    if (!open || !v) return;
    const isPhone = () => window.matchMedia("(max-width: 639px)").matches;
    const sync = () => setVv(isPhone() ? { top: v.offsetTop, height: v.height } : null);
    sync();
    // The page behind a full-screen sheet shouldn't scroll.
    const root = document.documentElement;
    const prev = root.style.overflow;
    if (isPhone()) root.style.overflow = "hidden";
    v.addEventListener("resize", sync);
    v.addEventListener("scroll", sync);
    return () => {
      v.removeEventListener("resize", sync);
      v.removeEventListener("scroll", sync);
      root.style.overflow = prev;
      setVv(null);
    };
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [msgs]);

  const send = async (q: string) => {
    q = q.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setText("");
    setBusy(true);

    const fill = (content: string) =>
      setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content }]);

    abort.current = new AbortController();
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: abort.current.signal,
      });
      if (!res.ok || !res.body) {
        fill(res.status === 429 ? "Give me a minute, then ask again." : "I'm offline right now. Email works.");
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        fill(acc);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") fill("I'm offline right now. Email works.");
    } finally {
      setBusy(false);
      input.current?.focus({ preventScroll: true });
    }
  };

  return (
    <>
    <div className={`fixed right-4 bottom-4 z-40 transition-[opacity,scale] duration-300 ease-[var(--ease-out)] sm:right-6 sm:bottom-6 ${open ? "pointer-events-none scale-90 opacity-0" : ""}`}>
      <Magnetic intensity={0.3} range={120}>
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Ask me anything"
      aria-hidden={open}
      tabIndex={open ? -1 : 0}
      className={`${verse ? "tracker-watch " : ""}group relative grid size-14 place-items-center rounded-full bg-fg text-bg shadow-lg transition-[background-color,scale] duration-300 ease-[var(--ease-out)] hover:bg-accent hover:scale-105`}
    >
      {verse ? <Glyph /> : (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
      </svg>
      )}
      <span className="label pointer-events-none absolute right-full mr-3 rounded-full bg-fg px-3 py-1.5 whitespace-nowrap !text-bg opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        {verse ? "Spidey tracker" : "Ask me"}
      </span>
    </button>
      </Magnetic>
    </div>
    <div
      role="dialog"
      aria-label="Ask Devin"
      aria-hidden={!open}
      inert={!open}
      style={vv ? { top: vv.top, height: vv.height } : undefined}
      data-open={open || undefined}
      className={`${verse ? "tracker " : ""}fixed inset-x-0 top-0 z-40 flex h-dvh w-full flex-col border-line bg-bg ${verse ? "transition-opacity duration-150" : "transition-[translate,opacity] duration-500"} ease-[var(--ease-out)] sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:h-[min(34rem,80dvh)] sm:w-[24rem] sm:rounded-[20px] sm:border sm:shadow-2xl ${open ? "translate-y-0 opacity-100" : `pointer-events-none opacity-0 ${verse ? "" : "translate-y-6"}`}`}
    >
      {verse ? (
      <>
      <div className="tk-top">
        <span className="tk-badge tk-eyes" aria-hidden><i /><i /></span>
        <span className="tk-plate">Spidey<Mascot head /><span>Tracker</span></span>
        <button type="button" onClick={() => setOpen(false)} className="tk-badge tk-close" aria-label="Close the tracker">
          <svg viewBox="0 0 7 7" width="14" height="14" fill="currentColor" shapeRendering="crispEdges" aria-hidden><path d="M0 0h2v1H0zM1 1h2v1H1zM2 2h3v1H2zM3 3h1v1H3zM2 4h3v1H2zM1 5h2v1H1zM0 6h2v1H0zM5 0h2v1H5zM4 1h2v1H4zM4 5h2v1H4zM5 6h2v1H5z" /></svg>
        </button>
      </div>
      <div className="tk-tabs" aria-hidden><i>A</i><i>S</i><i>K</i></div>

      <div className="tk-wrap">
      <div ref={log} className="tk-screen" aria-live="polite">
        {msgs.length === 0 ? (
          <div className="tk-welcome">
            <div className="tk-drop" aria-hidden><Mascot className="tk-hang" /></div>
            <p>Welcome to the Spidey Tracker. Ask anything to log a sighting of Devin across the multiverse.</p>
            <div className="tk-load" aria-hidden>{Array.from({ length: 9 }, (_, k) => <i key={k} style={{ animationDelay: `${k * 0.12}s` }} />)}</div>
            <p className="tk-dim">Choose a lead and start tracking</p>
            <div className="tk-leads">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="tk-btn">{s}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="tk-log">
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="tk-user">{m.content}</div>
              ) : (
                <div key={i} className="tk-sighting">
                  <span className="tk-sighting-head" aria-hidden><b>00 00</b><Mascot head /><b>00 00</b></span>
                  <div className="tk-sighting-body">{m.content || <Loader variant="typing" size="sm" className="py-1.5" />}</div>
                </div>
              ),
            )}
          </div>
        )}
      </div>
      <div className="tk-status" aria-hidden>
        <span>Sightings <b>{String(msgs.filter((m) => m.role === "assistant" && m.content).length).padStart(3, "0")}</b></span>
      </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="tk-bar"
      >
        <span className="tk-sprite" aria-hidden><Mascot /></span>
        <input
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          placeholder="Ask me anything"
          aria-label="Your question"
          className="tk-input"
        />
        <button type="submit" disabled={busy || !text.trim()} className="tk-send" aria-label="Send">
          <svg width="18" height="18" viewBox="0 0 8 8" fill="currentColor" aria-hidden shapeRendering="crispEdges"><path d="M0 1h1v6H0zM1 2h1v4H1zM2 3h1v2H2zM4 1h1v6H4zM5 2h1v4H5zM6 3h1v2H6z" /></svg>
        </button>
      </form>
      </>
      ) : (
      <>
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-line px-4">
        <span className="label">Ask me</span>
        <button type="button" onClick={() => setOpen(false)} className="label -mr-3 h-11 px-3 text-fg hover:text-accent">
          Close
        </button>
      </div>

      <div ref={log} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
        {msgs.length === 0 && (
          <div className="flex flex-col items-start gap-2">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className={"rounded-full border border-line px-3 py-1.5 text-left text-sm transition-colors max-sm:py-3 hover:border-accent hover:text-accent"}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "ml-10 rounded-2xl bg-fg px-3.5 py-2 text-sm text-bg" : "mr-6 text-[0.95rem] leading-relaxed whitespace-pre-wrap"}
          >
            {m.content || <Loader variant="typing" size="sm" className="py-1.5" />}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex shrink-0 items-center gap-2 border-t border-line px-4"
      >
        <input
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          placeholder="Ask anything"
          aria-label="Your question"
          className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted sm:text-sm"
        />
        <button type="submit" disabled={busy || !text.trim()} className="label h-11 px-2 text-fg hover:text-accent disabled:opacity-30">
          Send
        </button>
      </form>
      </>
      )}
    </div>
    </>
  );
}
