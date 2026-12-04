import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileText,
  Filter,
  Flame,
  LockKeyhole,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Streamdown } from "streamdown";
import { Link, useLocation } from "wouter";

const DNA_KEY = "career-os-career-dna";
const RESUME_KEY = "career-os-resume-draft";
const JD_KEY = "career-os-job-description";

type Tab = "market" | "resume";

type ProfileContext = {
  education?: string;
  focus?: string;
  interests?: string[];
  strengths?: string[];
  workStyle?: string[];
};

const roleOptions = ["Product builder", "Insight strategist", "Growth catalyst", "Frontend developer", "Data analyst", "UX designer"];
const signalCards = [
  { label: "AI product thinking", value: "+34%", note: "Illustrative momentum", tone: "coral", icon: Sparkles },
  { label: "Data storytelling", value: "+27%", note: "Illustrative momentum", tone: "violet", icon: BarChart3 },
  { label: "Proof of shipping", value: "+22%", note: "Illustrative momentum", tone: "gold", icon: Zap },
];
const roleCards = [
  { role: "Product builder", fit: 86, skills: ["prototyping", "systems thinking", "communication"], color: "coral" },
  { role: "Insight strategist", fit: 78, skills: ["analysis", "storytelling", "experiments"], color: "violet" },
  { role: "Growth catalyst", fit: 71, skills: ["empathy", "research", "facilitation"], color: "gold" },
];

function readProfile(): ProfileContext {
  try {
    return JSON.parse(localStorage.getItem(DNA_KEY) ?? "{}") as ProfileContext;
  } catch {
    return {};
  }
}

