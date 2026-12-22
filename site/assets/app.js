const trackGrid = document.querySelector("#track-grid");

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const renderTrack = (track, index) => {
  return `<a class="topic-card track-variant-${index % 5}" href="reader.html?track=${encodeURIComponent(track.id)}" aria-label="Explore ${escapeHTML(track.title)}, ${track.modules.length} lessons">
    <span class="topic-card-icon" aria-hidden="true">${["↔", "⌘", "▤", "◈", "⌗"][index % 5]}</span>
    <span class="topic-card-content">
      <span class="topic-card-title">${escapeHTML(track.title)}</span>
      <span class="topic-card-description">${escapeHTML(track.description)}</span>
      <span class="topic-card-count">${track.modules.length} lessons <span aria-hidden="true">↗</span></span>
    </span>
    <span class="topic-card-arrow" aria-hidden="true">→</span>
  </a>`;
};

const initialize = async () => {
  try {
    const response = await fetch("content/catalog.json");
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const catalog = await response.json();
    if (!Array.isArray(catalog.tracks) || catalog.tracks.length === 0) {
      throw new Error("The topic catalog is empty.");
    }
    trackGrid.innerHTML = catalog.tracks.map(renderTrack).join("");
  } catch (error) {
    trackGrid.innerHTML = `<p class="catalog-error" role="alert">Topics could not be loaded. ${escapeHTML(error.message)}</p>`;
  }
};

initialize();
