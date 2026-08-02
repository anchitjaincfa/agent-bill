import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const repositoryRoot = process.cwd();
const runtimeRoots = ["app", "components", "fixtures", "lib"];

function sourceFiles(directory: string): string[] {
  const absolute = join(repositoryRoot, directory);
  if (!existsSync(absolute)) return [];
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const child = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(child);
    return /\.(?:ts|tsx)$/.test(entry.name) ? [child] : [];
  });
}

const files = runtimeRoots.flatMap(sourceFiles);
const sources = files.map((file) => ({ file, content: readFileSync(join(repositoryRoot, file), "utf8") }));
const combined = sources.map(({ file, content }) => `\n/* ${relative(repositoryRoot, join(repositoryRoot, file))} */\n${content}`).join("\n");

function offendingFiles(pattern: RegExp): string[] {
  return sources.filter(({ content }) => pattern.test(content)).map(({ file }) => file);
}

describe("release runtime invariants", () => {
  it("has no API route, server mutation, outbound primitive, or remote asset URL", () => {
    expect(files.filter((file) => /(?:^|\/)app\/api\//.test(file) || /(?:^|\/)route\.tsx?$/.test(file))).toEqual([]);
    const forbidden = [
      /\bfetch\s*\(/,
      /\bXMLHttpRequest\b/,
      /\bWebSocket\b/,
      /\bEventSource\b/,
      /\bMath\.random\s*\(/,
      /\bsendBeacon\b/,
      /<form[^>]*\baction\s*=/i,
      /\bhttps?:\/\//i,
      /["']use server["']/,
    ];
    for (const pattern of forbidden) expect(offendingFiles(pattern), String(pattern)).toEqual([]);
  });

  it("uses only ephemeral browser state and no cookie API", () => {
    expect(offendingFiles(/\blocalStorage\b|\bdocument\.cookie\b|\bcookies\s*\(/)).toEqual([]);
    expect(combined).toContain("sessionStorage");
  });

  it("contains no real carrier brands or transactional calls to action", () => {
    const realBrands = /State Farm|GEICO|Progressive|Allstate|Liberty Mutual|Farmers Insurance|Nationwide|USAA|Travelers|American Family|Erie Insurance|Auto-Owners/i;
    const transactionLanguage = /Get a quote|Get quote|Buy now|Purchase policy|Upload your policy|Upload policy|Contact (?:a )?(?:carrier|broker)|Pay now/i;
    expect(offendingFiles(realBrands)).toEqual([]);
    expect(offendingFiles(transactionLanguage)).toEqual([]);
  });

  it("keeps the dependency surface free of AI, payment, messaging, OCR, and analytics clients", () => {
    const manifest = JSON.parse(readFileSync(join(repositoryRoot, "package.json"), "utf8")) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    const dependencyNames = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
    expect(dependencyNames.filter((name) => /openai|anthropic|stripe|braintree|twilio|sendgrid|ocr|analytics|segment|sentry/i.test(name))).toEqual([]);
  });

  it("ships every required product route", () => {
    const required = [
      "app/page.tsx", "app/how-it-works/page.tsx", "app/glossary/page.tsx", "app/about-this-demo/page.tsx",
      "app/blueprint/page.tsx", "app/start/page.tsx", "app/policy/page.tsx", "app/extraction/page.tsx",
      "app/clarify/page.tsx", "app/priorities/page.tsx", "app/acknowledge/page.tsx", "app/compare/page.tsx",
      "app/offer/[id]/page.tsx", "app/switching/page.tsx", "app/renewal/page.tsx", "app/manage/page.tsx",
    ];
    expect(required.filter((file) => !existsSync(join(repositoryRoot, file)))).toEqual([]);
  });

  it("keeps exactly four disclosure IDs and uses badge print rendering", () => {
    const ids = [...combined.matchAll(/data-testid="(disclosure-[a-z0-9-]+)"/g)].map((match) => match[1]);
    expect([...new Set(ids)].sort()).toEqual([
      "disclosure-compare-acknowledgement",
      "disclosure-offer-card-badge",
      "disclosure-ribbon",
      "disclosure-score-explainer",
    ]);
    expect(combined).not.toContain("PrintWatermark");
    expect(combined).not.toContain("print-watermark");
    const badge = readFileSync(join(repositoryRoot, "components/disclosure/OfferCardBadge.tsx"), "utf8");
    expect(badge).toContain("print:border-black");
    expect(badge).toContain("DEMO - NOT A QUOTE");
  });

  it("names the aggregate policy deductible distinctly from coverage deductibles", () => {
    const flow = readFileSync(join(repositoryRoot, "components/flow/FlowApp.tsx"), "utf8");
    expect(flow).toContain("Lower aggregate policy deductible");
    expect(flow).toContain("Aggregate policy deductible");
    expect(flow).not.toContain("Lower deductible");
    expect(flow).not.toContain("Policy deductible");
  });
  it("keeps the native button reset from overriding component colors", () => {
    const styles = readFileSync(join(repositoryRoot, "app/globals.css"), "utf8");
    const reset = styles.match(/button,\s*input,\s*textarea,\s*select\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(reset).toContain("font: inherit");
    expect(reset).not.toMatch(/\bcolor\s*:/);
    expect(reset).not.toMatch(/\bbackground(?:-color)?\s*:/);
  });
});
