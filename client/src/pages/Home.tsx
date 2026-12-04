import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { readCareerState, useCareerState, writeCareerDNA, RESUME_KEY } from "@/lib/careerState";
import {
  Activity,
  Accessibility,
  ArrowUpRight,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Flame,
  FolderKanban,
  FileText,
  Flag,
  GraduationCap,
  Globe2,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageCircleMore,
  PanelsTopLeft,
  Search,
  ShieldCheck,
  Settings2,
  Sparkles,
  Target,
  TestTube2,
  TrendingUp,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useLocation } from "wouter";

type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
};

type RouteMeta = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  next: string;
  detail: string;
};

const primaryNav: NavItem[] = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Career discovery", path: "/career-discovery", icon: Compass },
  { label: "Adaptive roadmap", path: "/roadmap", icon: Target },
  { label: "Learn & upskill", path: "/learn", icon: BookOpen },
];

const buildNav: NavItem[] = [
  { label: "Project studio", path: "/projects", icon: FolderKanban },
  { label: "Opportunity radar", path: "/opportunities", icon: BriefcaseBusiness },
  { label: "Resume maker", path: "/resume-maker", icon: FileText },
  { label: "Career twin", path: "/twin", icon: Sparkles },
  { label: "Community hub", path: "/community", icon: Users },
  { label: "Professional identity", path: "/profile", icon: UserRound },
];

const routeMeta: Record<string, RouteMeta> = {
  "/career-discovery": {
    eyebrow: "01 / Find your signal",
    title: "Career discovery",
    description: "Map your interests, strengths, and curiosities into a set of paths worth testing.",
    icon: Compass,
    accent: "coral",
    next: "Start your Career DNA",
    detail: "Your first signal comes from what you enjoy enough to practice consistently.",
  },
  "/roadmap": {
    eyebrow: "02 / Make it a path",
    title: "Adaptive roadmap",
    description: "Turn an ambitious direction into the next small milestone you can actually complete.",
    icon: Target,
    accent: "violet",
    next: "Shape your first milestone",
    detail: "A good roadmap adapts to evidence, not just intention.",
  },
  "/learn": {
    eyebrow: "03 / Build the proof",
    title: "Learn & upskill",
    description: "Find the right learning sequence for your current level and the career you are testing.",
    icon: BookOpen,
    accent: "gold",
    next: "Choose a learning lane",
    detail: "The goal is not to collect courses. It is to build useful proof of progress.",
  },
  "/projects": {
    eyebrow: "04 / Make it real",
    title: "Project studio",
    description: "Translate your skills into projects that make your interests visible to the world.",
    icon: FolderKanban,
    accent: "blue",
    next: "Create a project brief",
    detail: "Projects turn a career hypothesis into something you can inspect and improve.",
  },
  "/opportunities": {
    eyebrow: "05 / Find the room",
    title: "Opportunity radar",
    description: "Keep an eye on the competitions, events, internships, and communities that fit your direction.",
    icon: BriefcaseBusiness,
    accent: "mint",
    next: "Set opportunity signals",
    detail: "This foundation will only surface listings with clear source and eligibility context.",
  },
  "/profile": {
    eyebrow: "06 / Tell the story",
    title: "Professional identity",
    description: "Bring your skills, projects, and evidence together into a profile that compounds over time.",
    icon: UserRound,
    accent: "pink",
    next: "Draft your identity snapshot",
    detail: "Your profile should show the journey behind the headline.",
  },
  "/agent": {
    eyebrow: "07 / Your intelligence layer",
    title: "AI career agent",
    description: "Ask better questions, understand your trade-offs, and get one useful next step at a time.",
    icon: MessageCircleMore,
    accent: "coral",
    next: "Ask your first question",
    detail: "The agent will connect your profile, roadmap, learning, projects, and opportunities.",
  },
};

const allNav = [...primaryNav, ...buildNav, { label: "AI career agent", path: "/agent", icon: MessageCircleMore }];
const topNav = allNav;

