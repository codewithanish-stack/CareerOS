import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { Sidebar, Topbar } from "./pages/Home";
import { Route, Switch, useLocation } from "wouter";
import { lazy, Suspense, useState, type ComponentType } from "react";

// Keep the dashboard shell eager, but load feature routes only when a student opens them.
// This prevents heavyweight editor, chart, and community code from blocking first paint.
const CareerDiscovery = lazy(() => import("./pages/CareerDiscovery"));
const AIMentor = lazy(() => import("./pages/AIMentor"));
const Community = lazy(() => import("./pages/Community"));
const DigitalTwin = lazy(() => import("./pages/DigitalTwin"));
const JobMarket = lazy(() => import("./pages/JobMarket"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const ResumeMaker = lazy(() => import("./pages/ResumeMaker"));

const appRoutes = [
  "/",
  "/career-discovery",
  "/roadmap",
  "/learn",
  "/projects",
  "/opportunities",
  "/resume",
  "/resume-maker",
  "/twin",
  "/community",
  "/profile",
  "/agent",
] as const;

function NavigationFrame({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(() => {
    try { return sessionStorage.getItem("career-os-nav-open") === "1"; } catch { return false; }
  });
  const currentPath = location === "/" ? "/" : location.replace(/\/$/, "");
  const closeNavigation = () => {
    try { sessionStorage.removeItem("career-os-nav-open"); } catch { /* navigation still closes */ }
    setMobileMenuOpen(false);
  };

  return <div className="app-shell"><Sidebar currentPath={currentPath} isOpen={mobileMenuOpen} onClose={closeNavigation} /><div className="app-main"><Topbar currentPath={currentPath} onOpenMenu={() => setMobileMenuOpen(true)} /><main className="module-route-frame">{children}</main></div></div>;
}

function RouteLoading() {
  return <div className="route-loading" role="status" aria-live="polite"><span className="status-dot" /> Loading your workspace...</div>;
}

function withNavigation(Page: ComponentType) {
  return function NavigatedPage() {
    return <NavigationFrame><Suspense fallback={<RouteLoading />}><Page /></Suspense></NavigationFrame>;
  };
}

const CareerDiscoveryWithNavigation = withNavigation(CareerDiscovery);
const RoadmapWithNavigation = withNavigation(Roadmap);
const AIMentorWithNavigation = withNavigation(AIMentor);
const JobMarketWithNavigation = withNavigation(JobMarket);
const ResumeMakerWithNavigation = withNavigation(ResumeMaker);
const DigitalTwinWithNavigation = withNavigation(DigitalTwin);
const CommunityWithNavigation = withNavigation(Community);

function Router() {
  return (
    <Switch>
      {appRoutes.map(path => (
        <Route key={path} path={path} component={path === "/career-discovery" ? CareerDiscoveryWithNavigation : path === "/roadmap" ? RoadmapWithNavigation : path === "/agent" ? AIMentorWithNavigation : path === "/opportunities" || path === "/resume" ? JobMarketWithNavigation : path === "/resume-maker" ? ResumeMakerWithNavigation : path === "/twin" ? DigitalTwinWithNavigation : path === "/community" ? CommunityWithNavigation : Home} />
      ))}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Suspense fallback={<RouteLoading />}><Router /></Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
