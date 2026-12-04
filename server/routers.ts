import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM, type Message } from "./_core/llm";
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
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