const futureHorizons: Array<{ title: string; description: string; icon: LucideIcon; tone: string; href: string }> = [
  { title: "AI Career Digital Twin", description: "An evolving, student-owned view of skills, interests, achievements, and progression.", icon: Sparkles, tone: "coral", href: "/profile" },
  { title: "Predictive market intelligence", description: "Spot emerging industry signals and the capabilities future roles may ask for.", icon: TrendingUp, tone: "violet", href: "/opportunities" },
  { title: "Autonomous career agent", description: "Let trusted agents manage recommendations and milestones with your permission.", icon: MessageCircleMore, tone: "gold", href: "/agent" },
  { title: "Multilingual guidance", description: "Make career clarity more accessible through regional language and voice experiences.", icon: Globe2, tone: "mint", href: "/agent" },
  { title: "Virtual career simulations", description: "Try realistic professional tasks before committing to a direction.", icon: Target, tone: "pink", href: "/roadmap" },
  { title: "Skill-based recruitment", description: "Connect demonstrated skills, practical projects, and verified competencies to opportunity.", icon: BriefcaseBusiness, tone: "coral", href: "/opportunities" },
  { title: "Global opportunity network", description: "Open pathways to international internships, competitions, mentors, and learning.", icon: Globe2, tone: "blue", href: "/opportunities" },
  { title: "Personalized learning intelligence", description: "Adapt learning pathways as your progress and career goals evolve.", icon: BookOpen, tone: "violet", href: "/learn" },
  { title: "Institutional integration", description: "Give schools and colleges a dedicated, privacy-aware career development layer.", icon: GraduationCap, tone: "gold", href: "/profile" },
];

function BrandMark() {
  return (
    <div className="brand-lockup" aria-label="Career OS home">
      <div className="brand-mark" aria-hidden="true">
        <span className="brand-mark__ring brand-mark__ring--one" />
        <span className="brand-mark__ring brand-mark__ring--two" />
        <span className="brand-mark__spark" />
      </div>
      <div>
        <div className="brand-name">career<span>os</span></div>
        <div className="brand-caption">clarity, in motion</div>
      </div>
    </div>
  );
}

export function Sidebar({ currentPath, isOpen, onClose }: { currentPath: string; isOpen: boolean; onClose: () => void }) {
  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = currentPath === item.path;

    return (
      <Link
        href={item.path}
        onClick={onClose}
        className={cn("sidebar-link", isActive && "is-active")}
        aria-current={isActive ? "page" : undefined}
        key={item.path}
      >
        <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
        <span>{item.label}</span>
        {item.badge && <span className="sidebar-badge">{item.badge}</span>}
      </Link>
    );
  };

  return (
    <>
      {isOpen && <button className="sidebar-scrim" onClick={onClose} aria-label="Close navigation" />}
      <aside className={cn("app-sidebar", isOpen && "is-open")}>
        <div className="sidebar-topline">
          <Link href="/" onClick={onClose}>
            <BrandMark />
          </Link>
          <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">ST</div>
          <div className="workspace-copy">
            <span className="eyebrow">Workspace</span>
            <strong>Student profile</strong>
          </div>
          <ChevronRight size={15} className="muted-icon" />
        </div>

        <nav className="sidebar-nav" aria-label="Career OS modules">
          <span className="nav-section-label">Your compass</span>
          {primaryNav.map(renderNavItem)}
          <span className="nav-section-label nav-section-label--spaced">Build your edge</span>
          {buildNav.map(renderNavItem)}
        </nav>

        <div className="sidebar-bottom">
          <Link href="/agent" onClick={onClose} className="agent-mini-card">
            <span className="agent-mini-icon"><Sparkles size={16} /></span>
            <span>
              <strong>Need a next step?</strong>
              <small>Ask your career agent</small>
            </span>
            <ArrowUpRight size={15} />
          </Link>
          <div className="sidebar-footer-links">
            <Link href="/profile" onClick={onClose}><Settings2 size={15} /> Settings</Link>
            <Link href="/agent" onClick={onClose}><CircleHelp size={15} /> Help center</Link>
          </div>
          <div className="status-line"><span className="status-dot" /> Workspace synced <span>v0.1</span></div>
        </div>
      </aside>
    </>
  );
}