function MarketView({ onResume }: { onResume: () => void }) {
  return <div className="market-view">
    <section className="market-hero"><div><span className="eyebrow"><span className="eyebrow-dot" /> Opportunity radar / signal layer</span><h1>Read the market.<br /><span className="text-gradient">Build your edge.</span></h1><p>See which skills your path is asking for, then turn the signal into a stronger project, profile, or resume.</p><div className="market-hero-actions"><button type="button" className="primary-action" onClick={onResume}><FileText size={15} /> Tailor my resume</button><Link href="/agent" className="secondary-action"><Sparkles size={15} /> Ask Mentor to interpret</Link></div></div><div className="market-radar"><div className="market-radar-ring market-radar-ring--one" /><div className="market-radar-ring market-radar-ring--two" /><div className="market-radar-center"><Radar size={24} /></div><span className="market-radar-label market-radar-label--one">skills</span><span className="market-radar-label market-radar-label--two">signals</span><span className="market-radar-label market-radar-label--three">proof</span></div></section>
    <div className="market-source-alert"><span className="market-source-icon"><LockKeyhole size={15} /></span><div><strong>Prototype intelligence layer</strong><p>These are illustrative skill signals for the hackathon experience, not live labor-market claims. Verified opportunity listings will appear only after a source feed is connected.</p></div><span className="market-source-status"><span className="status-dot" /> Source pending</span></div>
    <section className="market-section"><div className="market-section-heading"><div><span className="eyebrow">Signal pulse / prototype</span><h2>Skills worth strengthening</h2></div><span className="market-updated"><RefreshCw size={12} /> Designed for verified feeds</span></div><div className="market-signal-grid">{signalCards.map(signal => { const Icon = signal.icon; return <article className="market-signal-card" key={signal.label}><div className={cn("market-signal-icon", `market-signal-icon--${signal.tone}`)}><Icon size={17} /></div><div className="market-signal-copy"><span>{signal.label}</span><strong>{signal.value}</strong><small>{signal.note}</small></div><div className="market-signal-spark"><span /><span /><span /><span /><span /></div></article>; })}</div></section>
    <section className="market-section"><div className="market-section-heading"><div><span className="eyebrow">Career DNA match / exploratory</span><h2>Paths to investigate next</h2></div><Link href="/career-discovery" className="text-action">Update your signals <ArrowRight size={14} /></Link></div><div className="market-role-grid">{roleCards.map((role, index) => <article className={cn("market-role-card", index === 0 && "is-leading")} key={role.role}><div className="market-role-top"><span className="market-role-number">0{index + 1}</span><span className="market-role-fit">{role.fit}% signal fit</span></div><h3>{role.role}</h3><p>Use this as a hypothesis to test, not a label to accept.</p><div className="market-fit-bar"><span style={{ width: `${role.fit}%` }} /></div><div className="market-skill-tags">{role.skills.map(skill => <span key={skill}>#{skill}</span>)}</div><Link href="/roadmap" className="market-role-link">Map a test project <ArrowRight size={14} /></Link></article>)}</div></section>
    <section className="market-empty-opportunities"><div className="market-empty-icon"><Search size={20} /></div><div><span className="eyebrow">Verified opportunity feed</span><h3>No listings shown until the source is connected.</h3><p>Career OS will distinguish verified and unverified information, show eligibility, preserve original links, and avoid inventing deadlines.</p></div><Link href="/agent" className="text-action">Ask what to prepare <ArrowRight size={14} /></Link></section>
  </div>;
}

function ResumeView({ profile }: { profile: ProfileContext }) {
  const [resume, setResume] = useState(() => localStorage.getItem(RESUME_KEY) ?? "");
  const [jobDescription, setJobDescription] = useState(() => localStorage.getItem(JD_KEY) ?? "");
  const [targetRole, setTargetRole] = useState(roleOptions[0]);
  const [result, setResult] = useState<{ content: string; mode: "ai" | "fallback" } | null>(null);
  const [error, setError] = useState("");
  const tailorMutation = trpc.ai.tailorResume.useMutation({ onSuccess: response => { setResult(response); setError(""); }, onError: () => setError("The tailoring engine is unavailable right now. Your draft is saved locally — try again in a moment.") });
  const canSubmit = resume.trim().length >= 40 && !tailorMutation.isPending;
  const profileSummary = useMemo(() => [...(profile.interests ?? []), ...(profile.strengths ?? [])].slice(0, 4), [profile]);
  const submit = (event: FormEvent) => { event.preventDefault(); if (!canSubmit) return; localStorage.setItem(RESUME_KEY, resume); localStorage.setItem(JD_KEY, jobDescription); setError(""); setResult(null); tailorMutation.mutate({ resume, targetRole, jobDescription: jobDescription || undefined, profile }); };
  return <div className="resume-view"><section className="resume-intro"><div><span className="eyebrow"><span className="eyebrow-dot" /> Professional identity / tailoring engine</span><h1>Make your experience <span className="text-gradient">land clearly.</span></h1><p>Paste your draft and a target role. The engine highlights truthful evidence, rewrites bullets for clarity, and shows what to verify before applying.</p></div><div className="resume-intro-badge"><ClipboardCheck size={18} /><span>Accuracy first<br /><small>No invented experience</small></span></div></section><div className="resume-layout"><form className="resume-form-card" onSubmit={submit}><div className="resume-form-heading"><div><span className="eyebrow">01 / Your inputs</span><h2>Shape the brief</h2></div><span className="resume-save-status"><Check size={12} /> Saved locally</span></div><label className="resume-field"><span>Target role</span><select value={targetRole} onChange={event => setTargetRole(event.target.value)}>{roleOptions.map(role => <option key={role}>{role}</option>)}</select></label><label className="resume-field"><span>Resume draft <small>{resume.length} / 12,000</small></span><textarea value={resume} onChange={event => setResume(event.target.value)} placeholder="Paste your resume text here. Include projects, outcomes, skills, and experience." rows={12} /></label><label className="resume-field"><span>Job description <small>Optional</small></span><textarea value={jobDescription} onChange={event => setJobDescription(event.target.value)} placeholder="Paste the role description to tailor against specific requirements." rows={7} /></label><div className="resume-form-context"><span className="resume-context-icon"><Compass size={15} /></span><span><strong>Career DNA context included</strong><small>{profileSummary.length ? `${profileSummary.length} saved signals will help prioritize the edits.` : "Complete Career DNA to make suggestions more personal."}</small></span></div>{error && <div className="resume-error"><X size={14} /> {error}</div>}<Button type="submit" disabled={!canSubmit} className="resume-submit"><Sparkles size={16} /> {tailorMutation.isPending ? "Reading your draft..." : "Tailor my resume"} <ArrowRight size={15} /></Button></form><section className="resume-result-card"><div className="resume-result-heading"><div><span className="eyebrow">02 / Engine output</span><h2>Guidance you can inspect</h2></div><span className="resume-result-mark"><Sparkles size={15} /></span></div>{result ? <div className="resume-result-content"><div className={cn("resume-result-mode", result.mode === "fallback" && "is-fallback")}><span className="status-dot" /> {result.mode === "ai" ? "Personalized engine result" : "Local guidance fallback"}</div><div className="resume-markdown"><Streamdown>{result.content}</Streamdown></div><button type="button" className="resume-copy-note" onClick={() => navigator.clipboard?.writeText(result.content)}><Upload size={13} /> Copy guidance</button></div> : <div className="resume-result-empty"><div className="resume-empty-orbit"><FileText size={22} /></div><h3>Your tailored brief will appear here.</h3><p>Start with a resume draft of at least 40 characters. The engine will explain the match, suggest edits, and flag skill gaps without fabricating proof.</p><div className="resume-empty-points"><span><Check size={13} /> Truthful rewrites</span><span><Check size={13} /> Role-specific emphasis</span><span><Check size={13} /> One next action</span></div></div>}</section></div></div>;
}

export default function JobMarket() {
  const [location] = useLocation();
  const [tab, setTab] = useState<Tab>(location.startsWith("/resume") ? "resume" : "market");
  const [profile] = useState<ProfileContext>(() => readProfile());
  useEffect(() => setTab(location.startsWith("/resume") ? "resume" : "market"), [location]);
  const chooseTab = (next: Tab) => setTab(next);
  return <div className="app-shell"><div className="app-main"><main className="main-canvas market-page"><div className="market-topbar"><Link href="/" className="dna-back-link"><ArrowLeft size={15} /> Overview</Link><span className="market-page-status"><span className="status-dot" /> Intelligence layer / Phase 5</span></div><div className="page-stack"><div className="market-tabs" role="tablist"><button type="button" className={cn("market-tab", tab === "market" && "is-active")} onClick={() => chooseTab("market")} role="tab" aria-selected={tab === "market"}><Radar size={16} /> Market intelligence</button><button type="button" className={cn("market-tab", tab === "resume" && "is-active")} onClick={() => chooseTab("resume")} role="tab" aria-selected={tab === "resume"}><FileText size={16} /> Resume tailoring</button></div>{tab === "market" ? <MarketView onResume={() => chooseTab("resume")} /> : <ResumeView profile={profile} />}</div></main></div></div>;
}
