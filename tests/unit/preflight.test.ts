import { describe, expect, it } from "vitest";
import {
  MAX_SIMULATION_HTML_BYTES,
  runHtmlPreflightCheck,
} from "../../src/lib/simulation/preflight";

describe("runHtmlPreflightCheck", () => {
  it("accepts valid Three.js HTML using cdnjs.cloudflare.com and Google Fonts without warnings", () => {
    const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Pendulum Lab</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" />
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <style>html, body { width: 100%; height: 100%; margin: 0; }</style>
  </head>
  <body>
    <canvas id="scene"></canvas>
  </body>
</html>`;

    const result = runHtmlPreflightCheck(html);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.byteSize).toBeGreaterThan(0);
  });

  it("emits a non-blocking warning for 100vw / 100vh layout traps", () => {
    const html = `<!DOCTYPE html>
<html>
  <head>
    <style>body { width: 100vw; height: 100vh; margin: 0; }</style>
  </head>
  <body><main>Simulation</main></body>
</html>`;

    const result = runHtmlPreflightCheck(html);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings.some((w) => w.includes("100vw/100vh"))).toBe(true);
  });

  it("warns on relative asset references and unallowlisted external origins", () => {
    const html = `<!DOCTYPE html>
<html>
  <head>
    <script src="./local-engine.js"></script>
    <script src="https://unknown-cdn.example.com/lib.js"></script>
  </head>
  <body><div>Lab</div></body>
</html>`;

    const result = runHtmlPreflightCheck(html);
    expect(result.valid).toBe(true);
    expect(result.warnings.some((w) => w.includes("relative asset path"))).toBe(true);
    expect(result.warnings.some((w) => w.includes("unknown-cdn.example.com"))).toBe(true);
  });

  it("rejects files larger than 10 MB", () => {
    const overhead = "<!DOCTYPE html><html><body></body></html>";
    const paddingSize = MAX_SIMULATION_HTML_BYTES + 1024;
    const oversized = `${overhead}${"a".repeat(paddingSize)}`;

    const result = runHtmlPreflightCheck(oversized);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("exceeds the 10 MB maximum limit"))).toBe(true);
  });

  it("rejects empty files, invalid HTML structure, and parent-frame access patterns", () => {
    const emptyResult = runHtmlPreflightCheck("   ");
    expect(emptyResult.valid).toBe(false);
    expect(emptyResult.errors).toContain("Simulation HTML file is empty.");

    const missingTags = runHtmlPreflightCheck("<div>Not a full HTML document</div>");
    expect(missingTags.valid).toBe(false);
    expect(missingTags.errors).toContain("Missing <html> root element.");
    expect(missingTags.errors).toContain("Missing <body> element.");

    const unsafeHtml = `<html><body><script>window.top.location = "https://evil.test"; console.log(parent.document.cookie);</script></body></html>`;
    const unsafeResult = runHtmlPreflightCheck(unsafeHtml);
    expect(unsafeResult.valid).toBe(false);
    expect(unsafeResult.errors.some((e) => e.includes("window.top.location"))).toBe(true);
    expect(unsafeResult.errors.some((e) => e.includes("parent.document.cookie"))).toBe(true);
  });
});