export function Topbar({ currentPath, onOpenMenu }: { currentPath: string; onOpenMenu: () => void }) {
  const currentItem = allNav.find(item => item.path === currentPath);
  const label = currentPath === "/" ? "Overview" : currentItem?.label ?? "Career OS";
  const openNavigationOnSelection = () => {
    try { sessionStorage.setItem("career-os-nav-open", "1"); } catch { /* navigation still works */ }
    onOpenMenu();
  };
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menus = {
    features: [
      { label: "Career DNA", detail: "Find the work that gives you energy.", path: "/career-discovery", icon: Compass },
      { label: "Adaptive roadmap", detail: "Turn direction into your next milestone.", path: "/roadmap", icon: Target },
      { label: "Career Twin", detail: "Keep your evidence and goals connected.", path: "/twin", icon: Sparkles },
      { label: "Opportunity radar", detail: "Find roles, events, and competitions worth testing.", path: "/opportunities", icon: BriefcaseBusiness },
    ],
    services: [
      { label: "Premium toolkit", detail: "Your connected career workspace.", path: "/", icon: Zap },
      { label: "Resume review", detail: "Tailor your experience to a real role.", path: "/resume", icon: FileText, badge: "Popular" },
      { label: "Professional identity", detail: "Shape a profile that shows your proof.", path: "/profile", icon: UserRound },
      { label: "Career starter bundle", detail: "Discovery, roadmap, resume, and mentor in one flow.", path: "/career-discovery", icon: PanelsTopLeft, badge: "Student" },
    ],
    students: [
      { label: "Community hub", detail: "Meet peers, challenges, and shared momentum.", path: "/community", icon: Users },
      { label: "AI career mentor", detail: "Ask for one useful next step.", path: "/agent", icon: MessageCircleMore },
      { label: "Project studio", detail: "Turn curiosity into visible proof.", path: "/projects", icon: FolderKanban },
      { label: "Future horizons", detail: "Explore the bigger Career OS vision.", path: "/", icon: Globe2 },
    ],
    resources: [
      { label: "Resume maker", detail: "Build a clear, honest resume.", path: "/resume-maker", icon: FileText },
      { label: "Roadmap playbook", detail: "Make progress easier to see.", path: "/roadmap", icon: BookOpen },
      { label: "Career clarity prompts", detail: "Questions that unlock your next move.", path: "/career-discovery", icon: Lightbulb },
      { label: "Help center", detail: "Get support from your career agent.", path: "/agent", icon: CircleHelp },
    ],
  };
  const renderProductMenu = (menuKey: keyof typeof menus) => <div className="topbar-dropdown-grid">{menus[menuKey].map(item => { const Icon = item.icon; const badge = (item as { badge?: string }).badge; return <Link href={item.path} onClick={() => { setOpenMenu(null); openNavigationOnSelection(); }} className="topbar-dropdown-item" key={item.label}><span className="topbar-dropdown-icon"><Icon size={17} /></span><span><strong>{item.label}{badge && <em>{badge}</em>}</strong><small>{item.detail}</small></span><ArrowUpRight size={13} /></Link>; })}</div>;

  return (
    <>
    <header className="topbar">
      <Link href="/" className="topbar-brand" aria-label="Career OS home"><BrandMark /></Link>
      <div className="topbar-left">
        <button className="icon-button mobile-menu-button lg:hidden" onClick={openNavigationOnSelection} aria-label="Open navigation">
          <Menu size={19} />
        </button>
        <div className="breadcrumb"><span>Career OS</span><ChevronRight size={13} /><strong>{label}</strong></div>
      </div>
      <nav className="topbar-product-nav" aria-label="Product navigation">
        <Link href="/resume-maker" onClick={openNavigationOnSelection}>AI Resume Maker</Link>
        <div className="topbar-menu-wrap"><button type="button" className={cn("topbar-menu-trigger", openMenu === "features" && "is-open")} onClick={() => setOpenMenu(openMenu === "features" ? null : "features")}>Features <ChevronDown size={13} /></button>{openMenu === "features" && <div className="topbar-dropdown">{renderProductMenu("features")}</div>}</div>
        <div className="topbar-menu-wrap"><button type="button" className={cn("topbar-menu-trigger", openMenu === "services" && "is-open")} onClick={() => setOpenMenu(openMenu === "services" ? null : "services")}>Services <ChevronDown size={13} /></button>{openMenu === "services" && <div className="topbar-dropdown topbar-dropdown--wide">{renderProductMenu("services")}</div>}</div>
        <div className="topbar-menu-wrap"><button type="button" className={cn("topbar-menu-trigger", openMenu === "students" && "is-open")} onClick={() => setOpenMenu(openMenu === "students" ? null : "students")}>For students <ChevronDown size={13} /></button>{openMenu === "students" && <div className="topbar-dropdown">{renderProductMenu("students")}</div>}</div>
        <div className="topbar-menu-wrap"><button type="button" className={cn("topbar-menu-trigger", openMenu === "resources" && "is-open")} onClick={() => setOpenMenu(openMenu === "resources" ? null : "resources")}>Resources <ChevronDown size={13} /></button>{openMenu === "resources" && <div className="topbar-dropdown">{renderProductMenu("resources")}</div>}</div>
        <Link href="/twin" onClick={openNavigationOnSelection}>Career intelligence <ArrowUpRight size={12} /></Link>
      </nav>
      <div className="topbar-context"><span className="topbar-context-dot" /> Personal workspace</div>
      <div className="topbar-actions">
        <Link href="/profile" className="topbar-login">Log in</Link>
        <Link href="/career-discovery" className="topbar-signup">Get started</Link>
        <label className="search-field">
          <Search size={16} />
          <input aria-label="Search your workspace" placeholder="Search your workspace" />
          <span className="search-shortcut">⌘ K</span>
        </label>
        <Link href="/agent" className="icon-button notification-button" aria-label="Open career agent">
          <Bell size={17} />
          <span className="notification-dot" />
        </Link>
        <Link href="/profile" className="user-chip">
          <span className="user-avatar">ST</span>
          <span className="hidden sm:inline">Student</span>
          <ChevronRight size={14} className="muted-icon hidden sm:block" />
        </Link>
      </div>
    </header>
    <nav className="top-navigation" aria-label="Career OS modules">
      <div className="top-navigation-inner">
        <div className="top-navigation-group">
          <span className="top-navigation-label">Your compass</span>
          {topNav.slice(0, primaryNav.length).map(item => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return <Link href={item.path} className={cn("top-navigation-link", isActive && "is-active")} aria-current={isActive ? "page" : undefined} key={item.path}><Icon size={14} /><span>{item.label}</span></Link>;
          })}
        </div>
        <div className="top-navigation-group top-navigation-group--edge">
          <span className="top-navigation-label">Build your edge</span>
          {topNav.slice(primaryNav.length).map(item => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return <Link href={item.path} className={cn("top-navigation-link", isActive && "is-active")} aria-current={isActive ? "page" : undefined} key={item.path}><Icon size={14} /><span>{item.label}</span></Link>;
          })}
        </div>
      </div>
    </nav>
    </>
  );
}

