import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readSiteFile = (file) => readFile(path.join(repositoryRoot, "site", file), "utf8");
const appScript = await readSiteFile("assets/app.js");

const renderCatalog = async (response) => {
  const trackGrid = { innerHTML: "" };
  const context = {
    document: {
      querySelector(selector) {
        assert.equal(selector, "#track-grid");
        return trackGrid;
      },
    },
    fetch: async () => response,
  };
  vm.runInNewContext(appScript, context, { filename: "site/assets/app.js" });
  await new Promise((resolve) => setImmediate(resolve));
  return trackGrid.innerHTML;
};

test("renders accessible topic links and escapes catalog content", async () => {
  const html = await renderCatalog({
    ok: true,
    json: async () => ({
      tracks: [{
        id: "systems/one",
        title: "Systems <script>alert(1)</script>",
        description: "Learn & practice safely",
        modules: [{ id: "one" }, { id: "two" }],
      }],
    }),
  });

  assert.match(html, /href="reader\.html\?track=systems%2Fone"/);
  assert.match(html, /aria-label="Explore Systems &lt;script&gt;alert\(1\)&lt;\/script&gt;, 2 lessons"/);
  assert.match(html, /Learn &amp; practice safely/);
  assert.doesNotMatch(html, /<script>/);
});

test("shows an accessible error when the topic catalog is empty", async () => {
  const html = await renderCatalog({ ok: true, json: async () => ({ tracks: [] }) });

  assert.match(html, /role="alert"/);
  assert.match(html, /The topic catalog is empty\./);
});

test("shows the catalog request failure instead of leaving topics loading", async () => {
  const html = await renderCatalog({
    ok: false,
    status: 503,
    json: async () => ({}),
  });

  assert.match(html, /role="alert"/);
  assert.match(html, /Catalog request failed \(503\)/);
});

test("keeps the home page topic-only and credits Vaibhav at the bottom", async () => {
  const html = await readSiteFile("index.html");

  assert.match(html, /<h1 id="topics-heading">Topics<\/h1>/);
  assert.doesNotMatch(html, /revision|roadmap|practice/i);
  assert.match(html, /Made with ❤️ by <a href="https:\/\/github\.com\/vsharma2430"/);
  assert.ok(html.indexOf("</main>") < html.indexOf('<footer class="site-footer">'));
});

test("uses the SVG brand mark for both page headers and the favicon", async () => {
  const [landing, reader, brand] = await Promise.all([
    readSiteFile("index.html"),
    readSiteFile("reader.html"),
    readSiteFile("assets/brand.svg"),
  ]);

  for (const html of [landing, reader]) {
    assert.match(html, /rel="icon" href="assets\/brand\.svg"/);
    assert.match(html, /class="brand-mark-image" src="assets\/brand\.svg"/);
  }
  assert.match(brand, /<svg\b[^>]*viewBox="0 0 48 48"/);
  assert.match(brand, /<path\b/);
});

test("allows hiding and restoring the progress and topic sidebar", async () => {
  const [landing, reader, script, settings, styles] = await Promise.all([
    readSiteFile("index.html"),
    readSiteFile("reader.html"),
    readSiteFile("assets/reader.js"),
    readSiteFile("assets/settings.js"),
    readSiteFile("assets/styles.css"),
  ]);

  assert.match(reader, /class="reader-header-actions">[\s\S]*?<button class="settings-button sidebar-toggle" id="sidebar-toggle"[^>]*aria-controls="lesson-sidebar"[^>]*aria-expanded="true"/);
  assert.match(reader, /<svg class="sidebar-icon-hide"/);
  assert.match(reader, /<svg class="sidebar-icon-show"/);
  assert.match(reader, /<a class="reader-topics-link" href="index\.html" aria-label="All topics" title="All topics">[\s\S]*?<svg/);
  assert.equal((reader.match(/class="chapter-arrow"/g) || []).length, 2);
  assert.doesNotMatch(reader, /PREVIOUS LESSON|NEXT LESSON/);
  assert.match(script, /previous\.setAttribute\("aria-label", previousLesson \? `Previous lesson:/);
  assert.match(script, /next\.setAttribute\("aria-label", nextLesson \? `Next lesson:/);
  assert.match(script, /sidebarToggle\.setAttribute\("aria-label", label\)/);
  assert.match(script, /learndesign-sidebar-hidden-v1/);
  assert.match(script, /setSidebarHidden\(hidden\)/);
  assert.match(settings, /querySelectorAll\('\.settings-button\[aria-haspopup="dialog"\]'\)/);
  assert.match(styles, /\.reader-layout\.sidebar-hidden \.lesson-sidebar \{ display: none; \}/);
  assert.match(styles, /\.reader-layout\.sidebar-hidden \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.doesNotMatch(reader, /<span>Settings<\/span>/);
  assert.doesNotMatch(landing, /<span>Settings<\/span>/);
});
