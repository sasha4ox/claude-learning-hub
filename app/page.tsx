"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Copy, Lightbulb, Menu, Search, Sparkles, Terminal, X } from "lucide-react";

const lessons = [
  { id: "prompt", group: "01 · PROMPT DESIGN", title: "Give Claude a clear brief", time: "6 min", tag: "CORE IDEA", intro: "A strong prompt removes guesswork. Make the job, context, and expected result visible.", points: ["Role — who is Claude?", "Task — what should it do?", "Context — what does it need?", "Output — what should it return?"], example: "You are a senior React engineer.\n\nTask: Review this component.\nContext: Next.js App Router, TypeScript.\nFocus: correctness, accessibility, edge cases.\nOutput: prioritized findings with fixes." },
  { id: "structure", group: "02 · PROMPT DESIGN", title: "Structure complex instructions", time: "7 min", tag: "PROMPT PATTERN", intro: "Separate instructions into labeled sections so each part has one clear purpose.", points: ["Use headings or XML-style tags", "Keep constraints close to the task", "Mark untrusted input clearly", "Avoid conflicting instructions"], example: "<role>Senior frontend engineer</role>\n<task>Review this component</task>\n<context>Next.js + TypeScript</context>\n<constraints>Do not change public APIs</constraints>\n<output>Findings, severity, suggested fix</output>" },
  { id: "examples", group: "03 · PROMPT DESIGN", title: "Show the pattern", time: "6 min", tag: "FEW-SHOT EXAMPLES", intro: "Examples demonstrate the shape of a good answer when instructions alone are not enough.", points: ["Choose representative cases", "Show input and ideal output", "Include edge cases", "Keep the examples consistent"], example: "Input: \"The API is unavailable\"\nOutput: {\"type\": \"incident\", \"priority\": \"high\"}\n\nInput: \"I need a copy of my invoice\"\nOutput: {\"type\": \"billing\", \"priority\": \"normal\"}" },
  { id: "tools", group: "04 · AGENTS & TOOLS", title: "Understand the tool loop", time: "9 min", tag: "AGENT FLOW", intro: "A tool-enabled model can request actions. Your application executes them and returns the result.", points: ["Model decides a tool is needed", "Model emits a structured tool call", "Application runs the tool", "Tool result returns to the model"], example: "User request\n  ↓\nModel → tool call\n  ↓\nApplication executes tool\n  ↓\nTool result → model\n  ↓\nFinal response" },
  { id: "reliability", group: "05 · PRODUCTION", title: "Design for reliability", time: "8 min", tag: "PRODUCTION THINKING", intro: "Do not rely on a response merely looking correct. Constrain it, validate it, and plan for failure.", points: ["Specify the expected schema", "Validate types and required fields", "Handle errors and timeouts", "Log outcomes and test edge cases"], example: "{\n  \"status\": \"success | error\",\n  \"summary\": \"string\",\n  \"items\": [\"string\"]\n}\n\nValidate before using model output." },
  { id: "longer-not-better", group: "06 · PROMPT DEBUGGING", title: "The prompt that grew longer instead of better", time: "10 min", tag: "DIAGNOSE, DON'T EXPAND", intro: "Six revisions add more words, but the missing output constraint remains. The fix is structural: define the exact label format and demonstrate it with examples.", points: ["One category only", "Exact uppercase labels", "No explanation or extra text", "Examples teach the expected shape"], example: "System: You are a support classifier. Classify each ticket into exactly one of: BILLING, TECHNICAL, ESCALATION. Return only the label. No other text.\n\n<sample_input>My account shows two charges for April.</sample_input>\n<ideal_output>BILLING</ideal_output>\n\n<sample_input>The API keeps returning a 429 error.</sample_input>\n<ideal_output>TECHNICAL</ideal_output>\n\nUser ticket: I was charged twice for the same month." }
];