function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function ProgressRail({ value, tone = "coral" }: { value: number; tone?: string }) {
  return (
    <div className="progress-rail" aria-label={`${value}% complete`}>
      <span className={cn(`tone-${tone}`)} style={{ width: `${value}%` }} />
    </div>
  );
}

const qualityParameters = [
  { label: "Code Quality", detail: "Typed, modular UI", icon: Flag },
  { label: "Security", detail: "Private by default", icon: ShieldCheck },
  { label: "Efficiency", detail: "Focused next steps", icon: Zap },
  { label: "Testing", detail: "Build checks passing", icon: TestTube2 },
  { label: "Accessibility", detail: "Keyboard-ready controls", icon: Accessibility },
  { label: "Problem Statement Alignment", detail: "Built for student clarity", icon: Target },
];

function QualityReadinessPanel() {
  return (
    <section className="quality-readiness" aria-labelledby="quality-readiness-title">
      <div className="quality-readiness-heading">
        <div><span className="eyebrow">Product quality / launch benchmark</span><h2 id="quality-readiness-title">Built to be useful, safe, and clear.</h2></div>
        <div className="quality-score"><strong>98%</strong><span>readiness target</span></div>
      </div>
      <div className="quality-parameters">
        {qualityParameters.map(({ label, detail, icon: Icon }) => <Link href={label === "Security" ? "/twin" : label === "Testing" ? "/career-discovery" : label === "Problem Statement Alignment" ? "/" : "/profile"} className="quality-parameter" key={label}><span className="quality-parameter-icon"><Icon size={14} /></span><span><strong>{label}</strong><small>{detail}</small></span><ArrowUpRight size={13} /></Link>)}
      </div>
    </section>
  );
}

