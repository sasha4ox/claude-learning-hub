"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Copy, Lightbulb, Menu, Search, Sparkles, Terminal, X } from "lucide-react";

const lessons = [
  { id: "prompt", group: "01 · PROMPT DESIGN", title: "Give Claude a clear brief", time: "6 min", tag: "CORE IDEA", intro: "A strong prompt removes guesswork. Make the job, context, and expected result visible.", points: ["Role — who is Claude?", "Task — what should it do?", "Context — what does it need?", "Output — what should it return?"], example: "You are a senior React engineer.\n\nTask: Review this component.\nContext: Next.js App Router, TypeScript.\nFocus: correctness, accessibility, edge cases.\nOutput: prioritized findings with fixes." },
  { id: "structure", group: "02 · PROMPT DESIGN", title: "Structure complex instructions", time: "7 min", tag: "PROMPT PATTERN", intro: "Separate instructions into labeled sections so each part has one clear purpose.", points: ["Use headings or XML-style tags", "Keep constraints close to the task", "Mark untrusted input clearly", "Avoid conflicting instructions"], example: "<role>Senior frontend engineer</role>\n<task>Review this component</task>\n<context>Next.js + TypeScript</context>\n<constraints>Do not change public APIs</constraints>\n<output>Findings, severity, suggested fix</output>" },
  { id: "examples", group: "03 · PROMPT DESIGN", title: "Show the pattern", time: "6 min", tag: "FEW-SHOT EXAMPLES", intro: "Examples demonstrate the shape of a good answer when instructions alone are not enough.", points: ["Choose representative cases", "Show input and ideal output", "Include edge cases", "Keep the examples consistent"], example: "Input: \"The API is unavailable\"\nOutput: {\"type\": \"incident\", \"priority\": \"high\"}\n\nInput: \"I need a copy of my invoice\"\nOutput: {\"type\": \"billing\", \"priority\": \"normal\"}" },
  { id: "tools", group: "04 · AGENTS & TOOLS", title: "Understand the tool loop", time: "9 min", tag: "AGENT FLOW", intro: "A tool-enabled model can request actions. Your application executes them and returns the result.", points: ["Model decides a tool is needed", "Model emits a structured tool call", "Application runs the tool", "Tool result returns to the model"], example: "User request\n  ↓\nModel → tool call\n  ↓\nApplication executes tool\n  ↓\nTool result → model\n  ↓\nFinal response" },
  { id: "reliability", group: "05 · PRODUCTION", title: "Design for reliability", time: "8 min", tag: "PRODUCTION THINKING", intro: "Do not rely on a response merely looking correct. Constrain it, validate it, and plan for failure.", points: ["Specify the expected schema", "Validate types and required fields", "Handle errors and timeouts", "Log outcomes and test edge cases"], example: "{\n  \"status\": \"success | error\",\n  \"summary\": \"string\",\n  \"items\": [\"string\"]\n}\n\nValidate before using model output." },
  { id: "longer-not-better", group: "06 · PROMPT DEBUGGING", title: "The prompt that grew longer instead of better", time: "10 min", tag: "DIAGNOSE, DON'T EXPAND", intro: "Six revisions add more words, but the missing output constraint remains. The fix is structural: define the exact label format and demonstrate it with examples.", points: ["One category only", "Exact uppercase labels", "No explanation or extra text", "Examples teach the expected shape"], example: "System: You are a support classifier. Classify each ticket into exactly one of: BILLING, TECHNICAL, ESCALATION. Return only the label. No other text.\n\n<sample_input>My account shows two charges for April.</sample_input>\n<ideal_output>BILLING</ideal_output>\n\n<sample_input>The API keeps returning a 429 error.</sample_input>\n<ideal_output>TECHNICAL</ideal_output>\n\nUser ticket: I was charged twice for the same month." },
  { id: "checkpoint-1", group: "07 · CHECKPOINT", title: "Fix the broken prompt", time: "5 min", tag: "YOUR TURN", intro: "The prompt extracts category, urgency, and a one-sentence summary. It looks plausible — but it never defines the output contract. Rewrite the system prompt so a downstream parser gets exactly what it expects.", points: ["Exactly 3 JSON fields", "Allowed values for category", "Allowed values for urgency", "One-sentence summary · JSON only"], example: "System: \"You are a support ticket processor. Extract the key information from the ticket below.\"\n\nUser: <ticket>My API key stopped working after I rotated it last night. I have a production deployment that is failing. This needs to be fixed immediately.</ticket>" },
  { id: "extended-thinking", group: "08 · REASONING", title: "Extended thinking: calibrate the effort", time: "9 min", tag: "THINKING STRATEGY", intro: "Prompting shapes what Claude produces. Extended thinking shapes how much work it does before answering. Enable it when deeper reasoning is worth the extra token cost — not by default.", points: ["Enable thinking when needed", "Match effort to task depth", "Keep thinking blocks unchanged in tool loops", "Use constrained prompts for mechanical tasks"], example: "Enable extended thinking when the task needs multi-step reasoning or agent planning.\n\nEffort: match depth to the problem.\n\nFor tool loops: carry every thinking block forward exactly as returned — including redacted blocks and signatures.\n\nDo not edit, summarize, or drop thinking blocks." },
  { id: "checkpoint-2", group: "03 · EXTENDED THINKING", title: "Checkpoint 2: Does thinking earn its cost?", time: "3 min", tag: "DECISION EXERCISE", intro: "Match each task to the right extended-thinking decision. There is one correct call per task.", points: ["High-volume classification → leave it off", "Multi-step dependent plan → enable and budget", "Removing thinking blocks → never do this"], example: "1. Classify 50,000 support tickets into three labels overnight.\n2. Plan a multi-step refactor where each step depends on the previous one.\n3. Strip the thinking block out of conversation history to save context before the next tool call." }
];

