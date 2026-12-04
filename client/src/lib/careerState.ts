import { useEffect, useState } from "react";

export const CAREER_DNA_KEY = "career-os-career-dna";
export const ROADMAP_PROGRESS_KEY = "career-os-roadmap-progress";
export const RESUME_KEY = "career-os-resume-maker";

export type CareerDNA = {
  education?: string;
  focus?: string;
  interests?: string[];
  strengths?: string[];
  workStyle?: string[];
  completed?: boolean;
};

export type CareerState = {
  dna: CareerDNA;
  completedMilestones: string[];
  resume: { name?: string; headline?: string; bio?: string; skills?: string[] };
};

function parse<T>(value: string | null, fallback: T): T {
  try {
    const parsed = value ? JSON.parse(value) : fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function readCareerState(): CareerState {
  if (typeof localStorage === "undefined") return { dna: {}, completedMilestones: [], resume: {} };
  const milestones = parse<unknown>(localStorage.getItem(ROADMAP_PROGRESS_KEY), []);
  return {
    dna: parse<CareerDNA>(localStorage.getItem(CAREER_DNA_KEY), {}),
    completedMilestones: Array.isArray(milestones) ? milestones.filter((item): item is string => typeof item === "string") : [],
    resume: parse(localStorage.getItem(RESUME_KEY), {}),
  };
}

export function notifyCareerStateChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("career-os-state-change"));
}

export function writeCareerDNA(dna: CareerDNA) {
  localStorage.setItem(CAREER_DNA_KEY, JSON.stringify(dna));
  notifyCareerStateChanged();
}

export function writeRoadmapProgress(ids: string[]) {
  localStorage.setItem(ROADMAP_PROGRESS_KEY, JSON.stringify(ids));
  notifyCareerStateChanged();
}

export function useCareerState() {
  const [state, setState] = useState<CareerState>(readCareerState);
  useEffect(() => {
    const refresh = () => setState(readCareerState());
    window.addEventListener("storage", refresh);
    window.addEventListener("career-os-state-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("career-os-state-change", refresh);
    };
  }, []);
  return state;
}
