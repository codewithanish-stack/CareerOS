import { ArrowLeft, Check, Eye, LockKeyhole, Pencil, ShieldCheck, Sparkles, Target, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useCareerState } from "@/lib/careerState";

type TwinProfile = { education?: string; focus?: string; interests?: string[]; strengths?: string[]; workStyle?: string[]; completedMilestones?: string[] };

const labels: Record<string, string> = { direction: "Find a direction", skills: "Build useful skills", proof: "Create proof", building: "Building things", data: "Making sense of data", people: "Helping people grow" };

export default function DigitalTwin() {
  const state = useCareerState();
  const profile: TwinProfile = { ...state.dna, completedMilestones: state.completedMilestones };
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const interests = profile.interests?.map(item => labels[item] ?? item).slice(0, 4) ?? [];
  const strengths = profile.strengths?.map(item => labels[item] ?? item).slice(0, 3) ?? [];
  const claims = useMemo(() => [
    { title: interests[0] ?? "Curiosity is still forming", detail: "Student-selected interest signal", source: "Career DNA", confidence: "Confirmed", tone: "coral" },
    { title: strengths[0] ?? "Strengths are being mapped", detail: "Self-reported strength signal", source: "Career DNA", confidence: "Confirmed", tone: "violet" },
    { title: profile.focus ? labels[profile.focus] ?? profile.focus : "Choose a current focus", detail: "Current direction hypothesis", source: "Career DNA", confidence: "Exploratory", tone: "gold" },
  ], [interests, strengths, profile.focus]);

  return <div className="app-shell"><div className="app-main"><main className="main-canvas twin-page"><div className="market-topbar"><Link href="/" className="dna-back-link"><ArrowLeft size={15} /> Overview</Link><span className="market-page-status"><span className="status-dot" /> Private twin / Phase 6</span></div><div className="page-stack"><section className="twin-hero"><div><span className="eyebrow"><span className="eyebrow-dot" /> AI Career Digital Twin / private by default</span><h1>A living map of <span className="text-gradient">your evidence.</span></h1><p>Your Career Twin turns goals, signals, projects, and progress into an inspectable layer for better guidance. It is a working hypothesis — never a fixed label.</p><div className="twin-hero-actions"><Link href="/career-discovery" className="primary-action"><Pencil size={15} /> Update my signals</Link><button type="button" className="secondary-action" onClick={() => setShowPrivacy(value => !value)}><LockKeyhole size={15} /> {showPrivacy ? "Hide privacy" : "Privacy controls"}</button></div></div><div className="twin-orbit" aria-hidden="true"><div className="twin-orbit-ring twin-orbit-ring--one" /><div className="twin-orbit-ring twin-orbit-ring--two" /><div className="twin-orbit-core"><Sparkles size={24} /></div><span>skills</span><span>goals</span><span>proof</span></div></section>
      {showPrivacy && <section className="twin-privacy"><ShieldCheck size={18} /><div><strong>Your twin is private by default.</strong><p>Career OS only uses these signals to personalize your workspace. Sharing with mentors, institutions, or employers will require a separate permission.</p></div><span className="twin-privacy-state"><Check size={12} /> Private</span></section>}
      <section className="twin-summary-grid"><div className="twin-summary-card"><span className="eyebrow">Confirmed signals</span><strong>{interests.length + strengths.length || 0}</strong><small>Student-provided inputs</small></div><div className="twin-summary-card"><span className="eyebrow">Evidence in motion</span><strong>{profile.completedMilestones?.length ?? 0}</strong><small>Roadmap milestones</small></div><div className="twin-summary-card"><span className="eyebrow">Twin status</span><strong>Exploratory</strong><small>Always correctable</small></div></section>
      <section className="twin-section"><div className="market-section-heading"><div><span className="eyebrow">Evidence ledger / inspectable</span><h2>What the twin currently believes</h2></div><span className="market-updated"><Eye size={12} /> Student review required</span></div><div className="twin-claim-grid">{claims.map(claim => <article className="twin-claim-card" key={claim.title}><div className={`twin-claim-icon twin-claim-icon--${claim.tone}`}><TrendingUp size={17} /></div><h3>{claim.title}</h3><p>{claim.detail}</p><div className="twin-claim-meta"><span>{claim.source}</span><strong className={claim.confidence === "Exploratory" ? "is-exploratory" : ""}><span className="status-dot" /> {claim.confidence}</strong></div><button type="button" className="twin-review-action" onClick={() => setReviewing(reviewing === claim.title ? null : claim.title)} aria-expanded={reviewing === claim.title}><Target size={13} /> {reviewing === claim.title ? "Correction noted" : "Review or correct"}</button>{reviewing === claim.title && <Link className="twin-review-note" href="/career-discovery">Update this signal in Career DNA <TrendingUp size={13} /></Link>}</article>)}</div></section>
      <section className="twin-next-card"><div className="twin-next-icon"><Sparkles size={18} /></div><div><span className="eyebrow">Next layer</span><h2>Add projects and outcomes to make your twin more evidence-backed.</h2><p>The strongest digital twin is built from things you have actually tried, made, and learned — not from an AI guess.</p></div><Link href="/projects" className="text-action">Open project studio <TrendingUp size={14} /></Link></section>
    </div></main></div></div>;
}
