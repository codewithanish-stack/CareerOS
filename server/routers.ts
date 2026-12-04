import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { invokeLLM, type Message } from "./_core/llm";
import { getLatestResume, getStudentProfile, saveResumeDocument, upsertStudentProfile } from "./db";
import { z } from "zod";

const mentorMessage = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(4000),
});

const mentorProfile = z.object({
  education: z.string().max(80).optional(),
  focus: z.string().max(80).optional(),
  interests: z.array(z.string().max(80)).max(8).optional(),
  strengths: z.array(z.string().max(80)).max(8).optional(),
  workStyle: z.array(z.string().max(80)).max(8).optional(),
  completedMilestones: z.array(z.string().max(120)).max(30).optional(),
});

const tailorResumeInput = z.object({
  resume: z.string().trim().min(40).max(12000),
  targetRole: z.string().trim().min(2).max(120),
  jobDescription: z.string().trim().max(8000).optional(),
  profile: mentorProfile.optional(),
});

const studentProfileInput = z.object({
  headline: z.string().trim().max(160).optional(),
  education: z.string().trim().max(120).optional(),
  focus: z.string().trim().max(120).optional(),
  interests: z.array(z.string().trim().max(80)).max(8).optional(),
  strengths: z.array(z.string().trim().max(80)).max(8).optional(),
  workStyle: z.array(z.string().trim().max(80)).max(8).optional(),
  isDiscoverable: z.boolean().default(false),
});

const resumeDocumentInput = z.object({
  title: z.string().trim().min(1).max(160).default("My resume"),
  content: z.record(z.string(), z.unknown()),
});

const mentorFallback = (profile: z.infer<typeof mentorProfile> | undefined) => {
  const firstInterest = profile?.interests?.[0];
  const focus = profile?.focus === "proof" ? "one small proof project" : "one small experiment";
  return `I’m ready to help you make your next move. Based on your current signals${firstInterest ? ` around ${firstInterest}` : ""}, start with ${focus}: define the smallest version you could finish this week, then use what you learn to update your roadmap. When the AI connection is available, I’ll make this guidance more specific to your Career DNA.`;
};

async function askMentor(messages: z.infer<typeof mentorMessage>[], profile: z.infer<typeof mentorProfile> | undefined) {
  const systemMessage: Message = {
    role: "system",
    content: [
      "You are the AI Mentor inside Career OS, a calm and practical career guide for students from Class 10 through early career.",
      "Use the student's context to answer the question, connect advice to their roadmap, and recommend one useful next action when appropriate.",
      "Be concise, warm, specific, and transparent. Explain why your suggestion fits the student's signals.",
      "Do not present a career as a fixed destiny. Do not invent real jobs, opportunities, deadlines, companies, sources, or application links. If current listings are requested, say that Opportunity Radar needs verified source data.",
      "Prefer a short answer with a clear next step. Ask one focused follow-up question only when the context is insufficient.",
      `Student context (may be incomplete): ${JSON.stringify(profile ?? {})}`,
    ].join("\n\n"),
  };

  try {
    const completion = await invokeLLM({
      messages: [systemMessage, ...messages],
      maxTokens: 500,
    });
    const rawContent = completion.choices?.[0]?.message?.content;
    const content = typeof rawContent === "string"
      ? rawContent
      : Array.isArray(rawContent)
        ? rawContent.map(part => "text" in part ? part.text : "").join("")
        : "";
    if (!content.trim()) throw new Error("Mentor returned an empty response");
    return { content: content.trim(), mode: "ai" as const };
  } catch (error) {
    console.warn("[AI Mentor] Falling back to local guidance:", error);
    return { content: mentorFallback(profile), mode: "fallback" as const };
  }
}

async function tailorResume(input: z.infer<typeof tailorResumeInput>) {
  const fallback = `## Resume tailoring preview\n\nFor **${input.targetRole}**, lead with the evidence that shows how you build, learn, and create outcomes.\n\n### Make these changes first\n- Mirror the role language only where it is truthful to your experience.\n- Turn responsibilities into action + method + result bullets.\n- Move your strongest project or achievement into the first third of the resume.\n\n### One next step\nAdd one measurable outcome to your most relevant project, then review the tailored version for accuracy before using it.`;
  const profileContext = JSON.stringify(input.profile ?? {});
  const prompt = [
    `Target role: ${input.targetRole}`,
    `Job description (optional): ${input.jobDescription || "Not provided"}`,
    `Career OS profile context: ${profileContext}`,
    `Resume draft:\n${input.resume}`,
  ].join("\n\n");

  try {
    const completion = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are the resume tailoring engine inside Career OS. Improve a student's resume for a target role without inventing experience, metrics, employers, credentials, or tools. Keep the student's voice and clearly label suggestions. Return concise Markdown with exactly these sections: Match signal, Recommended edits, Rewritten bullets, Skill gaps to verify, and One next step. Explain why the edits fit the target role. Never claim ATS optimization guarantees or job-market certainty.",
        },
        { role: "user", content: prompt },
      ],
      maxTokens: 900,
    });
    const rawContent = completion.choices?.[0]?.message?.content;
    const content = typeof rawContent === "string"
      ? rawContent
      : Array.isArray(rawContent)
        ? rawContent.map(part => "text" in part ? part.text : "").join("")
        : "";
    if (!content.trim()) throw new Error("Resume tailoring returned an empty response");
    return { content: content.trim(), mode: "ai" as const };
  } catch (error) {
    console.warn("[Resume Tailor] Falling back to local guidance:", error);
    return { content: fallback, mode: "fallback" as const };
  }
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  ai: router({
    mentor: publicProcedure
      .input(z.object({ messages: z.array(mentorMessage).min(1).max(12), profile: mentorProfile.optional() }))
      .mutation(({ input }) => askMentor(input.messages, input.profile)),
    tailorResume: publicProcedure
      .input(tailorResumeInput)
      .mutation(({ input }) => tailorResume(input)),
  }),

  profile: router({
    me: protectedProcedure.query(({ ctx }) => getStudentProfile(ctx.user.id)),
    save: protectedProcedure
      .input(studentProfileInput)
      .mutation(({ ctx, input }) => upsertStudentProfile({ userId: ctx.user.id, ...input, isDiscoverable: input.isDiscoverable ? 1 : 0 })),
  }),

  resume: router({
    latest: protectedProcedure.query(({ ctx }) => getLatestResume(ctx.user.id)),
    save: protectedProcedure
      .input(resumeDocumentInput)
      .mutation(({ ctx, input }) => saveResumeDocument({ userId: ctx.user.id, title: input.title, content: input.content })),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
