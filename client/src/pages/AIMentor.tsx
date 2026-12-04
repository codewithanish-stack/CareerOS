import { AIChatBox } from "@/components/AIChatBox";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  FolderKanban,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
  UserRound,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";

const DNA_KEY = "career-os-career-dna";
const ROADMAP_KEY = "career-os-roadmap-progress";

const labelMap: Record<string, string> = {
  building: "Building things",
  data: "Making sense of data",
  people: "Helping people grow",
  creative: "Making ideas visual",
  business: "Spotting opportunities",
  research: "Going deeper",
  curiosity: "Asking good questions",
  clarity: "Making complex things clear",
  "follow-through": "Keeping momentum",
  empathy: "Noticing what people need",
  experimentation: "Learning by trying",
  craft: "Caring about details",
};

const suggestedPrompts = [
  "What should I focus on this week?",
  "Which career path should I test first?",
  "How can I turn my strengths into a project?",
];

type MentorMessage = { role: "user" | "assistant"; content: string };

function readContext() {
  try {
    const dna = JSON.parse(localStorage.getItem(DNA_KEY) ?? "{}") as { education?: string; focus?: string; interests?: string[]; strengths?: string[]; workStyle?: string[] };
    const completedMilestones = JSON.parse(localStorage.getItem(ROADMAP_KEY) ?? "[]") as string[];
    return { ...dna, completedMilestones: Array.isArray(completedMilestones) ? completedMilestones : [] };
  } catch {
    return { completedMilestones: [] };
  }
}

function ContextSignal({ icon: Icon, label, value, tone }: { icon: typeof Sparkles; label: string; value: string; tone: string }) {
  return <div className="mentor-context-signal"><span className={cn("mentor-context-icon", `mentor-context-icon--${tone}`)}><Icon size={15} /></span><span><small>{label}</small><strong>{value}</strong></span></div>;
}

export default function AIMentor() {
  const profile = useMemo(() => readContext(), []);
  const [messages, setMessages] = useState<MentorMessage[]>([
    { role: "assistant", content: "Hey, I’m your Career OS Mentor. I can see the signals you’ve chosen and help you turn them into one useful next move. What are you thinking about?" },
  ]);
  const [error, setError] = useState("");
  const mentorMutation = trpc.ai.mentor.useMutation({
    onSuccess: response => {
      setMessages(current => [...current, { role: "assistant", content: response.content }]);
      setError(response.mode === "fallback" ? "The live AI connection is unavailable, so I’m using your saved signals to keep the guidance moving." : "");
    },
    onError: () => setError("I couldn’t reach the Mentor right now. Your message is still here — try sending it again."),
  });

  const interests = profile.interests?.map(item => labelMap[item] ?? item).slice(0, 3) ?? [];
  const strengths = profile.strengths?.map(item => labelMap[item] ?? item).slice(0, 2) ?? [];
  const focusLabel = profile.focus === "direction" ? "Find a direction" : profile.focus === "skills" ? "Build useful skills" : profile.focus === "proof" ? "Create proof" : "Still discovering";
  const firstInterest = interests[0] ?? "Curiosity";

  const sendMessage = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || mentorMutation.isPending) return;
    setError("");
    const nextMessages = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextMessages);
    mentorMutation.mutate({ messages: nextMessages, profile });
  };

  return (
    <div className="app-shell"><div className="app-main"><main className="main-canvas mentor-page">
      <div className="mentor-topbar"><Link href="/" className="dna-back-link"><ArrowLeft size={15} /> Overview</Link><span className="mentor-availability"><span className="status-dot" /> Mentor online</span></div>
      <div className="page-stack">
        <section className="mentor-header"><div><span className="eyebrow"><span className="eyebrow-dot" /> AI career agent / personal guidance</span><h1>Make your next move <span className="text-gradient">count.</span></h1><p>Your mentor connects the dots between your Career DNA, roadmap progress, and the question in front of you.</p></div><div className="mentor-header-orb"><div className="mentor-orb-ring" /><Sparkles size={25} /></div></section>
        <section className="mentor-layout">
          <aside className="mentor-context-panel">
            <div className="mentor-panel-heading"><div><span className="eyebrow">Context window</span><h2>What I know about you</h2></div><span className="mentor-lock"><Check size={12} /> private</span></div>
            <div className="mentor-signal-list"><ContextSignal icon={Compass} label="Current focus" value={focusLabel} tone="coral" /><ContextSignal icon={Lightbulb} label="Curiosity signal" value={firstInterest} tone="gold" /><ContextSignal icon={Target} label="Strength edge" value={strengths[0] ?? "Still mapping"} tone="violet" /><ContextSignal icon={FolderKanban} label="Roadmap status" value={`${profile.completedMilestones?.length ?? 0} milestone${profile.completedMilestones?.length === 1 ? "" : "s"} complete`} tone="mint" /></div>
            <div className="mentor-context-divider" />
            <div className="mentor-context-section"><span className="eyebrow">Your active signals</span><div className="mentor-tag-list">{[...interests, ...strengths].length ? [...interests, ...strengths].map(item => <span key={item}>#{item.toLowerCase().replaceAll(" ", "-")}</span>) : <span className="mentor-empty-copy">Complete Career DNA to give your Mentor more signal.</span>}</div></div>
            <div className="mentor-context-divider" />
            <div className="mentor-next-card"><span className="mentor-next-icon"><Zap size={16} /></span><div><span className="eyebrow">Suggested now</span><strong>{profile.completedMilestones?.length ? "Build your proof" : "Complete Career DNA"}</strong><small>{profile.completedMilestones?.length ? "Turn your current signal into a small project." : "Give your guidance a stronger starting point."}</small></div></div>
            <div className="mentor-context-links"><Link href="/career-discovery"><Compass size={14} /> Update Career DNA <ArrowRight size={13} /></Link><Link href="/roadmap"><Target size={14} /> Open roadmap <ArrowRight size={13} /></Link></div>
          </aside>
          <section className="mentor-chat-panel"><div className="mentor-chat-heading"><div className="mentor-avatar"><Sparkles size={17} /></div><div><strong>Career OS Mentor</strong><span>Personalized guidance · context-aware</span></div><button type="button" className="mentor-refresh" onClick={() => setMessages([{ role: "assistant", content: "Fresh thread ready. What would be most useful to figure out today?" }])} aria-label="Start a fresh Mentor thread"><RefreshCw size={15} /></button></div>{error && <div className="mentor-alert"><Lightbulb size={14} /> {error}</div>}<AIChatBox messages={messages} onSendMessage={sendMessage} isLoading={mentorMutation.isPending} height="min(600px, calc(100vh - 265px))" placeholder="Ask about your next step..." suggestedPrompts={suggestedPrompts} emptyStateMessage="Start with a question about your next move" className="mentor-chat-box" /></section>
        </section>
        <section className="mentor-principles"><span className="eyebrow">How your Mentor works</span><div className="mentor-principle-grid"><div><BookOpen size={16} /><strong>Grounded</strong><small>Uses your saved signals, not generic advice.</small></div><div><Target size={16} /><strong>Actionable</strong><small>Ends with one clear next step when useful.</small></div><div><UserRound size={16} /><strong>Yours to shape</strong><small>Offers a path without deciding your future.</small></div></div></section>
      </div>
    </main></div></div>
  );
}