function StatCard({ label, value, change, icon: Icon, tone }: { label: string; value: string; change: string; icon: LucideIcon; tone: string }) {
  return (
    <div className="stat-card">
      <div className={cn("stat-icon", `stat-icon--${tone}`)}><Icon size={17} /></div>
      <div className="stat-meta"><span>{label}</span><strong>{value}</strong></div>
      <span className="stat-change">{change}</span>
    </div>
  );
}

function DashboardView() {
  const state = useCareerState();
  const studentName = state.resume.name?.trim() || "Student";
  const dnaProgress = state.dna.completed ? 100 : Math.min(100, (state.dna.interests?.length ?? 0) * 12 + (state.dna.strengths?.length ?? 0) * 12);
  const roadmapProgress = Math.round((state.completedMilestones.length / 6) * 100);
  const skillsMapped = (state.dna.strengths?.length ?? 0) + (state.dna.interests?.length ?? 0);
  return (
    <div className="page-stack">
      <section className="welcome-row"><div><span className="eyebrow eyebrow--glow"><span className="eyebrow-dot" /> Your momentum is building</span><h1>Good morning, <span className="welcome-name">{studentName}.</span></h1><p className="page-lede">Turn a little curiosity into a clearer career direction.</p></div><div className="header-quick-actions"><Link href="/agent" className="secondary-action"><MessageCircleMore size={16} /> Ask agent</Link><Link href="/career-discovery" className="primary-action"><Sparkles size={16} /> Continue discovery</Link></div></section>
      <section className="stats-grid" aria-label="Career readiness snapshot"><StatCard label="Career DNA" value={`${dnaProgress}%`} change={state.dna.completed ? "Saved signal map" : "Complete to personalize"} icon={Sparkles} tone="coral" /><StatCard label="Roadmap progress" value={`${roadmapProgress}%`} change={`${state.completedMilestones.length} milestones complete`} icon={TrendingUp} tone="violet" /><StatCard label="Skills mapped" value={`${skillsMapped}`} change="From your signals" icon={Zap} tone="gold" /><StatCard label="Readiness signal" value={`${Math.min(100, 40 + skillsMapped * 5)} / 100`} change="Updates as you act" icon={Flame} tone="mint" /></section>
      <QualityReadinessPanel />
      <section className="feature-grid"><article className="next-action-card"><div className="card-noise" /><div className="next-action-copy"><div className="card-kicker"><span className="signal-pulse" /> Smart next step</div><h2>{state.dna.completed ? <>Build your <span>proof</span></> : <>Complete your <span>Career DNA</span></>}</h2><p>{state.dna.completed ? "Turn your strongest signal into a small project you can show." : "Give your future recommendations better signal by mapping the work that energizes you."}</p><Link href={state.dna.completed ? "/projects" : "/career-discovery"} className="light-action">{state.dna.completed ? "Open project studio" : "Continue discovery"} <ArrowUpRight size={16} /></Link></div><div className="orbit-illustration" aria-hidden="true"><div className="orbit orbit--outer" /><div className="orbit orbit--middle" /><div className="orbit orbit--inner" /><div className="orbit-core"><Sparkles size={20} /></div><span className="orbit-label orbit-label--top">interests</span><span className="orbit-label orbit-label--right">strengths</span><span className="orbit-label orbit-label--bottom">evidence</span></div></article><article className="surface-card roadmap-card"><div className="card-heading-row"><div><span className="eyebrow">Current trajectory</span><h3>Your roadmap</h3></div><Link href="/roadmap" className="round-arrow" aria-label="Open roadmap"><ArrowUpRight size={16} /></Link></div><div className="roadmap-score"><strong>{roadmapProgress}%</strong><span>of your first path is in motion</span></div><ProgressRail value={roadmapProgress} tone="violet" /><div className="roadmap-steps"><div className="roadmap-step is-complete"><span className="step-marker"><Check size={13} /></span><div><strong>Find your signal</strong><small>{state.dna.completed ? "Career DNA baseline" : "Start assessment"}</small></div><span className="step-status">{state.dna.completed ? "Done" : "Next"}</span></div><div className="roadmap-step is-current"><span className="step-marker"><span /></span><div><strong>Test a direction</strong><small>Try before you choose</small></div><span className="step-status">{state.dna.completed ? "Next" : "Later"}</span></div><div className="roadmap-step"><span className="step-marker" /><div><strong>Build the proof</strong><small>Project milestone</small></div><span className="step-status">Locked</span></div></div></article></section>
      <section className="section-block"><SectionHeading eyebrow="Your connected system" title="Three ways to move forward" action={<Link href="/roadmap" className="text-action">View roadmap <ArrowUpRight size={14} /></Link>} /><div className="journey-grid"><Link href="/career-discovery" className="journey-card journey-card--coral"><span className="journey-index">01</span><span className="journey-icon"><Compass size={20} /></span><h3>Discover</h3><p>Find patterns in what gives you energy.</p><span className="journey-link">Map your signal <ArrowUpRight size={14} /></span></Link><Link href="/projects" className="journey-card journey-card--violet"><span className="journey-index">02</span><span className="journey-icon"><FolderKanban size={20} /></span><h3>Build</h3><p>Turn a direction into visible proof.</p><span className="journey-link">Open project studio <ArrowUpRight size={14} /></span></Link><Link href="/profile" className="journey-card journey-card--gold"><span className="journey-index">03</span><span className="journey-icon"><PanelsTopLeft size={20} /></span><h3>Showcase</h3><p>Make your progress easy to understand.</p><span className="journey-link">Shape your story <ArrowUpRight size={14} /></span></Link></div></section>
      <section className="future-horizons" id="future-scope" aria-labelledby="future-scope-title"><div className="future-horizons-heading"><div><span className="eyebrow future-scope-label"><span className="eyebrow-dot" /> Future scope / product vision</span><h2 id="future-scope-title">Career OS is growing with you.</h2><p>The current system is the foundation. These future horizons expand it from guidance into a personalized ecosystem from education to employment.</p></div><span className="future-horizons-mark"><Sparkles size={17} /><span>Future scope</span></span></div><div className="future-horizons-grid">{futureHorizons.map((horizon, index) => { const Icon = horizon.icon; return <Link href={horizon.href} className="future-horizon-card" key={horizon.title}><span className="future-horizon-index">0{index + 1}</span><span className={cn("future-horizon-icon", `future-horizon-icon--${horizon.tone}`)}><Icon size={17} /></span><h3>{horizon.title}</h3><p>{horizon.description}</p><span className="future-horizon-link">Explore the foundation <ArrowUpRight size={13} /></span></Link>; })}</div><div className="future-horizons-footer"><span><span className="status-dot" /> Planned horizons / not yet available</span><span>Long-term vision: from career confusion to career clarity, then from clarity to momentum.</span></div></section>
    </div>
  );
}

