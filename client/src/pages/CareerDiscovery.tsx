import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  UserRound,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { notifyCareerStateChanged } from "@/lib/careerState";

type Option = { id: string; label: string; detail?: string; icon?: typeof Compass };
type StoredAssessment = { education: string; focus: string; interests: string[]; strengths: string[]; workStyle: string[]; completed: boolean };

const STORAGE_KEY = "career-os-career-dna";

const educationOptions: Option[] = [
  { id: "school", label: "Class 10–12", detail: "Exploring what could be next", icon: GraduationCap },
  { id: "college", label: "College student", detail: "Building direction alongside study", icon: Target },
  { id: "internship", label: "Internship-ready", detail: "Ready to test a path in the real world", icon: Zap },
  { id: "early-career", label: "Early career", detail: "Turning first experience into momentum", icon: UserRound },
];

const focusOptions: Option[] = [
  { id: "direction", label: "Find a direction", detail: "I want to see which paths fit me" },
  { id: "skills", label: "Build useful skills", detail: "I know a direction and need a plan" },
  { id: "proof", label: "Create proof", detail: "I want projects and experience" },
];

const interestOptions: Option[] = [
  { id: "building", label: "Building things", detail: "Products, systems, prototypes" },
  { id: "data", label: "Making sense of data", detail: "Patterns, logic, evidence" },
  { id: "people", label: "Helping people grow", detail: "Teaching, coaching, community" },
  { id: "creative", label: "Making ideas visual", detail: "Design, storytelling, expression" },
  { id: "business", label: "Spotting opportunities", detail: "Markets, strategy, momentum" },
  { id: "research", label: "Going deeper", detail: "Questions, experiments, discovery" },
];

const strengthOptions: Option[] = [
  { id: "curiosity", label: "I ask good questions", detail: "I naturally look for the why" },
  { id: "clarity", label: "I make complex things clear", detail: "I can find the simple thread" },
  { id: "follow-through", label: "I keep going", detail: "Consistency is one of my edges" },
  { id: "empathy", label: "I notice what people need", detail: "I read the room and respond" },
  { id: "experimentation", label: "I learn by trying", detail: "I prefer a small test to a big guess" },
  { id: "craft", label: "I care about the details", detail: "I enjoy polishing the work" },
];

const workStyleOptions: Option[] = [
  { id: "solo", label: "Deep focus", detail: "Give me space to get into the work" },
  { id: "team", label: "Thoughtful collaboration", detail: "Better ideas happen together" },
  { id: "variety", label: "Variety and motion", detail: "I like changing problems" },
  { id: "structure", label: "A clear system", detail: "I do my best work with a plan" },
];

function ChoiceCard({ option, selected, onSelect, multi = false }: { option: Option; selected: boolean; onSelect: () => void; multi?: boolean }) {
  const Icon = option.icon;
  return (
    <button type="button" className={cn("dna-choice", selected && "is-selected")} onClick={onSelect} aria-pressed={selected}>
      <span className="dna-choice-check">{selected ? <Check size={13} /> : multi ? <span /> : null}</span>
      {Icon && <span className="dna-choice-icon"><Icon size={17} /></span>}
      <span className="dna-choice-copy"><strong>{option.label}</strong>{option.detail && <small>{option.detail}</small>}</span>
      <ChevronRight size={15} className="dna-choice-arrow" />
    </button>
  );
}

