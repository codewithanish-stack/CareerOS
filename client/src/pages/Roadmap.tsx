import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Circle,
  Clock3,
  Compass,
  FolderKanban,
  Lightbulb,
  Lock,
  MoreHorizontal,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { readCareerState, writeRoadmapProgress } from "@/lib/careerState";

type MilestoneStatus = "complete" | "active" | "upcoming" | "locked";
type Milestone = {
  id: string;
  phase: number;
  phaseLabel: string;
  title: string;
  description: string;
  duration: string;
  tags: string[];
  status: MilestoneStatus;
  icon: typeof Target;
  actionLabel: string;
  actionPath: string;
};

const STORAGE_KEY = "career-os-roadmap-progress";

const milestones: Milestone[] = [
  {
    id: "career-dna",
    phase: 1,
    phaseLabel: "Find your signal",
    title: "Complete your Career DNA",
    description: "Map the interests, strengths, and work modes that should shape your first experiments.",
    duration: "3 min",
    tags: ["self-awareness", "starting point"],
    status: "complete",
    icon: Compass,
    actionLabel: "Review Career DNA",
    actionPath: "/career-discovery",
  },
  {
    id: "try-before-choose",
    phase: 2,
    phaseLabel: "Test a direction",
    title: "Try before you choose",
    description: "Run one small challenge that turns a promising career signal into real evidence.",
    duration: "45 min",
    tags: ["experiment", "evidence"],
    status: "active",
    icon: Lightbulb,
    actionLabel: "Choose a challenge",
    actionPath: "/projects",
  },
  {
    id: "skill-baseline",
    phase: 2,
    phaseLabel: "Test a direction",
    title: "Set your skill baseline",
    description: "Name what you can already do so your learning path starts at the right altitude.",
    duration: "10 min",
    tags: ["skills", "clarity"],
    status: "upcoming",
    icon: Target,
    actionLabel: "Map your skills",
    actionPath: "/learn",
  },
  {
    id: "first-project",
    phase: 3,
    phaseLabel: "Build the proof",
    title: "Ship your first proof project",
    description: "Create a small, finished artifact that makes your chosen direction tangible.",
    duration: "2–4 weeks",
    tags: ["project", "portfolio"],
    status: "upcoming",
    icon: FolderKanban,
    actionLabel: "Open Project Studio",
    actionPath: "/projects",
  },
  {
    id: "feedback-loop",
    phase: 3,
    phaseLabel: "Build the proof",
    title: "Collect one feedback loop",
    description: "Show your work to someone and use the feedback to sharpen what you build next.",
    duration: "1 week",
    tags: ["feedback", "iteration"],
    status: "upcoming",
    icon: TrendingUp,
    actionLabel: "Plan a feedback loop",
    actionPath: "/agent",
  },
  {
    id: "showcase",
    phase: 4,
    phaseLabel: "Show your edge",
    title: "Shape your professional identity",
    description: "Bring your strongest evidence together into a profile people can understand quickly.",
    duration: "60 min",
    tags: ["story", "identity"],
    status: "locked",
    icon: Trophy,
    actionLabel: "View your identity",
    actionPath: "/profile",
  },
];

const phaseMeta = [
  { phase: 1, title: "Find your signal", caption: "Understand the patterns that make work feel like yours.", accent: "coral" },
  { phase: 2, title: "Test a direction", caption: "Turn a possibility into evidence before you overcommit.", accent: "violet" },
  { phase: 3, title: "Build the proof", caption: "Make your growing edge visible through finished work.", accent: "gold" },
  { phase: 4, title: "Show your edge", caption: "Tell the story of your progress with confidence.", accent: "mint" },
];

function getStoredCompleted(): string[] { return readCareerState().completedMilestones; }

