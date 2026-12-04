import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const config = JSON.parse(readFileSync(resolve(import.meta.dirname, "../vercel.json"), "utf8")) as {
  buildCommand?: string;
  outputDirectory?: string;
  rewrites?: Array<{ source?: string; destination?: string }>;
};

describe("Vercel deployment contract", () => {
  it("publishes the Vite HTML output instead of the Express bundle", () => {
    expect(config.buildCommand).toBe("pnpm build");
    expect(config.outputDirectory).toBe("dist/public");
  });

  it("routes API traffic to Express before the SPA fallback", () => {
    expect(config.rewrites?.[0]).toEqual({ source: "/api/:path*", destination: "/api" });
    expect(config.rewrites?.[1]).toEqual({ source: "/(.*)", destination: "/index.html" });
  });
});
