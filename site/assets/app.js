const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const searchInput = document.querySelector("#track-search");
const searchStatus = document.querySelector("#search-status");
const trackCards = [...document.querySelectorAll(".track-card")];
const noResults = document.querySelector("#no-results");
const roadmapToggle = document.querySelector("#roadmap-toggle");
const roadmapDetails = [...document.querySelectorAll(".roadmap")];
const navMenu = document.querySelector(".nav-menu");
const mobileNavigation = window.matchMedia("(max-width: 680px)");

navMenu.open = !mobileNavigation.matches;
mobileNavigation.addEventListener("change", () => {
  navMenu.open = !mobileNavigation.matches;
});

themeToggle.addEventListener("click", () => {
  const isDark = root.dataset.theme !== "dark";
  root.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleTracks = 0;

  for (const card of trackCards) {
    const matches = card.textContent.toLocaleLowerCase().includes(query);
    card.hidden = !matches;
    if (matches) visibleTracks += 1;
  }

  noResults.hidden = visibleTracks !== 0;
  searchStatus.textContent = query ? `${visibleTracks} ${visibleTracks === 1 ? "track" : "tracks"} match “${searchInput.value.trim()}”.` : "";
});

roadmapToggle.addEventListener("click", () => {
  const shouldExpand = roadmapToggle.getAttribute("aria-expanded") !== "true";
  for (const roadmap of roadmapDetails) {
    roadmap.open = shouldExpand;
  }
  roadmapToggle.setAttribute("aria-expanded", String(shouldExpand));
  roadmapToggle.textContent = shouldExpand ? "Collapse roadmaps" : "Expand roadmaps";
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
    if (mobileNavigation.matches) navMenu.open = false;
  });
}

for (const roadmap of roadmapDetails) {
  roadmap.addEventListener("toggle", () => {
    const allOpen = roadmapDetails.every((item) => item.open);
    const allClosed = roadmapDetails.every((item) => !item.open);
    roadmapToggle.setAttribute("aria-expanded", String(allOpen));
    roadmapToggle.textContent = allOpen ? "Collapse roadmaps" : "Expand roadmaps";
    if (!allClosed && !allOpen) roadmapToggle.setAttribute("aria-expanded", "false");
  });
}
