import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const file = (name: string) => readFileSync(resolve(import.meta.dirname, `../client/src/${name}`), "utf8");

afterEach(() => vi.unstubAllGlobals());

describe("Career OS client contracts", () => {
  it("keeps the Career Twin strength claim derived from selected DNA", () => {
    const twin = file("pages/DigitalTwin.tsx");
    expect(twin).toContain("const profile: TwinProfile = { ...state.dna");
    expect(twin).toContain("strengths[0] ?? \"Strengths are being mapped\"");
    expect(twin).not.toContain("useState<TwinProfile>(() => readProfile())");
  });

  it("uses one shared persisted state source for roadmap and Mentor", () => {
    expect(file("pages/Roadmap.tsx")).toContain("writeRoadmapProgress(next)");
    expect(file("pages/AIMentor.tsx")).toContain("useCareerState()");
    expect(file("pages/Home.tsx")).toContain("useCareerState()");
  });

  it("labels the chat composer controls for assistive technology", () => {
    const chat = file("components/AIChatBox.tsx");
    expect(chat).toContain('aria-label="Message your Career OS Mentor"');
    expect(chat).toContain('aria-label={isLoading ? "Sending message" : "Send message"}');
  });

  it("keeps the shared route frame from introducing a nested main landmark", () => {
    const app = file("App.tsx");
    expect(app).toContain('<div className="module-route-frame">{children}</div>');
    expect(app).not.toContain('<main className="module-route-frame">');
  });

  it("provides real actions for previously dead controls", () => {
    expect(file("pages/Roadmap.tsx")).toContain("setShowOptions(value => !value)");
    expect(file("pages/DigitalTwin.tsx")).toContain("setReviewing(reviewing === claim.title ? null : claim.title)");
  });

  it("persists and confirms a Project Studio brief", () => {
    const home = file("pages/Home.tsx");
    expect(home).toContain('localStorage.setItem("career-os-project-brief", trimmed)');
    expect(home).toContain('className="project-brief-saved" role="status"');
    expect(home).toContain("scrollIntoView({ behavior: \"smooth\", block: \"center\" })");
  });

  it("parses malformed persisted progress defensively", async () => {
    const storage = new Map<string, string>([["career-os-roadmap-progress", "not-json"]]);
    vi.stubGlobal("localStorage", { getItem: (key: string) => storage.get(key) ?? null });
    const { readCareerState } = await import("../client/src/lib/careerState");
    expect(readCareerState().completedMilestones).toEqual([]);
  });
});