function RoadmapHeader({ completedCount, totalCount, onReset }: { completedCount: number; totalCount: number; onReset: () => void }) {
  const progress = Math.round((completedCount / totalCount) * 100);
  return (
    <section className="roadmap-hero">
      <div className="roadmap-hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> Adaptive roadmap / live plan</span>
        <h1>Your path, <span className="text-gradient">in motion.</span></h1>
        <p>A flexible sequence of small experiments, skills, and proof points that adapts as you learn more about yourself.</p>
        <div className="roadmap-hero-actions"><Link href="/agent" className="secondary-action"><Sparkles size={15} /> Ask agent to adapt</Link><button type="button" className="roadmap-reset" onClick={onReset}><RotateCcw size={13} /> Reset demo progress</button></div>
      </div>
      <div className="roadmap-progress-orb"><div className="roadmap-orb-ring roadmap-orb-ring--outer" /><div className="roadmap-orb-ring roadmap-orb-ring--inner" /><div className="roadmap-orb-center"><strong>{progress}%</strong><span>ready</span></div><span className="roadmap-orb-label roadmap-orb-label--one">{completedCount} done</span><span className="roadmap-orb-label roadmap-orb-label--two">{totalCount - completedCount} ahead</span></div>
    </section>
  );
}

function MilestoneCard({ milestone, completed, onToggle }: { milestone: Milestone; completed: boolean; onToggle: () => void }) {
  const Icon = milestone.icon;
  const [showOptions, setShowOptions] = useState(false);
  const status = completed ? "complete" : milestone.status;
  const isLocked = status === "locked";
  return (
    <article className={cn("milestone-card", `milestone-card--${status}`)}>
      <div className="milestone-marker-column"><button type="button" className="milestone-check" onClick={onToggle} disabled={isLocked} aria-label={`${completed ? "Mark" : "Complete"} ${milestone.title}`} aria-pressed={completed}>{completed ? <Check size={14} /> : isLocked ? <Lock size={12} /> : <Circle size={9} />}</button><span className="milestone-connector" /></div>
      <div className="milestone-icon"><Icon size={17} /></div>
      <div className="milestone-content"><div className="milestone-topline"><span className="milestone-status">{status === "complete" ? "Completed" : status === "active" ? "Next best move" : status === "locked" ? "Unlocks later" : "Up next"}</span><span className="milestone-duration"><Clock3 size={12} /> {milestone.duration}</span></div><h3>{milestone.title}</h3><p>{milestone.description}</p><div className="milestone-bottom"><div className="milestone-tags">{milestone.tags.map(tag => <span key={tag}>#{tag}</span>)}</div><Link href={isLocked ? "/agent" : milestone.actionPath} className="milestone-action">{isLocked ? "Understand why" : milestone.actionLabel} <ArrowRight size={14} /></Link></div></div>
      <div className="milestone-options"><button type="button" className="milestone-more" aria-label={`More options for ${milestone.title}`} aria-expanded={showOptions} onClick={() => setShowOptions(value => !value)}><MoreHorizontal size={16} /></button>{showOptions && <div className="milestone-options-menu" role="menu"><button type="button" onClick={onToggle}>{completed ? "Mark as active" : "Mark complete"}</button><Link href={milestone.actionPath}>Open related workspace</Link></div>}</div>
    </article>
  );
}

export default function Roadmap() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "complete">("all");
  const [expandedPhase, setExpandedPhase] = useState(2);

  useEffect(() => setCompletedIds(getStoredCompleted()), []);

  const toggleMilestone = (id: string) => {
    setCompletedIds(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      writeRoadmapProgress(next);
      return next;
    });
  };

  const resetProgress = () => {
    writeRoadmapProgress([]);
    setCompletedIds([]);
  };

  const visibleMilestones = useMemo(() => milestones.filter(milestone => {
    const isComplete = completedIds.includes(milestone.id) || milestone.status === "complete";
    if (filter === "complete") return isComplete;
    if (filter === "active") return !isComplete && milestone.status === "active";
    return true;
  }), [completedIds, filter]);

  const completedCount = milestones.filter(milestone => milestone.status === "complete" || completedIds.includes(milestone.id)).length;
  const activeMilestone = milestones.find(milestone => milestone.status === "active" && !completedIds.includes(milestone.id)) ?? milestones.find(milestone => !completedIds.includes(milestone.id) && milestone.status === "upcoming");

  return (
    <div className="app-shell"><div className="app-main"><main className="main-canvas roadmap-page">
      <div className="roadmap-topbar"><Link href="/" className="dna-back-link"><ArrowLeft size={15} /> Overview</Link><div className="roadmap-topbar-right"><span className="roadmap-save-state"><span className="status-dot" /> Progress saved locally</span><Link href="/agent" className="icon-button" aria-label="Ask career agent"><Sparkles size={16} /></Link></div></div>
      <div className="page-stack"><RoadmapHeader completedCount={completedCount} totalCount={milestones.length} onReset={resetProgress} />
        <section className="roadmap-next-card"><div className="roadmap-next-icon"><Zap size={19} /></div><div><span className="eyebrow">Adaptive engine / recommendation</span><h2>{activeMilestone ? activeMilestone.title : "Your roadmap is complete"}</h2><p>{activeMilestone ? `The smallest useful move right now is a ${activeMilestone.duration.toLowerCase()} step toward ${activeMilestone.phaseLabel.toLowerCase()}.` : "Take a moment to celebrate, then ask the agent what to explore next."}</p></div>{activeMilestone && <Link href={activeMilestone.actionPath} className="primary-action">Start next step <ArrowRight size={15} /></Link>}</section>
        <div className="roadmap-toolbar"><div><span className="eyebrow">Your milestones</span><h2>One connected path</h2></div><div className="roadmap-filters" role="group" aria-label="Filter milestones">{(["all", "active", "complete"] as const).map(item => <button type="button" key={item} className={cn("roadmap-filter", filter === item && "is-active")} onClick={() => setFilter(item)}>{item === "all" ? "All milestones" : item === "active" ? "Next up" : "Completed"}</button>)}</div></div>
        <section className="roadmap-timeline" aria-label="Career roadmap milestones">{phaseMeta.map(phase => { const phaseMilestones = visibleMilestones.filter(milestone => milestone.phase === phase.phase); const phaseDone = milestones.filter(milestone => milestone.phase === phase.phase && (milestone.status === "complete" || completedIds.includes(milestone.id))).length; const isExpanded = expandedPhase === phase.phase; return <div className={cn("roadmap-phase", isExpanded && "is-expanded")} key={phase.phase}><button type="button" className={cn("roadmap-phase-header", `roadmap-phase-header--${phase.accent}`)} onClick={() => setExpandedPhase(isExpanded ? 0 : phase.phase)}><span className="phase-number">0{phase.phase}</span><span className="phase-title"><strong>{phase.title}</strong><small>{phase.caption}</small></span><span className="phase-progress"><span>{phaseDone} / {milestones.filter(milestone => milestone.phase === phase.phase).length}</span><ChevronDown size={16} /></span></button>{isExpanded && <div className="roadmap-phase-content">{phaseMilestones.length > 0 ? phaseMilestones.map(milestone => <MilestoneCard key={milestone.id} milestone={milestone} completed={completedIds.includes(milestone.id) || milestone.status === "complete"} onToggle={() => toggleMilestone(milestone.id)} />) : <div className="roadmap-empty-filter"><Check size={17} /> No milestones in this view yet.</div>}</div>}</div> })}</section>
        <section className="roadmap-footer-card"><div className="roadmap-footer-icon"><BookOpen size={19} /></div><div><span className="eyebrow">Why this order?</span><h3>Sequence beats noise.</h3><p>Career readiness compounds when you move from signal, to experiment, to proof, to story. The roadmap will change as your evidence changes.</p></div><Link href="/learn" className="text-action">Explore learning <ArrowRight size={14} /></Link></section>
      </div>
    </main></div></div>
  );
}