const quiz = [
  { q: "Which prompt gives Claude the least room to guess?", a: ["Do something useful", "Review this code for XSS; return findings by severity", "Be smart and concise"], correct: 1, why: "A clear task and success criteria make the expected work observable." },
  { q: "Who actually executes a tool call?", a: ["The model itself", "The application / tool runtime", "The user’s browser automatically"], correct: 1, why: "The model requests a tool. Your application executes it and sends the result back." },
  { q: "What should happen before using structured output?", a: ["Assume it is valid JSON", "Validate it against the expected schema", "Remove all fields"], correct: 1, why: "Validation catches missing fields, wrong types, and unexpected values." },
  { q: "After repeated prompt revisions, outputs still vary in capitalization. What is the missing instruction?", a: ["Add more category descriptions", "Specify exact uppercase labels and return-only format", "Ask Claude to be more concise"], correct: 1, why: "The parser needs a precise output contract: exactly one allowed label, in the required case, with no extra text." }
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
  const lesson = lessons[active];
  const progress = Math.round(done.length / lessons.length * 100);
  const filtered = useMemo(() => lessons.filter(x => (x.title + x.group + x.intro).toLowerCase().includes(query.toLowerCase())), [query]);

  const go = (i: number) => { setActive(Math.max(0, Math.min(lessons.length - 1, i))); setAnswer(null); setMenu(false); };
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
        <div className="hidden items-center gap-5 md:flex"><span className="text-[10px] tracking-[.2em] text-white/40">FOUNDATIONS TRACK</span><button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-white/60"><Search size={14}/> Search <kbd className="ml-2 border border-white/10 px-1">/</kbd></button></div>
        <button onClick={() => setMenu(v => !v)} className="rounded-xl border border-white/10 p-2 md:hidden"><Menu size={18}/></button>
      </div>
    </header>
    <div className="relative z-10 mx-auto grid max-w-[1440px] gap-8 px-5 py-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8 lg:py-10">
      <aside className={`${menu ? "block" : "hidden"} lg:block`}><div className="sticky top-8">
        <div className="mb-4 flex justify-between text-[10px] font-bold tracking-[.2em] text-white/40"><span>COURSE MAP</span><span>{done.length}/{lessons.length}</span></div>
        <div className="mb-6 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet to-mint transition-all" style={{width: progress + "%"}}/></div>
        <nav className="space-y-1">{lessons.map((item, i) => <button key={item.id} onClick={() => go(i)} className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${active === i ? "bg-violet/10 ring-1 ring-violet/20" : "hover:bg-white/[.04]"}`}><span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs ${done.includes(item.id) ? "bg-mint/15 text-mint" : active === i ? "bg-violet text-[#17131f]" : "bg-white/[.06] text-white/40"}`}>{done.includes(item.id) ? <Check size={14}/> : String(i+1).padStart(2,"0")}</span><span><span className="block text-sm font-medium text-white/80">{item.title}</span><span className="mt-1 block text-[10px] text-white/30">{item.time} · {item.group.split(" · ")[1]}</span></span></button>)}</nav>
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
          <div className="rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="mb-6"><div className="text-[10px] font-bold tracking-[.2em] text-violet">VISUAL MODEL</div><h2 className="mt-2 text-xl font-semibold">{active===3 ? "The tool-use cycle" : active===5 ? "Six passes · more words, same failure" : "Anatomy of a useful prompt"}</h2></div>
            {active===3 ? <div className="grid gap-3 sm:grid-cols-4">{[["MODEL","Chooses a tool","border-violet/40 bg-violet/10"],["CALL","Requests action","border-sky-400/40 bg-sky-400/10"],["APP","Executes tool","border-amber-300/40 bg-amber-300/10"],["RESULT","Returns output","border-mint/40 bg-mint/10"]].map((x,i)=><div key={x[0]} className="relative"><div className={`rounded-2xl border p-4 ${x[2]}`}><div className="text-[10px] tracking-[.2em] text-white/40">{x[0]}</div><div className="mt-2 text-sm font-medium">{x[1]}</div></div>{i<3&&<span className="absolute -right-3 top-1/2 z-10 hidden text-violet sm:block">→</span>}</div>)}<div className="sm:col-span-4 flex items-center justify-center gap-2 text-xs text-violet/80"><ArrowDown size={14}/> Tool result becomes context for the next model step ↺</div></div> :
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
            <div className="mt-6 flex gap-3 rounded-xl bg-white/[.035] p-4"><Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-200"/><p className="text-xs leading-5 text-white/55">{active===3 ? "The model requests. Your application executes. The result returns to the model." : active===5 ? "If three re-prompts in a row have not worked, stop adding text. Diagnose which technique is missing." : "Treat a prompt like a compact brief. Each section removes one kind of guesswork."}</p></div>
          </div>
          <div className="rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="flex items-center justify-between"><div><div className="text-[10px] font-bold tracking-[.2em] text-mint">TRY IT</div><h2 className="mt-2 text-xl font-semibold">Practical example</h2></div><Terminal size={20} className="text-white/25"/></div>
            <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f15]"><div className="flex items-center justify-between border-b border-white/[.07] px-4 py-3"><span className="text-[10px] text-white/35">example.txt</span><button onClick={copy} className="flex items-center gap-1.5 text-[10px] text-white/45">{copied?<Check size={12}/>:<Copy size={12}/>} {copied?"Copied":"Copy"}</button></div><pre className="min-h-[190px] whitespace-pre-wrap p-4 text-xs leading-6 text-mint/90">{lesson.example}</pre></div><p className="mt-4 text-xs leading-5 text-white/40">A starting pattern. Adapt it to your use case and test the result.</p>
          </div>
        </div>
        <div className="mt-6 rounded-[24px] border border-white/[.08] bg-[#171922]/80 p-6 sm:p-7"><div className="flex items-center justify-between"><div><div className="text-[10px] font-bold tracking-[.2em] text-amber-200">QUICK CHECK</div><h2 className="mt-2 text-xl font-semibold">{quiz[quizIndex].q}</h2></div><CircleHelp size={22} className="text-white/25"/></div><div className="mt-5 grid gap-2 sm:grid-cols-3">{quiz[quizIndex].a.map((v,i)=><button key={v} onClick={() => setAnswer(i)} className={`rounded-xl border p-4 text-left text-sm transition ${answer===i ? i===quiz[quizIndex].correct ? "border-mint/40 bg-mint/10 text-mint" : "border-rose-300/40 bg-rose-300/10 text-rose-100" : "border-white/10 bg-white/[.02] text-white/65 hover:bg-white/[.05]"}`}><span className="mr-2 text-xs text-white/30">{String.fromCharCode(65+i)}</span>{v}</button>)}</div>{answer!==null&&<div className={`mt-4 rounded-xl p-3 text-xs leading-5 ${answer===quiz[quizIndex].correct?"bg-mint/10 text-mint":"bg-rose-300/10 text-rose-100"}`}>{answer===quiz[quizIndex].correct?"Correct. ":"Not quite. "}{quiz[quizIndex].why}</div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5"><button onClick={() => {setQuizIndex((quizIndex+1)%quiz.length);setAnswer(null);}} className="text-xs text-white/45 hover:text-white">Next question →</button><button onClick={mark} className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${done.includes(lesson.id)?"border border-mint/20 bg-mint/10 text-mint":"bg-mint text-[#102019]"}`}>{done.includes(lesson.id)?<Check size={14}/>:null}{done.includes(lesson.id)?"Lesson completed":"Mark lesson complete"}</button></div></div>
        <footer className="mt-8 flex flex-wrap justify-between gap-3 pb-6 text-[10px] text-white/25"><span>CLAUDE LEARNING HUB · LEARN BY DOING</span><a href="https://docs.anthropic.com/" target="_blank" rel="noreferrer" className="hover:text-white/60">Anthropic developer docs ↗</a></footer>
      </section>
    </div>
    {searchOpen&&<div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[15vh]" onClick={() => setSearchOpen(false)}><div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-center gap-3 border-b border-white/10 px-4"><Search size={17} className="text-white/35"/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search lessons..." className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-white/30"/><button onClick={() => setSearchOpen(false)}><X size={16}/></button></div><div className="max-h-80 overflow-y-auto p-2">{filtered.map(item=><button key={item.id} onClick={()=>{go(lessons.findIndex(l=>l.id===item.id));setSearchOpen(false);setQuery("");}} className="flex w-full items-center justify-between rounded-xl p-3 text-left hover:bg-white/[.06]"><span className="text-sm">{item.title}</span><ArrowRight size={14}/></button>)}</div></div></div>}
  </main>;
}