const moduleOutline = [
  { n: "01", title: "Orientation", items: [] },
  { n: "02", title: "Prompting Craft", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "03", title: "Extended Thinking", items: ["Teaching", "Checkpoint"] },
  { n: "04", title: "Tool-use and Schema Design", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "05", title: "Streaming Responses", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "06", title: "Context Engineering", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "07", title: "Agent Construction", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "08", title: "Agent Memory", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "09", title: "Cumulative Debug Task", items: ["Identify", "Fix"] },
  { n: "10", title: "Multimodal and Batch Ingestion", items: ["Teaching", "Watch Out", "Checkpoint"] },
  { n: "11", title: "Module Wrap-up", items: ["Recap", "Glossary", "Module Complete"] }
];

const quiz = [
  { q: "Which prompt gives Claude the least room to guess?", a: ["Do something useful", "Review this code for XSS; return findings by severity", "Be smart and concise"], correct: 1, why: "A clear task and success criteria make the expected work observable." },
  { q: "Who actually executes a tool call?", a: ["The model itself", "The application / tool runtime", "The user’s browser automatically"], correct: 1, why: "The model requests a tool. Your application executes it and sends the result back." },
  { q: "What should happen before using structured output?", a: ["Assume it is valid JSON", "Validate it against the expected schema", "Remove all fields"], correct: 1, why: "Validation catches missing fields, wrong types, and unexpected values." },
  { q: "After repeated prompt revisions, outputs still vary in capitalization. What is the missing instruction?", a: ["Add more category descriptions", "Specify exact uppercase labels and return-only format", "Ask Claude to be more concise"], correct: 1, why: "The parser needs a precise output contract: exactly one allowed label, in the required case, with no extra text." },
  { q: "Which task is the strongest candidate for extended thinking?", a: ["Convert a date to ISO format", "Classify a short support ticket", "Plan a multi-step sequence with dependent constraints"], correct: 2, why: "Extended thinking is most useful when the model must hold several constraints and reason across dependent steps." },
  { q: "What must happen to thinking blocks in a tool-use loop?", a: ["Summarize them before the next call", "Return them unchanged, including redacted blocks", "Drop them to save context"], correct: 1, why: "The blocks carry signatures. Editing, summarizing, or dropping them can cause the API to reject the next request." }
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [checkpointDraft, setCheckpointDraft] = useState("");
  const [checkpointReveal, setCheckpointReveal] = useState(false);
  const [thinkingChoices, setThinkingChoices] = useState(["","",""]);
  const [thinkingSubmitted, setThinkingSubmitted] = useState(false);
  const [thinkingSkipped, setThinkingSkipped] = useState(false);
  const lesson = lessons[active];
  const progress = Math.round(done.length / lessons.length * 100);
  const filtered = useMemo(() => lessons.filter(x => (x.title + x.group + x.intro).toLowerCase().includes(query.toLowerCase())), [query]);

  const go = (i: number) => { setActive(Math.max(0, Math.min(lessons.length - 1, i))); setAnswer(null); setCheckpointReveal(false); setThinkingSubmitted(false); setThinkingSkipped(false); setThinkingChoices(["","",""]); setMenu(false); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setActive(v => Math.min(lessons.length - 1, v + 1));
      if (e.key === "ArrowLeft") setActive(v => Math.max(0, v - 1));
      if (e.key === "/") { e.preventDefault(); setSearchOpen(true); }
      if (e.key === "Escape") { setSearchOpen(false); setMenu(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const copy = async () => { await navigator.clipboard.writeText(lesson.example); setCopied(true); window.setTimeout(() => setCopied(false), 1300); };
  const mark = () => setDone(v => v.includes(lesson.id) ? v : [...v, lesson.id]);

  return <main className="min-h-screen overflow-hidden">
    <div className="pointer-events-none fixed inset-0 grid-bg opacity-60" />
    <div className="pointer-events-none fixed -left-40 top-10 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />
    <div className="pointer-events-none fixed -right-40 top-1/2 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
    <header className="relative z-20 border-b border-white/[.07]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-8">
        <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet text-xl font-black text-[#17131f]">C</div><div><div className="text-sm font-semibold tracking-wide">CLAUDE <span className="text-violet">LEARNING HUB</span></div><div className="text-[10px] tracking-[.2em] text-white/35">VISUAL STUDY SPACE</div></div></div>
        <div className="hidden items-center gap-5 md:flex"><span className="text-[10px] tracking-[.2em] text-white/40">PRODUCTION-GRADE PROMPTING · MODULE 02</span><a href="./module-02-source.html" target="_blank" rel="noreferrer" className="rounded-xl border border-violet/25 bg-violet/10 px-3 py-2 text-xs text-violet hover:bg-violet/15">Full course · 29 screens ↗</a><button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-white/60"><Search size={14}/> Search <kbd className="ml-2 border border-white/10 px-1">/</kbd></button></div>
        <button onClick={() => setMenu(v => !v)} className="rounded-xl border border-white/10 p-2 md:hidden"><Menu size={18}/></button>
      </div>
    </header>
    <div className="relative z-10 mx-auto grid max-w-[1440px] gap-8 px-5 py-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8 lg:py-10">
      <aside className={`${menu ? "block" : "hidden"} lg:block`}><div className="sticky top-8">
        <div className="mb-4 flex justify-between text-[10px] font-bold tracking-[.2em] text-white/40"><span>COURSE MAP</span><span>{done.length}/{lessons.length}</span></div>
        <div className="mb-6 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet to-mint transition-all" style={{width: progress + "%"}}/></div>
        <nav className="space-y-1">{lessons.map((item, i) => <button key={item.id} onClick={() => go(i)} className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${active === i ? "bg-violet/10 ring-1 ring-violet/20" : "hover:bg-white/[.04]"}`}><span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs ${done.includes(item.id) ? "bg-mint/15 text-mint" : active === i ? "bg-violet text-[#17131f]" : "bg-white/[.06] text-white/40"}`}>{done.includes(item.id) ? <Check size={14}/> : String(i+1).padStart(2,"0")}</span><span><span className="block text-sm font-medium text-white/80">{item.title}</span><span className="mt-1 block text-[10px] text-white/30">{item.time} · {item.group.split(" · ")[1]}</span></span></button>)}</nav>
        <div className="mt-7 border-t border-white/[.07] pt-5">
          <div className="mb-3 text-[10px] font-bold tracking-[.2em] text-white/40">MODULE 02 · COURSE OUTLINE</div>
          <div className="mb-3 rounded-xl border border-violet/20 bg-violet/[.06] p-3">
            <div className="text-xs font-semibold text-violet">Production-Grade Prompting, Agents &amp; Tool Use</div>
            <p className="mt-1 text-[10px] leading-4 text-white/45">Current module · 209 minutes</p>
          </div>
          <div className="space-y-1">
            {moduleOutline.map((m,i)=><details key={m.n} open={m.n==="02"} className="group rounded-xl border border-white/[.06] bg-white/[.015]">
              <summary className={`flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-left ${m.n==="02"?"text-violet":"text-white/65"}`}>
                <span className="w-5 text-[10px] tabular-nums text-white/30">{m.n}</span>
                <span className="flex-1 text-[11px] font-medium leading-4">{m.title}</span>
                {m.n==="02"&&<span className="rounded-full bg-violet/15 px-2 py-0.5 text-[9px] text-violet">HERE</span>}
                <span className="text-[10px] text-white/25 group-open:rotate-90">›</span>
              </summary>
              {m.items.length>0&&<div className="space-y-1 border-t border-white/[.05] px-3 py-2 pl-10">{m.items.map(item=><div key={item} className="text-[10px] leading-5 text-white/35">· {item}</div>)}</div>}
            </details>)}
          </div>
        </div>
        <div className="mt-8 rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><div className="flex items-center gap-2 text-xs font-semibold text-violet"><Lightbulb size={14}/> STUDY TIP</div><p className="mt-2 text-xs leading-5 text-white/45">One idea → one example → one quick check. Learn by doing.</p></div>
        <p className="mt-5 text-[10px] leading-5 text-white/25">Independent study companion.<br/>Not an official Anthropic product.</p>
      </div></aside>
      <section className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-[10px] font-semibold tracking-[.18em] text-white/35"><span className="flex items-center gap-2"><BookOpen size={13}/> {lesson.group}</span><span>{lesson.time} · LESSON {active+1}/{lessons.length}</span></div>
        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#171922]/90 p-6 shadow-glow sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-violet/10"/><div className="pointer-events-none absolute -right-8 -top-12 h-52 w-52 rounded-full border border-violet/[.07]"/>
          <div className="relative"><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/20 bg-violet/10 px-3 py-1.5 text-[10px] font-bold tracking-[.18em] text-violet"><Sparkles size={12}/> {lesson.tag}</div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-.04em] sm:text-5xl lg:text-6xl">{lesson.title}<span className="text-violet">.</span></h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/50 sm:text-lg">{lesson.intro}</p>
            <div className="mt-8 flex flex-wrap gap-2">{lesson.points.map((p,i) => <span key={p} className="rounded-full border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-white/65"><span className="mr-2 text-mint">↗</span>{p}</span>)}</div>
          </div>
          <div className="mt-10 flex items-center justify-between border-t border-white/[.07] pt-5"><div className="text-xs text-white/30"><kbd className="rounded border border-white/10 px-1.5 py-1">←</kbd> <kbd className="rounded border border-white/10 px-1.5 py-1">→</kbd><span className="ml-2">Navigate</span></div><div className="flex gap-2"><button disabled={active===0} onClick={() => go(active-1)} className="rounded-xl border border-white/10 p-2.5 text-white/50 disabled:opacity-20"><ArrowLeft size={16}/></button><button disabled={active===lessons.length-1} onClick={() => go(active+1)} className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#15151b] disabled:opacity-30">Next lesson <ArrowRight size={14}/></button></div></div>
        </div>
        <div className="mt-6 grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="mb-6"><div className="text-[10px] font-bold tracking-[.2em] text-violet">VISUAL MODEL</div><h2 className="mt-2 text-xl font-semibold">{active===3 ? "The tool-use cycle" : active===5 ? "Six passes · more words, same failure" : active===7 ? "Match thinking effort to the task" : "Anatomy of a useful prompt"}</h2></div>
            {active===8 ? <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-mint/25 bg-mint/[.05] p-3"><div className="text-[10px] font-bold tracking-[.15em] text-mint">LEAVE IT OFF</div><p className="mt-2 text-xs leading-5 text-white/55">One-word classification at high volume. Reasoning tokens multiply cost without accuracy gain.</p></div>
                <div className="rounded-xl border border-violet/25 bg-violet/[.05] p-3"><div className="text-[10px] font-bold tracking-[.15em] text-violet">ENABLE + BUDGET</div><p className="mt-2 text-xs leading-5 text-white/55">Multi-step plans with dependencies need a planning step before execution.</p></div>
                <div className="rounded-xl border border-rose-300/25 bg-rose-300/[.05] p-3"><div className="text-[10px] font-bold tracking-[.15em] text-rose-200">NEVER DO THIS</div><p className="mt-2 text-xs leading-5 text-white/55">Do not strip thinking blocks. Their signatures must be carried back unchanged.</p></div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0d0f15] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-white/35">DECISION RULE</div><div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold"><span className="rounded-lg bg-mint/10 px-3 py-2 text-mint">Mechanical / volume</span><span className="text-white/30">→</span><span className="rounded-lg bg-mint/10 px-3 py-2 text-mint">No thinking</span></div><div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold"><span className="rounded-lg bg-violet/10 px-3 py-2 text-violet">Dependent planning</span><span className="text-white/30">→</span><span className="rounded-lg bg-violet/10 px-3 py-2 text-violet">Think + budget</span></div><div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold"><span className="rounded-lg bg-rose-300/10 px-3 py-2 text-rose-200">Tamper with block</span><span className="text-white/30">→</span><span className="rounded-lg bg-rose-300/10 px-3 py-2 text-rose-200">Request rejected</span></div></div>
            </div> : {active===7 ? <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-mint/30 bg-mint/[.06] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-mint">ENABLE</div><div className="mt-2 text-sm font-semibold">Deep reasoning</div><p className="mt-2 text-xs leading-5 text-white/55">Multi-step logic, math derivations, dependent plans, and agent loops across tools.</p></div>
                <div className="rounded-2xl border border-white/10 bg-white/[.025] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-white/45">LEAVE OFF</div><div className="mt-2 text-sm font-semibold">Mechanical work</div><p className="mt-2 text-xs leading-5 text-white/55">Classification, extraction, format conversion, and short factual answers.</p></div>
                <div className="rounded-2xl border border-amber-300/25 bg-amber-300/[.05] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-amber-200">CALIBRATE</div><div className="mt-2 text-sm font-semibold">Effort setting</div><p className="mt-2 text-xs leading-5 text-white/55">Choose depth to match the problem. Thinking tokens cost the same as output tokens.</p></div>
              </div>
              <div className="rounded-2xl border border-violet/25 bg-violet/[.05] p-4">
                <div className="text-[10px] font-bold tracking-[.16em] text-violet">TOOL LOOP · CARRY-BACK RULE</div>
                <div className="mt-4 grid gap-2 sm:grid-cols-4">
                  {[
                    ["01","Model response","Thinking block + signature"],
                    ["02","Tool action","Application executes tool"],
                    ["03","Next API turn","Return thinking block unchanged"],
                    ["04","Continue","Tool result + preserved block"]
                  ].map((x,i)=><div key={x[0]} className="relative rounded-xl border border-white/10 bg-[#0d0f15] p-3"><div className="text-[10px] text-white/35">{x[0]}</div><div className="mt-2 text-xs font-semibold">{x[1]}</div><div className="mt-1 text-[10px] leading-4 text-white/45">{x[2]}</div>{i<3&&<span className="absolute -right-2 top-1/2 z-10 hidden text-violet sm:block">→</span>}</div>)}
                </div>
                <div className="mt-3 rounded-lg bg-rose-300/[.06] px-3 py-2 text-xs text-rose-100/80">Never edit · summarize · drop · redacted blocks also stay intact</div>
              </div>
            </div> : active===3 ? <div className="grid gap-3 sm:grid-cols-4">{[["MODEL","Chooses a tool","border-violet/40 bg-violet/10"],["CALL","Requests action","border-sky-400/40 bg-sky-400/10"],["APP","Executes tool","border-amber-300/40 bg-amber-300/10"],["RESULT","Returns output","border-mint/40 bg-mint/10"]].map((x,i)=><div key={x[0]} className="relative"><div className={`rounded-2xl border p-4 ${x[2]}`}><div className="text-[10px] tracking-[.2em] text-white/40">{x[0]}</div><div className="mt-2 text-sm font-medium">{x[1]}</div></div>{i<3&&<span className="absolute -right-3 top-1/2 z-10 hidden text-violet sm:block">→</span>}</div>)}<div className="sm:col-span-4 flex items-center justify-center gap-2 text-xs text-violet/80"><ArrowDown size={14}/> Tool result becomes context for the next model step ↺</div></div> :
              active===5 ? <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    ["01","Add the category list","Full sentence → parser breaks","border-rose-300/30 bg-rose-300/5"],
                    ["02","Add concise + label only","BILLING / billing → case mismatch","border-rose-300/30 bg-rose-300/5"],
                    ["03","Describe categories","Ambiguous → billing/technical","border-rose-300/30 bg-rose-300/5"],
                    ["04","Forbid two labels","Explanation instead of one label","border-rose-300/30 bg-rose-300/5"],
                    ["05","Add edge-case paragraphs","2,000+ chars → latency ↑, no gain","border-amber-300/30 bg-amber-300/5"],
                    ["06","Schema + 2 examples","Parser works; predicts BILLING every time","border-amber-300/30 bg-amber-300/5"]
                  ].map(x=><div key={x[0]} className={`rounded-xl border p-3 ${x[3]}`}><div className="flex items-center justify-between text-[10px] text-white/40"><span>PASS {x[0]}</span><span>{x[0]==="06"?"✓":"↗"}</span></div><div className="mt-2 text-sm font-semibold">{x[1]}</div><div className="mt-1 text-xs leading-5 text-white/45">{x[2]}</div></div>)}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-rose-300/25 bg-rose-300/[.05] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-rose-200">PASS 4 · DIAGNOSTIC FAILURE</div><div className="mt-2 text-sm font-semibold">Wrong problem identified</div><p className="mt-1 text-xs leading-5 text-white/55">Added category explanations instead of the missing one-label output constraint.</p></div>
                  <div className="rounded-xl border border-amber-300/25 bg-amber-300/[.05] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-amber-200">PASS 5 · ENGINEERING FAILURE</div><div className="mt-2 text-sm font-semibold">More cost, no accuracy gain</div><p className="mt-1 text-xs leading-5 text-white/55">Verbose prompt → verbose output (over 2,000 characters) → higher latency, without better accuracy.</p></div>
                </div>
                <div className="rounded-xl border border-mint/30 bg-mint/[.06] p-4"><div className="text-[10px] font-bold tracking-[.18em] text-mint">THE STRUCTURAL FIX</div><div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold"><span className="rounded-lg bg-white/[.06] px-3 py-2">Exactly one uppercase label</span><span className="text-mint">+</span><span className="rounded-lg bg-white/[.06] px-3 py-2">Input / output examples</span><span className="text-mint">→</span><span className="rounded-lg bg-mint/15 px-3 py-2 text-mint">Parser-safe format</span></div><p className="mt-2 text-xs leading-5 text-white/45">Then test category accuracy separately, especially on ambiguous tickets.</p></div>
              </div> :
              <div className="grid gap-2 sm:grid-cols-2">{[["01","ROLE","Who is Claude?","border-violet/40 bg-violet/10"],["02","TASK","What should it do?","border-sky-400/40 bg-sky-400/10"],["03","CONTEXT","What does it need?","border-mint/40 bg-mint/10"],["04","OUTPUT","What should it return?","border-pink-400/40 bg-pink-400/10"]].map(x=><div key={x[0]} className={`rounded-2xl border p-4 ${x[3]}`}><div className="text-[10px] text-white/40">{x[0]} / {x[1]}</div><div className="mt-2 text-lg font-semibold">{x[2]}</div></div>)}</div>}
            <div className="mt-6 flex gap-3 rounded-xl bg-white/[.035] p-4"><Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-200"/><p className="text-xs leading-5 text-white/55">{active===3 ? "The model requests. Your application executes. The result returns to the model." : active===5 ? "If three re-prompts in a row have not worked, stop adding text. Diagnose which technique is missing." : active===7 ? "Thinking is a deliberate cost decision: use it where deeper planning can change the result." : active===8 ? "Make the call per task: classify at volume, plan with effort, preserve signed blocks." : "Treat a prompt like a compact brief. Each section removes one kind of guesswork."}</p></div>
          </div>
          <div className="rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="flex items-center justify-between"><div><div className="text-[10px] font-bold tracking-[.2em] text-mint">TRY IT</div><h2 className="mt-2 text-xl font-semibold">Practical example</h2></div><Terminal size={20} className="text-white/25"/></div>
            <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f15]"><div className="flex items-center justify-between border-b border-white/[.07] px-4 py-3"><span className="text-[10px] text-white/35">example.txt</span><button onClick={copy} className="flex items-center gap-1.5 text-[10px] text-white/45">{copied?<Check size={12}/>:<Copy size={12}/>} {copied?"Copied":"Copy"}</button></div><pre className="min-h-[190px] whitespace-pre-wrap p-4 text-xs leading-6 text-mint/90">{lesson.example}</pre></div><p className="mt-4 text-xs leading-5 text-white/40">A starting pattern. Adapt it to your use case and test the result.</p>
          </div>
        </div>
        {active===8 && <div className="mt-6 rounded-[24px] border border-violet/20 bg-[#171922]/90 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-[10px] font-bold tracking-[.2em] text-violet">CHECKPOINT 2 · EXTENDED THINKING</div><h2 className="mt-2 text-xl font-semibold">Decide when thinking earns its cost</h2></div><span className="rounded-full border border-violet/20 bg-violet/10 px-3 py-1 text-[10px] text-violet">3 decisions</span></div>
          <p className="mt-3 text-xs leading-5 text-white/55">Match each task to the correct extended-thinking decision. There is one correct call per task.</p>
          {[
            ["Classify 50,000 support tickets into three labels overnight.",["Never do this.","Leave it off.","Enable it, budget for the planning step."],1,"A one-word label needs no reasoning pass. Reasoning tokens on every ticket multiply output cost across 50,000 calls with no accuracy gain."],
            ["Plan a multi-step refactor where each step depends on the previous one.",["Never do this.","Leave it off.","Enable it, budget for the planning step."],2,"Without the reasoning pass the model commits to a plan before working through the dependencies, and the first dependent step fails."],
            ["Strip the thinking block out of conversation history to save context before the next tool call.",["Never do this.","Leave it off.","Enable it, budget for the planning step."],0,"The signature no longer matches and the next request is rejected. Manage accumulated reasoning with context engineering, not by editing the blocks."]
          ].map((item,i)=><div key={i} className="mt-4 rounded-xl border border-white/10 bg-[#0d0f15] p-4">
            <div className="text-sm font-medium leading-6 text-white/85">{item[0]}</div>
            <div className="mt-3 flex flex-wrap gap-2">{item[1].map((option,j)=><button key={option} disabled={thinkingSubmitted||thinkingSkipped} onClick={()=>setThinkingChoices(prev=>prev.map((v,k)=>k===i?String(j):v))} className={`rounded-full border px-3 py-2 text-[10px] transition ${thinkingChoices[i]===String(j)?"border-amber-300/50 bg-amber-300/10 text-amber-100":"border-white/10 bg-white/[.03] text-white/55 hover:bg-white/[.07]"}`}>{option}</button>)}</div>
            {thinkingSubmitted&&<p className={`mt-3 text-xs leading-5 ${thinkingChoices[i]===String(item[2])?"text-mint":"text-rose-200"}`}>{thinkingChoices[i]===String(item[2])?"Correct. ":"Not quite. "}{item[3]}</p>}
          </div>)}
          <div className="mt-5 flex flex-wrap gap-2"><button disabled={thinkingChoices.some(x=>x==="")||thinkingSubmitted||thinkingSkipped} onClick={()=>setThinkingSubmitted(true)} className="rounded-xl bg-violet px-4 py-2.5 text-xs font-semibold text-[#17131f] disabled:opacity-40">Submit</button><button disabled={thinkingSubmitted||thinkingSkipped} onClick={()=>setThinkingSkipped(true)} className="rounded-xl border border-white/10 px-4 py-2.5 text-xs text-white/60 disabled:opacity-40">Skip for now</button></div>
          {thinkingSkipped&&<div className="mt-4 rounded-xl border border-white/10 bg-white/[.03] p-4 text-xs text-white/55">Skipped. You can revisit this checkpoint later.</div>}
          {thinkingSubmitted&&<div className="mt-4 rounded-xl border border-mint/25 bg-mint/[.06] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-mint">CORRECT DECISIONS</div><p className="mt-2 text-sm leading-6 text-white/75">All three calls are right when matched as follows: classify at volume — leave thinking off; multi-step dependent plan — enable it and budget for the planning step; stripping the thinking block — never do this, it breaks the signature.</p></div>}
        </div>}
        {active===6 && <div className="mt-6 rounded-[24px] border border-violet/20 bg-[#171922]/90 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-[10px] font-bold tracking-[.2em] text-violet">CHECKPOINT 1 · FIX THE BROKEN PROMPT</div><h2 className="mt-2 text-xl font-semibold">What is the missing contract?</h2></div><span className="rounded-full border border-violet/20 bg-violet/10 px-3 py-1 text-[10px] text-violet">Write before reveal</span></div>
          <div className="mt-5 rounded-xl border border-rose-300/20 bg-rose-300/[.04] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-rose-200">BROKEN SYSTEM PROMPT</div><pre className="mt-2 whitespace-pre-wrap text-xs leading-6 text-white/75">You are a support ticket processor. Extract the key information from the ticket below.</pre><div className="mt-3 border-t border-white/[.07] pt-3 text-[10px] font-bold tracking-[.16em] text-white/35">USER TICKET</div><p className="mt-2 text-sm leading-6 text-white/70">“My API key stopped working after I rotated it last night. I have a production deployment that is failing. This needs to be fixed immediately.”</p></div>
          <label className="mt-5 block text-xs font-semibold text-white/70" htmlFor="checkpoint-answer">Your corrected system prompt</label>
          <textarea id="checkpoint-answer" value={checkpointDraft} onChange={e=>setCheckpointDraft(e.target.value)} placeholder="Write the system prompt. Specify the exact JSON fields, allowed values, summary rule, and output-only constraint..." className="mt-2 min-h-[150px] w-full resize-y rounded-xl border border-white/10 bg-[#0d0f15] p-4 text-sm leading-6 text-white outline-none placeholder:text-white/25 focus:border-violet/50"/>
          <div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>setCheckpointReveal(true)} className="rounded-xl bg-violet px-4 py-2.5 text-xs font-semibold text-[#17131f] hover:brightness-110">Reveal model answer</button><button onClick={()=>{setCheckpointDraft("");setCheckpointReveal(false);}} className="rounded-xl border border-white/10 px-4 py-2.5 text-xs text-white/60 hover:bg-white/[.05]">Skip for now</button></div>
          {checkpointReveal && <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-mint/25 bg-mint/[.05] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-mint">MODEL ANSWER · SYSTEM PROMPT</div><pre className="mt-3 whitespace-pre-wrap text-xs leading-6 text-white/80">You are a support ticket processor. Extract the key information from each ticket and return only a JSON object with exactly these three fields: category (one of: billing, technical, escalation), urgency (one of: low, medium, high, critical), and summary (a single sentence describing the issue). Return only the JSON object. No other text.</pre></div>
            <div className="rounded-xl border border-white/10 bg-[#0d0f15] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-violet">EXPECTED OUTPUT</div><pre className="mt-3 whitespace-pre-wrap break-words text-xs leading-6 text-mint/90">{'{"category": "technical", "urgency": "critical", "summary": "Developer\'s API key stopped working after rotation, causing a production deployment failure that needs immediate resolution."}'}</pre></div>
            <div className="rounded-xl bg-white/[.035] p-4"><div className="text-[10px] font-bold tracking-[.16em] text-amber-200">WHY THIS FIX WORKS</div><p className="mt-2 text-xs leading-5 text-white/60">The original prompt never specified the JSON structure, exact field names, allowed values, or that nothing else should be returned. Without that contract, output can be plausible but inconsistent — and break a downstream parser.</p></div>
          </div>}
        </div>}
        <div className="mt-6 rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="flex items-center justify-between"><div><div className="text-[10px] font-bold tracking-[.2em] text-amber-200">QUICK CHECK</div><h2 className="mt-2 text-xl font-semibold">{quiz[quizIndex].q}</h2></div><CircleHelp size={22} className="text-white/25"/></div><div className="mt-5 grid gap-2 sm:grid-cols-3">{quiz[quizIndex].a.map((v,i)=><button key={v} onClick={() => setAnswer(i)} className={`rounded-xl border p-4 text-left text-sm transition ${answer===i ? i===quiz[quizIndex].correct ? "border-mint/40 bg-mint/10 text-mint" : "border-rose-300/40 bg-rose-300/10 text-rose-100" : "border-white/10 bg-white/[.02] text-white/65 hover:bg-white/[.05]"}`}><span className="mr-2 text-xs text-white/30">{String.fromCharCode(65+i)}</span>{v}</button>)}</div>{answer!==null&&<div className={`mt-4 rounded-xl p-3 text-xs leading-5 ${answer===quiz[quizIndex].correct?"bg-mint/10 text-mint":"bg-rose-300/10 text-rose-100"}`}>{answer===quiz[quizIndex].correct?"Correct. ":"Not quite. "}{quiz[quizIndex].why}</div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5"><button onClick={() => {setQuizIndex((quizIndex+1)%quiz.length);setAnswer(null);}} className="text-xs text-white/45 hover:text-white">Next question →</button><button onClick={mark} className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${done.includes(lesson.id)?"border border-mint/20 bg-mint/10 text-mint":"bg-mint text-[#102019]"}`}>{done.includes(lesson.id)?<Check size={14}/>:null}{done.includes(lesson.id)?"Lesson completed":"Mark lesson complete"}</button></div></div>
        <footer className="mt-8 flex flex-wrap justify-between gap-3 pb-6 text-[10px] text-white/25"><span>CLAUDE LEARNING HUB · LEARN BY DOING</span><a href="https://docs.anthropic.com/" target="_blank" rel="noreferrer" className="hover:text-white/60">Anthropic developer docs ↗</a></footer>
      </section>
    </div>
    {searchOpen&&<div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[15vh]" onClick={() => setSearchOpen(false)}><div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-center gap-3 border-b border-white/10 px-4"><Search size={17} className="text-white/35"/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search lessons..." className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-white/30"/><button onClick={() => setSearchOpen(false)}><X size={16}/></button></div><div className="max-h-80 overflow-y-auto p-2">{filtered.map(item=><button key={item.id} onClick={()=>{go(lessons.findIndex(l=>l.id===item.id));setSearchOpen(false);setQuery("");}} className="flex w-full items-center justify-between rounded-xl p-3 text-left hover:bg-white/[.06]"><span className="text-sm">{item.title}</span><ArrowRight size={14}/></button>)}</div></div></div>}
  </main>;
}