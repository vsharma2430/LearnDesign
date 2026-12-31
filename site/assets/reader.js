const root = document.documentElement;
const progressKey = "learndesign-progress-v1";
const sidebarPreferenceKey = "learndesign-sidebar-hidden-v1";
const lessonContent = document.querySelector("#lesson-content");
const navigation = document.querySelector("#lesson-navigation");
const readerLayout = document.querySelector(".reader-layout");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const saveStatus = document.querySelector("#save-status");
let catalog;
let lessons = [];
let currentIndex = -1;
let currentTrack;
let trackLessonIndex = -1;
let progress = { completed: [], lastLesson: "" };

const setSidebarHidden = (hidden) => {
  readerLayout.classList.toggle("sidebar-hidden", hidden);
  sidebarToggle.setAttribute("aria-expanded", String(!hidden));
  const label = hidden ? "Show progress and topics" : "Hide progress and topics";
  sidebarToggle.setAttribute("aria-label", label);
  sidebarToggle.title = label;
};

try {
  setSidebarHidden(localStorage.getItem(sidebarPreferenceKey) === "true");
} catch (error) {
  saveStatus.textContent = `Reader layout preference could not be read: ${error.message}`;
}

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const loadProgress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || "{}");
    progress = {
      completed: Array.isArray(saved.completed) ? saved.completed.filter((id) => typeof id === "string") : [],
      lastLesson: typeof saved.lastLesson === "string" ? saved.lastLesson : "",
    };
  } catch (error) {
    saveStatus.textContent = `Saved progress could not be read: ${error.message}`;
  }
};

const saveProgress = () => {
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
    saveStatus.textContent = "Progress is saved in this browser.";
  } catch (error) {
    saveStatus.textContent = `Progress could not be saved: ${error.message}`;
  }
};

const renderProgress = () => {
  const completed = new Set(progress.completed);
  const count = lessons.filter((lesson) => completed.has(lesson.id)).length;
  const percentage = lessons.length ? Math.round((count / lessons.length) * 100) : 0;
  const bar = document.querySelector("#progress-bar");
  document.querySelector("#progress-count").textContent = `${count} / ${lessons.length}`;
  bar.setAttribute("aria-valuenow", String(percentage));
  bar.querySelector("span").style.width = `${percentage}%`;

  for (const link of navigation.querySelectorAll("[data-lesson-id]")) {
    const isComplete = completed.has(link.dataset.lessonId);
    link.classList.toggle("is-complete", isComplete);
    link.querySelector(".lesson-check").textContent = isComplete ? "✓" : "";
  }
};

const renderNavigation = () => {
  navigation.innerHTML = catalog.tracks.map((track) => {
    const modules = Array.isArray(track.modules) ? track.modules : [];
    const trackLessons = modules.map((lesson) => {
      const selected = lesson.id === lessons[currentIndex]?.id;
      return `<a class="lesson-nav-link${selected ? " is-active" : ""}" href="?lesson=${encodeURIComponent(lesson.id)}" data-lesson-id="${escapeHTML(lesson.id)}"${selected ? ' aria-current="page"' : ""}>
        <span class="lesson-check" aria-hidden="true"></span><span>${escapeHTML(lesson.title)}</span>
      </a>`;
    }).join("");
    const open = modules.some((lesson) => lesson.id === lessons[currentIndex]?.id);
    return `<details class="lesson-nav-track"${open ? " open" : ""}>
      <summary><span>${escapeHTML(track.title)}</span><small>${modules.length}</small></summary>
      <div class="lesson-nav-items">${trackLessons}</div>
    </details>`;
  }).join("");
  renderProgress();
};

const renderChapterControls = () => {
  const previous = document.querySelector("#previous-lesson");
  const next = document.querySelector("#next-lesson");
  const previousLesson = currentTrack.modules[trackLessonIndex - 1];
  const nextLesson = currentTrack.modules[trackLessonIndex + 1];
  previous.classList.toggle("is-disabled", !previousLesson);
  next.classList.toggle("is-disabled", !nextLesson);
  previous.href = previousLesson ? `?lesson=${encodeURIComponent(previousLesson.id)}` : "#";
  next.href = nextLesson ? `?lesson=${encodeURIComponent(nextLesson.id)}` : "#";
  previous.setAttribute("aria-label", previousLesson ? `Previous lesson: ${previousLesson.title}` : "No previous lesson");
  next.setAttribute("aria-label", nextLesson ? `Next lesson: ${nextLesson.title}` : "No next lesson");
  previous.title = previousLesson ? `Previous lesson: ${previousLesson.title}` : "No previous lesson";
  next.title = nextLesson ? `Next lesson: ${nextLesson.title}` : "No next lesson";
  previous.setAttribute("aria-disabled", String(!previousLesson));
  next.setAttribute("aria-disabled", String(!nextLesson));
};

const renderMermaidDiagrams = async () => {
  const codeBlocks = [...lessonContent.querySelectorAll("pre code.language-mermaid")];
  for (const code of codeBlocks) {
    const diagram = document.createElement("div");
    diagram.className = "mermaid";
    diagram.dataset.source = code.textContent;
    diagram.textContent = code.textContent;
    code.closest("pre").replaceWith(diagram);
  }

  const diagrams = [...lessonContent.querySelectorAll(".mermaid")];
  if (!diagrams.length) return;

  let rendererError = "";
  if (!window.mermaid) {
    rendererError = "Mermaid did not load.";
  } else {
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: root.dataset.theme === "dark" ? "dark" : "default",
      });
    } catch (error) {
      rendererError = error.message;
    }
  }

  for (const diagram of diagrams) {
    const source = diagram.dataset.source || diagram.textContent;
    diagram.textContent = source;
    diagram.removeAttribute("data-processed");
    try {
      if (rendererError) throw new Error(rendererError);
      await window.mermaid.run({ nodes: [diagram] });
    } catch (error) {
      const notice = document.createElement("p");
      notice.className = "mermaid-render-error";
      notice.textContent = `Diagram could not be rendered (${error.message}). Showing source instead.`;
      const fallback = document.createElement("pre");
      fallback.textContent = source;
      diagram.replaceChildren(notice, fallback);
      diagram.classList.add("mermaid-error");
    }
  }
};