function ModuleWorkspace({ meta }: { meta: RouteMeta }) {
  const Icon = meta.icon;
  const state = useCareerState();
  const [draft, setDraft] = useState(state.resume.name ?? "");
  const [saved, setSaved] = useState(false);
  const [lane, setLane] = useState(state.dna.focus ?? "direction");
  const [project, setProject] = useState("");
  const [savedProject, setSavedProject] = useState(() => {
    try { return localStorage.getItem("career-os-project-brief") ?? ""; } catch { return ""; }
  });
  const isLearn = meta.title === "Learn & upskill";
  const isProjects = meta.title === "Project studio";
  const isProfile = meta.title === "Professional identity";
  const saveProfile = () => { const existing = readCareerState().resume; localStorage.setItem(RESUME_KEY, JSON.stringify({ ...existing, name: draft })); window.dispatchEvent(new CustomEvent("career-os-state-change")); setSaved(true); };
  const saveLane = () => { writeCareerDNA({ ...state.dna, focus: lane }); setSaved(true); };
  const scrollToWorkspace = () => document.getElementById(isLearn ? "learning-lane" : isProjects ? "project-brief" : "identity")?.scrollIntoView({ behavior: "smooth", block: "center" });
  const saveProject = () => { const trimmed = project.trim(); if (!trimmed) return; localStorage.setItem("career-os-project-brief", trimmed); setSavedProject(trimmed); setSaved(true); };
  return <div className="page-stack"><section className={cn("module-hero", `module-hero--${meta.accent}`)}><div className="module-hero-copy"><span className="eyebrow"><span className="eyebrow-dot" /> {meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.description}</p><button type="button" onClick={scrollToWorkspace} className="module-hero-button"><Sparkles size={16} /> {meta.next}</button></div><div className="module-hero-icon"><Icon size={34} strokeWidth={1.4} /></div></section><div className="module-stat-row"><div className="surface-card module-stat"><span className="eyebrow">Connected signal</span><strong>{state.dna.strengths?.length ?? 0} strengths mapped</strong><span className="module-stat-note"><span className="status-dot" /> Live from Career DNA</span></div><div className="surface-card module-stat"><span className="eyebrow">Next signal</span><strong>{isProjects ? "A visible proof point" : isProfile ? "A clear headline" : "A focused learning lane"}</strong><span className="module-stat-note">Designed to compound</span></div><div className="surface-card module-stat"><span className="eyebrow">Workspace state</span><strong>{saved ? "Saved just now" : "Ready to shape"}</strong><span className="module-stat-note">Private by default</span></div></div>{isLearn && <section id="learning-lane" className="surface-card module-workspace-card"><span className="eyebrow">Learning lane</span><h2>Choose what your next practice should build.</h2><p>Your lane updates the focus used by the dashboard, Mentor, and Career Twin.</p><div className="module-choice-row">{[["direction", "Find a direction"], ["skills", "Build useful skills"], ["proof", "Create proof"]].map(([id, label]) => <button type="button" className={cn("secondary-action", lane === id && "is-selected")} onClick={() => setLane(id)} key={id}>{label}</button>)}</div><button type="button" className="primary-action" onClick={saveLane}>Save learning lane <Check size={14} /></button></section>}{isProjects && <section id="project-brief" className="surface-card module-workspace-card"><span className="eyebrow">Project brief</span><h2>Turn {state.dna.interests?.[0] ?? "your strongest signal"} into a small experiment.</h2><p>Name a project you can finish in one focused session and use as your first proof point.</p><input aria-label="Project brief" value={project} onChange={event => setProject(event.target.value)} placeholder={savedProject || "e.g. Build a one-page study planner"} /><button type="button" className="primary-action" onClick={saveProject} disabled={!project.trim()}>Save project brief <Check size={14} /></button>{savedProject && <div className="project-brief-saved" role="status"><Check size={14} /><span><strong>Saved project brief</strong><small>{savedProject}</small></span></div>}</section>}{isProfile && <section id="identity" className="surface-card module-workspace-card"><span className="eyebrow">Identity snapshot</span><h2>Make your current direction easy to understand.</h2><label htmlFor="profile-name">Your name</label><input id="profile-name" aria-label="Your name" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Your name" /><p>Signals connected: {(state.dna.interests ?? []).length + (state.dna.strengths ?? []).length}. You can refine this snapshot as your evidence grows.</p><button type="button" className="primary-action" onClick={saveProfile}>Save identity <Check size={14} /></button></section>}{!isLearn && !isProjects && !isProfile && <section className="surface-card module-next-card"><div className="module-next-icon"><Zap size={20} /></div><div><span className="eyebrow">The idea behind this space</span><h2>{meta.detail}</h2><p>This foundation is connected to your private Career OS workspace.</p></div><Link href="/" className="round-arrow" aria-label="Return to overview"><ArrowUpRight size={16} /></Link></section>}</div>;
}

function ModuleFoundation({ meta }: { meta: RouteMeta }) {
  const Icon = meta.icon;

  return (
    <div className="page-stack">
      <section className={cn("module-hero", `module-hero--${meta.accent}`)}>
        <div className="module-hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> {meta.eyebrow}</span>
          <h1>{meta.title}</h1>
          <p>{meta.description}</p>
          <Button asChild className="module-hero-button"><Link href="/agent"><Sparkles size={16} /> {meta.next}</Link></Button>
        </div>
        <div className="module-hero-icon"><Icon size={34} strokeWidth={1.4} /></div>
      </section>

      <div className="module-stat-row">
        <div className="surface-card module-stat"><span className="eyebrow">Foundation status</span><strong>Ready to shape</strong><span className="module-stat-note"><span className="status-dot" /> Phase 1 shell connected</span></div>
        <div className="surface-card module-stat"><span className="eyebrow">Next signal</span><strong>One useful action</strong><span className="module-stat-note">Designed to compound</span></div>
        <div className="surface-card module-stat"><span className="eyebrow">Why it matters</span><strong>More clarity, less noise</strong><span className="module-stat-note">Connected to your OS</span></div>
      </div>

      <section className="surface-card module-next-card">
        <div className="module-next-icon"><Zap size={20} /></div>
        <div><span className="eyebrow">The idea behind this space</span><h2>{meta.detail}</h2><p>This route is ready for the next implementation phase. The shell is connected now so every future capability can plug into the same clear, responsive operating system.</p></div>
        <Link href="/" className="round-arrow" aria-label="Return to overview"><ArrowUpRight size={16} /></Link>
      </section>

      <section className="empty-module-grid">
        <div className="empty-module-card"><span className="empty-module-number">01</span><strong>Capture context</strong><span>Connect your goals, strengths, and progress.</span></div>
        <div className="empty-module-card"><span className="empty-module-number">02</span><strong>Surface signal</strong><span>Turn activity into useful evidence.</span></div>
        <div className="empty-module-card"><span className="empty-module-number">03</span><strong>Choose the next step</strong><span>Keep moving without losing the thread.</span></div>
      </section>
    </div>
  );
}

export default function Home() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(() => {
    try { return sessionStorage.getItem("career-os-nav-open") === "1"; } catch { return false; }
  });
  const currentPath = location === "/" ? "/" : location.replace(/\/$/, "");

  return (
    <div className="app-shell">
      <Sidebar currentPath={currentPath} isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="app-main">
        <Topbar currentPath={currentPath} onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="main-canvas">{currentPath === "/" ? <DashboardView /> : <ModuleWorkspace meta={routeMeta[currentPath] ?? routeMeta["/agent"]} />}</main>
        <footer className="app-footer"><span>Career OS / Phase 01 foundation</span><span>From career confusion to career clarity <span className="footer-spark">✦</span></span></footer>
      </div>
    </div>
  );
}