function StepHeader({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="dna-step-header">
      <span className="eyebrow"><span className="eyebrow-dot" /> {step}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function ProgressHeader({ step, onBack }: { step: number; onBack: () => void }) {
  const labels = ["Context", "Curiosity", "Strengths", "Work style"];
  return (
    <div className="dna-progress-header">
      <Link href="/" className="dna-back-link"><ArrowLeft size={15} /> Overview</Link>
      <div className="dna-progress-track">
        {labels.map((label, index) => <div className={cn("dna-progress-step", index < step - 1 && "is-complete", index === step - 1 && "is-current")} key={label}><span>{index < step - 1 ? <Check size={10} /> : index + 1}</span><small>{label}</small></div>)}
      </div>
      <button type="button" className="dna-exit-button" onClick={onBack}>Save & exit</button>
    </div>
  );
}

function ResultView({ assessment, onRestart }: { assessment: StoredAssessment; onRestart: () => void }) {
  const profile = useMemo(() => {
    const has = (id: string) => assessment.interests.includes(id) || assessment.strengths.includes(id);
    const builder = 64 + (has("building") ? 11 : 0) + (has("craft") ? 8 : 0) + (has("experimentation") ? 7 : 0);
    const strategist = 61 + (has("data") ? 12 : 0) + (has("business") ? 9 : 0) + (has("clarity") ? 7 : 0);
    const catalyst = 58 + (has("people") ? 14 : 0) + (has("empathy") ? 9 : 0) + (has("creative") ? 7 : 0);
    return [
      { title: "Product builder", score: Math.min(builder, 96), description: "You may enjoy turning fuzzy problems into useful things people can use.", tags: ["building", "experimentation"] },
      { title: "Insight strategist", score: Math.min(strategist, 94), description: "You may find energy in connecting evidence, systems, and a smart next move.", tags: ["data", "clarity"] },
      { title: "Growth catalyst", score: Math.min(catalyst, 92), description: "You may be at your best when ideas help people change, learn, or move forward.", tags: ["people", "empathy"] },
    ].sort((a, b) => b.score - a.score);
  }, [assessment]);

  return (
    <div className="dna-results-wrap">
      <div className="dna-results-hero">
        <div className="dna-results-orbit" aria-hidden="true"><div /><div /><span><Sparkles size={22} /></span></div>
        <div className="dna-results-copy"><span className="eyebrow"><span className="eyebrow-dot" /> Your first signal map</span><h1>Your Career DNA is taking shape.</h1><p>This is not a verdict or a permanent label. It is a useful starting point for choosing what to test next.</p><div className="dna-result-meta"><span><Check size={13} /> Saved to your workspace</span><span><WandSparkles size={13} /> Updates as you grow</span></div></div>
      </div>
      <div className="dna-results-heading"><div><span className="eyebrow">Exploration paths</span><h2>Three directions worth testing</h2></div><span className="dna-match-note"><span className="status-dot" /> Based on your signals</span></div>
      <div className="dna-path-grid">
        {profile.map((path, index) => <article className={cn("dna-path-card", index === 0 && "is-leading")} key={path.title}><div className="dna-path-top"><span className="dna-path-index">0{index + 1}</span><span className="dna-path-score">{path.score}% fit</span></div><h3>{path.title}</h3><p>{path.description}</p><div className="dna-path-bar"><span style={{ width: `${path.score}%` }} /></div><div className="dna-path-tags">{path.tags.map(tag => <span key={tag}>#{tag}</span>)}</div><Link href="/roadmap" className="dna-path-link">See the learning path <ArrowRight size={14} /></Link></article>)}
      </div>
      <div className="dna-next-card"><span className="dna-next-icon"><Target size={18} /></span><div><span className="eyebrow">Smart next step</span><h3>Try before you choose</h3><p>Pick one small challenge to turn a promising signal into evidence.</p></div><Button asChild><Link href="/projects">Open Project Studio <ArrowRight size={15} /></Link></Button></div>
      <div className="dna-result-actions"><button type="button" className="dna-reset-link" onClick={onRestart}><RotateCcw size={14} /> Retake assessment</button><Link href="/" className="dna-reset-link">Return to overview <ArrowRight size={14} /></Link></div>
    </div>
  );
}

export default function CareerDiscovery() {
  const [step, setStep] = useState(0);
  const [education, setEducation] = useState("");
  const [focus, setFocus] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [strengths, setStrengths] = useState<string[]>([]);
  const [workStyle, setWorkStyle] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredAssessment;
        setEducation(parsed.education ?? ""); setFocus(parsed.focus ?? ""); setInterests(parsed.interests ?? []); setStrengths(parsed.strengths ?? []); setWorkStyle(parsed.workStyle ?? []);
        if (parsed.completed) setStep(5);
      }
    } catch { /* A fresh assessment is still available if local storage is unavailable. */ }
    setLoaded(true);
  }, []);

  const assessment: StoredAssessment = { education, focus, interests, strengths, workStyle, completed: step === 5 };
  const toggle = (value: string, current: string[], setter: (next: string[]) => void, limit: number) => setter(current.includes(value) ? current.filter(item => item !== value) : current.length < limit ? [...current, value] : current);
  const canContinue = step === 1 ? education !== "" && focus !== "" : step === 2 ? interests.length >= 2 : step === 3 ? strengths.length >= 2 : step === 4 ? workStyle.length >= 1 : true;
  const continueStep = () => {
    if (!canContinue) return;
    if (step === 4) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...assessment, completed: true }));
      notifyCareerStateChanged();
      setStep(5);
      return;
    }
    setStep(current => Math.min(current + 1, 5));
  };
  const restart = () => { localStorage.removeItem(STORAGE_KEY); notifyCareerStateChanged(); setEducation(""); setFocus(""); setInterests([]); setStrengths([]); setWorkStyle([]); setStep(0); };

  if (!loaded) return <div className="dna-loading"><span className="status-dot" /> Preparing your assessment...</div>;
  if (step === 5) return <div className="app-shell"><main className="dna-page dna-page--results"><ResultView assessment={assessment} onRestart={restart} /></main></div>;

  return (
    <div className="app-shell"><main className="dna-page">
      <ProgressHeader step={step} onBack={() => setStep(0)} />
      {step === 0 && <section className="dna-intro"><div className="dna-intro-visual"><div className="dna-intro-orbit dna-intro-orbit--one" /><div className="dna-intro-orbit dna-intro-orbit--two" /><div className="dna-intro-core"><Sparkles size={29} /></div><span className="dna-floating-label dna-floating-label--one">interests</span><span className="dna-floating-label dna-floating-label--two">strengths</span><span className="dna-floating-label dna-floating-label--three">evidence</span></div><div className="dna-intro-copy"><span className="eyebrow"><span className="eyebrow-dot" /> Career discovery / 01</span><h1>Meet your <span className="text-gradient">Career DNA.</span></h1><p>A living map of what energizes you, what you are good at, and what is worth testing next.</p><div className="dna-intro-points"><div><span>01</span><strong>Find your signal</strong><small>Start with what feels naturally interesting.</small></div><div><span>02</span><strong>See your patterns</strong><small>Connect interests to strengths and work style.</small></div><div><span>03</span><strong>Choose a next test</strong><small>Turn a possibility into a small experiment.</small></div></div><Button type="button" className="dna-primary-button" onClick={() => setStep(1)}>Begin assessment <ArrowRight size={16} /></Button><span className="dna-save-note"><Zap size={13} /> Takes about 3 minutes · progress saves automatically</span></div></section>}
      {step === 1 && <section className="dna-step-panel"><StepHeader step="01 / Context" title="Where are you in the journey?" description="There is no wrong starting point. This simply helps us tune the language and pace." /><div className="dna-form-group"><span className="dna-form-label">Your current stage</span><div className="dna-choice-grid dna-choice-grid--four">{educationOptions.map(option => <ChoiceCard key={option.id} option={option} selected={education === option.id} onSelect={() => setEducation(option.id)} />)}</div></div><div className="dna-form-group"><span className="dna-form-label">What would be most useful right now?</span><div className="dna-choice-grid dna-choice-grid--three">{focusOptions.map(option => <ChoiceCard key={option.id} option={option} selected={focus === option.id} onSelect={() => setFocus(option.id)} />)}</div></div></section>}
      {step === 2 && <section className="dna-step-panel"><StepHeader step="02 / Curiosity" title="What keeps pulling you in?" description="Choose at least two. Go with the ideas you would happily spend a Saturday exploring." /><div className="dna-selection-count"><span><span className="status-dot" /> Select 2–4 signals</span><strong>{interests.length} / 4</strong></div><div className="dna-choice-grid dna-choice-grid--three">{interestOptions.map(option => <ChoiceCard key={option.id} option={option} selected={interests.includes(option.id)} onSelect={() => toggle(option.id, interests, setInterests, 4)} multi />)}</div></section>}
      {step === 3 && <section className="dna-step-panel"><StepHeader step="03 / Strengths" title="What do people rely on you for?" description="Pick the strengths that show up when you are doing work you care about." /><div className="dna-selection-count"><span><span className="status-dot" /> Select 2–4 strengths</span><strong>{strengths.length} / 4</strong></div><div className="dna-choice-grid dna-choice-grid--three">{strengthOptions.map(option => <ChoiceCard key={option.id} option={option} selected={strengths.includes(option.id)} onSelect={() => toggle(option.id, strengths, setStrengths, 4)} multi />)}</div></section>}
      {step === 4 && <section className="dna-step-panel"><StepHeader step="04 / Work style" title="How do you do your best work?" description="Your environment matters. Choose the modes that help you stay curious and useful." /><div className="dna-selection-count"><span><span className="status-dot" /> Select 1–2 modes</span><strong>{workStyle.length} / 2</strong></div><div className="dna-choice-grid dna-choice-grid--four">{workStyleOptions.map(option => <ChoiceCard key={option.id} option={option} selected={workStyle.includes(option.id)} onSelect={() => toggle(option.id, workStyle, setWorkStyle, 2)} multi />)}</div><div className="dna-privacy-note"><Lightbulb size={16} /><span><strong>Keep it useful, not fixed.</strong> Your Career DNA is an evolving signal map. You can update it whenever your goals change.</span></div></section>}
      {step > 0 && <div className="dna-step-footer"><button type="button" className="dna-back-button" onClick={() => setStep(current => Math.max(current - 1, 0))}><ArrowLeft size={15} /> Back</button><div className="dna-step-footer-right"><span>{step === 4 ? "Ready to see your first signal map?" : "You can change this later"}</span><Button type="button" className="dna-primary-button" disabled={!canContinue} onClick={continueStep}>{step === 4 ? "Reveal my Career DNA" : "Continue"} <ArrowRight size={16} /></Button></div></div>}
    </main></div>
  );
}