const renderLesson = async () => {
  const lesson = lessons[currentIndex];
  if (!lesson) throw new Error("The requested lesson does not exist in this catalog.");
  currentTrack = catalog.tracks.find((track) => (
    Array.isArray(track.modules) && track.modules.some((module) => module.id === lesson.id)
  ));
  if (!currentTrack) throw new Error("The lesson does not belong to a track in this catalog.");
  trackLessonIndex = currentTrack.modules.findIndex((module) => module.id === lesson.id);
  const response = await fetch(lesson.path);
  if (!response.ok) throw new Error(`Could not load "${lesson.title}" (${response.status}).`);
  const markdown = await response.text();
  if (!window.marked || !window.DOMPurify) throw new Error("The Markdown renderer could not be loaded. Check your connection and reload.");

  const rendered = window.marked.parse(markdown);
  lessonContent.innerHTML = window.DOMPurify.sanitize(rendered);
  const sourceURL = new URL(lesson.path, document.baseURI);
  for (const element of lessonContent.querySelectorAll("[href], [src]")) {
    for (const attribute of ["href", "src"]) {
      const value = element.getAttribute(attribute);
      if (!value || /^(#|[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue;
      element.setAttribute(attribute, new URL(value, sourceURL).href);
    }
  }
  await renderMermaidDiagrams();

  document.title = `${lesson.title} · ${currentTrack.title}`;
  document.querySelector("#lesson-track").textContent = currentTrack.title;
  document.querySelector("#lesson-position").textContent = `Lesson ${trackLessonIndex + 1} of ${currentTrack.modules.length}`;
  const completed = progress.completed.includes(lesson.id);
  const completeToggle = document.querySelector("#complete-toggle");
  completeToggle.setAttribute("aria-pressed", String(completed));
  completeToggle.textContent = completed ? "Mark as not complete" : "Mark lesson complete";
  progress.lastLesson = lesson.id;
  saveProgress();
  renderNavigation();
  renderChapterControls();
  window.scrollTo({ top: 0, behavior: "instant" });
};

const showError = (error) => {
  lessonContent.innerHTML = `<div class="reader-error" role="alert"><h1>Unable to open this lesson</h1><p>${escapeHTML(error.message)}</p><a href="index.html">Return to all learning tracks</a></div>`;
  navigation.innerHTML = `<p class="reader-error" role="alert">${escapeHTML(error.message)}</p>`;
  document.querySelector("#previous-lesson").classList.add("is-disabled");
  document.querySelector("#next-lesson").classList.add("is-disabled");
};

const loadLesson = async (id) => {
  currentIndex = lessons.findIndex((lesson) => lesson.id === id);
  if (currentIndex < 0) throw new Error("The requested lesson could not be found.");
  await renderLesson();
};

const initialize = async () => {
  try {
    const response = await fetch("content/catalog.json");
    if (!response.ok) throw new Error(`Lesson catalog request failed (${response.status}).`);
    catalog = await response.json();
    if (!Array.isArray(catalog.tracks)) throw new Error("The lesson catalog has an invalid format.");
    lessons = catalog.tracks.flatMap((track) => Array.isArray(track.modules) ? track.modules : []);
    if (!lessons.length) throw new Error("The lesson catalog is empty.");
    loadProgress();

    const queryLesson = new URLSearchParams(window.location.search).get("lesson");
    const queryTrack = new URLSearchParams(window.location.search).get("track");
    const selectedTrack = catalog.tracks.find((track) => track.id === queryTrack);
    const firstTrackLesson = Array.isArray(selectedTrack?.modules) ? selectedTrack.modules[0]?.id : undefined;
    const selectedLesson = lessons.some((lesson) => lesson.id === queryLesson)
      ? queryLesson
      : firstTrackLesson
        || (lessons.some((lesson) => lesson.id === progress.lastLesson) ? progress.lastLesson : lessons[0].id);
    await loadLesson(selectedLesson);
  } catch (error) {
    showError(error);
  }
};

document.querySelector("#complete-toggle").addEventListener("click", () => {
  const id = lessons[currentIndex]?.id;
  if (!id) return;
  const completed = new Set(progress.completed);
  if (completed.has(id)) completed.delete(id);
  else completed.add(id);
  progress.completed = [...completed];
  saveProgress();
  renderLesson();
});

sidebarToggle.addEventListener("click", () => {
  const hidden = !readerLayout.classList.contains("sidebar-hidden");
  setSidebarHidden(hidden);
  try {
    localStorage.setItem(sidebarPreferenceKey, String(hidden));
  } catch (error) {
    saveStatus.textContent = `Reader layout preference could not be saved: ${error.message}`;
  }
});

document.addEventListener("learndesign:preferenceschange", () => renderMermaidDiagrams());

document.addEventListener("keydown", (event) => {
  if (!currentTrack || event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement) return;
  if (event.key === "ArrowLeft" && trackLessonIndex > 0) loadLesson(currentTrack.modules[trackLessonIndex - 1].id);
  if (event.key === "ArrowRight" && trackLessonIndex < currentTrack.modules.length - 1) loadLesson(currentTrack.modules[trackLessonIndex + 1].id);
});

initialize();
