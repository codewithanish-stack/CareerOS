import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import CareerDiscovery from "./pages/CareerDiscovery";
import AIMentor from "./pages/AIMentor";
import Community from "./pages/Community";
import DigitalTwin from "./pages/DigitalTwin";
import JobMarket from "./pages/JobMarket";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Roadmap from "./pages/Roadmap";
import ResumeMaker from "./pages/ResumeMaker";
import { Route, Switch } from "wouter";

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

function Router() {
  return (
    <Switch>
      {appRoutes.map(path => (
        <Route key={path} path={path} component={path === "/career-discovery" ? CareerDiscovery : path === "/roadmap" ? Roadmap : path === "/agent" ? AIMentor : path === "/opportunities" || path === "/resume" ? JobMarket : path === "/resume-maker" ? ResumeMaker : path === "/twin" ? DigitalTwin : path === "/community" ? Community : Home} />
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
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
