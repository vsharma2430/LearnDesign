const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const searchInput = document.querySelector("#track-search");
const searchStatus = document.querySelector("#search-status");
const trackGrid = document.querySelector("#track-grid");
const noResults = document.querySelector("#no-results");
const roadmapToggle = document.querySelector("#roadmap-toggle");
const mobileNavigation = window.matchMedia("(max-width: 680px)");
const themeKey = "learndesign-theme";

const initializeRevisionDiagram = async () => {
  const diagram = document.querySelector(".revision-flow .mermaid");
  if (!diagram) return;

  const showUnavailableMessage = (details = "") => {
    const notice = document.createElement("p");
    notice.className = "mermaid-render-error";
    notice.setAttribute("role", "status");
    notice.textContent = `Diagram preview unavailable; follow the revision steps above.${details}`;
    diagram.replaceWith(notice);
  };

  if (!window.mermaid) {
    showUnavailableMessage();
    return;
  }

  try {
    window.mermaid.initialize({ startOnLoad: false, theme: "neutral" });
    await window.mermaid.run({ nodes: [diagram] });
  } catch (error) {
    const details = error instanceof Error ? ` ${error.message}` : "";
    showUnavailableMessage(details);
  }
};

const setTheme = (theme) => {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
};

setTheme(localStorage.getItem(themeKey) || "light");
themeToggle.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  localStorage.setItem(themeKey, theme);
});

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const lessonURL = (lesson) => `reader.html?lesson=${encodeURIComponent(lesson.id)}`;

const renderTrack = (track, index) => {
  const previewTopics = track.topics.slice(0, 7);
  const moreTopics = track.topics.length - previewTopics.length;
  const topics = previewTopics.map((topic) => `<span>${escapeHTML(topic)}</span>`).join("")
    + (moreTopics > 0 ? `<span class="visually-hidden" aria-hidden="true">${escapeHTML(track.topics.slice(7).join(" "))}</span>` : "");
  const modules = track.modules.map((module) => (
    `<li><a href="${lessonURL(module)}">${escapeHTML(module.title)}</a></li>`
  )).join("");
  const firstLesson = track.modules[0];
  const className = `track-card track-variant-${index % 4}`;

  return `<article class="${className}">
    <div class="track-topline"><span class="track-icon" aria-hidden="true">${["↔", "⌘", "▤", "◈", "⌗"][index % 5]}</span><span class="track-step">${String(index + 1).padStart(2, "0")} · ${escapeHTML(track.category)}</span></div>
    <h3>${escapeHTML(track.title)}</h3>
    <p class="track-summary">${escapeHTML(track.description)}</p>
    <div class="topic-list" aria-label="${escapeHTML(track.title)} topics">${topics}${moreTopics > 0 ? `<span>+ ${moreTopics} more</span>` : ""}</div>
    <details class="roadmap">
      <summary><span>Browse ${track.modules.length} lessons</span><span class="summary-arrow" aria-hidden="true">⌄</span></summary>
      <ol class="module-list">${modules}</ol>
      <a class="roadmap-source" href="${lessonURL(firstLesson)}">Start this track <span aria-hidden="true">→</span></a>
    </details>
  </article>`;
};

const updateSearch = () => {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const cards = [...trackGrid.querySelectorAll(".track-card")];
  let visibleTracks = 0;

  for (const card of cards) {
    const matches = card.textContent.toLocaleLowerCase().includes(query);
    card.hidden = !matches;
    if (matches) visibleTracks += 1;
  }

  noResults.hidden = visibleTracks !== 0;
  searchStatus.textContent = query
    ? `${visibleTracks} ${visibleTracks === 1 ? "track" : "tracks"} match “${searchInput.value.trim()}”.`
    : "";
};

const initializeRoadmaps = () => {
  const roadmaps = [...trackGrid.querySelectorAll(".roadmap")];
  roadmapToggle.addEventListener("click", () => {
    const shouldExpand = roadmapToggle.getAttribute("aria-expanded") !== "true";
    for (const roadmap of roadmaps) roadmap.open = shouldExpand;
    roadmapToggle.setAttribute("aria-expanded", String(shouldExpand));
    roadmapToggle.textContent = shouldExpand ? "Collapse roadmaps" : "Expand roadmaps";
  });
  for (const roadmap of roadmaps) {
    roadmap.addEventListener("toggle", () => {
      const allOpen = roadmaps.every((item) => item.open);
      roadmapToggle.setAttribute("aria-expanded", String(allOpen));
      roadmapToggle.textContent = allOpen ? "Collapse roadmaps" : "Expand roadmaps";
    });
  }
};

const initialize = async () => {
  try {
    const response = await fetch("content/catalog.json");
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const catalog = await response.json();
    trackGrid.innerHTML = catalog.tracks.map(renderTrack).join("");

    searchInput.addEventListener("input", updateSearch);
    initializeRoadmaps();
  } catch (error) {
    trackGrid.innerHTML = `<p class="catalog-error" role="alert">The lesson catalog could not be loaded. ${escapeHTML(error.message)}</p>`;
    searchInput.disabled = true;
    roadmapToggle.disabled = true;
  }
};

document.querySelector(".nav-menu").open = !mobileNavigation.matches;
mobileNavigation.addEventListener("change", () => {
  document.querySelector(".nav-menu").open = !mobileNavigation.matches;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && document.activeElement !== searchInput) {
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
    event.preventDefault();
    searchInput.focus();
  }
});

for (const link of document.querySelectorAll(".nav-links a")) {
  link.addEventListener("click", () => {
    if (mobileNavigation.matches) document.querySelector(".nav-menu").open = false;
  });
}

initializeRevisionDiagram();
initialize();
