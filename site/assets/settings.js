const settingsKey = "learndesign-settings-v1";
const settingsRoot = document.documentElement;
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const defaultSettings = { theme: "system", fontSize: 16, font: "sans", indent: "none", coordinates: null };
let settings = { ...defaultSettings };
let solarCoordinates = null;
let solarTimer;
let appliedTheme;

const readSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) || "{}");
    const allowedThemes = ["system", "light", "dark", "daylight"];
    const allowedFonts = ["sans", "serif", "mono"];
    const allowedIndents = ["none", "subtle", "wide"];
    settings = {
      theme: allowedThemes.includes(saved.theme) ? saved.theme : defaultSettings.theme,
      fontSize: Number.isFinite(saved.fontSize) ? Math.min(22, Math.max(14, saved.fontSize)) : defaultSettings.fontSize,
      font: allowedFonts.includes(saved.font) ? saved.font : defaultSettings.font,
      indent: allowedIndents.includes(saved.indent) ? saved.indent : defaultSettings.indent,
      coordinates: Number.isFinite(saved.coordinates?.latitude) && Math.abs(saved.coordinates.latitude) <= 90
        && Number.isFinite(saved.coordinates?.longitude) && Math.abs(saved.coordinates.longitude) <= 180
        ? { latitude: saved.coordinates.latitude, longitude: saved.coordinates.longitude }
        : null,
    };
    solarCoordinates = settings.coordinates;
  } catch (error) {
    settingsMessage(`Settings could not be read: ${error.message}`);
  }
};

const persistSettings = () => {
  try {
    localStorage.setItem(settingsKey, JSON.stringify(settings));
  } catch (error) {
    settingsMessage(`Settings could not be saved: ${error.message}`);
  }
};

const getDaylightTheme = (date, coordinates) => {
  const localHour = date.getHours() + date.getMinutes() / 60;
  if (!coordinates) return localHour >= 6 && localHour < 18 ? "light" : "dark";

  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
  const declination = 0.409 * Math.sin((2 * Math.PI / 365) * day - 1.39);
  const latitudeRadians = coordinates.latitude * Math.PI / 180;
  const hourAngleCosine = -Math.tan(latitudeRadians) * Math.tan(declination);
  if (hourAngleCosine >= 1) return "dark";
  if (hourAngleCosine <= -1) return "light";

  const hourAngle = Math.acos(hourAngleCosine) * 12 / Math.PI;
  const timezoneOffset = -date.getTimezoneOffset() / 60;
  const solarNoon = 12 + timezoneOffset - coordinates.longitude / 15;
  return localHour >= solarNoon - hourAngle && localHour < solarNoon + hourAngle ? "light" : "dark";
};

const applySettings = () => {
  const theme = settings.theme === "light" || settings.theme === "dark"
    ? settings.theme
    : settings.theme === "daylight"
      ? getDaylightTheme(new Date(), solarCoordinates)
      : systemTheme.matches ? "dark" : "light";
  settingsRoot.dataset.theme = theme;
  settingsRoot.style.setProperty("--reader-font-size", `${settings.fontSize}px`);
  settingsRoot.style.setProperty("--reading-font", settings.font === "serif"
    ? '"Literata", Georgia, serif'
    : settings.font === "mono"
      ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
      : '"DM Sans", ui-sans-serif, system-ui, sans-serif');
  settingsRoot.style.setProperty("--paragraph-indent", settings.indent === "wide" ? "2rem" : settings.indent === "subtle" ? "1rem" : "0");
  if (appliedTheme !== theme) {
    appliedTheme = theme;
    document.dispatchEvent(new CustomEvent("learndesign:preferenceschange", { detail: { theme } }));
  }
  if (settings.theme === "daylight") {
    window.clearInterval(solarTimer);
    solarTimer = window.setInterval(applySettings, 60000);
  } else {
    window.clearInterval(solarTimer);
  }
};

const settingsDialog = document.createElement("dialog");
settingsDialog.className = "settings-dialog";
settingsDialog.setAttribute("aria-labelledby", "settings-title");
settingsDialog.innerHTML = `<form method="dialog" class="settings-panel">
  <div class="settings-heading"><div><p class="eyebrow">PERSONALIZE YOUR READING</p><h2 id="settings-title">Settings</h2></div><button class="settings-close" value="close" aria-label="Close settings">×</button></div>
  <label class="setting-row"><span><strong>Appearance</strong><small>Choose how the site looks</small></span><select name="theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option><option value="daylight">Daylight · sunrise to sunset</option></select></label>
  <label class="setting-row setting-font-size"><span><strong>Font size</strong><small><output id="font-size-value">16 px</output></small></span><input name="fontSize" type="range" min="14" max="22" step="1"></label>
  <label class="setting-row"><span><strong>Font type</strong><small>Reading text style</small></span><select name="font"><option value="sans">Sans serif</option><option value="serif">Serif</option><option value="mono">Monospaced</option></select></label>
  <label class="setting-row"><span><strong>Indent</strong><small>Paragraph first-line spacing</small></span><select name="indent"><option value="none">None</option><option value="subtle">Subtle</option><option value="wide">Wide</option></select></label>
  <p class="settings-message" id="settings-message" role="status" aria-live="polite"></p>
  <p class="settings-note">Daylight mode calculates local sunrise and sunset from your device location, stored only on this device. If location is unavailable, it uses 6 am–6 pm.</p>
</form>`;
document.body.append(settingsDialog);

function settingsMessage(message = "") {
  const node = settingsDialog.querySelector("#settings-message");
  if (node) node.textContent = message;
}

const form = settingsDialog.querySelector("form");
const controls = {
  theme: form.elements.namedItem("theme"),
  fontSize: form.elements.namedItem("fontSize"),
  font: form.elements.namedItem("font"),
  indent: form.elements.namedItem("indent"),
};
const syncControls = () => {
  controls.theme.value = settings.theme;
  controls.fontSize.value = String(settings.fontSize);
  controls.font.value = settings.font;
  controls.indent.value = settings.indent;
  form.querySelector("#font-size-value").value = `${settings.fontSize} px`;
};

readSettings();
syncControls();
applySettings();

for (const button of document.querySelectorAll('.settings-button[aria-haspopup="dialog"]')) {
  button.addEventListener("click", () => settingsDialog.showModal());
}

form.addEventListener("input", (event) => {
  const control = event.target;
  if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement)) return;
  if (control.name === "fontSize") settings.fontSize = Number(control.value);
  else if (control.name === "theme" || control.name === "font" || control.name === "indent") settings[control.name] = control.value;
  else return;

  if (control.name === "fontSize") form.querySelector("#font-size-value").value = `${settings.fontSize} px`;
  persistSettings();
  applySettings();

  if (control.name === "theme" && settings.theme === "daylight") {
    if (!navigator.geolocation) {
      settingsMessage("Location is unavailable; using 6 am–6 pm as daylight hours.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        solarCoordinates = { latitude: coords.latitude, longitude: coords.longitude };
        settings.coordinates = solarCoordinates;
        persistSettings();
        applySettings();
        settingsMessage("Daylight mode is active.");
      },
      () => {
        solarCoordinates = null;
        settings.coordinates = null;
        persistSettings();
        applySettings();
        settingsMessage("Location permission was not granted; using 6 am–6 pm as daylight hours.");
      },
      { maximumAge: 3600000, timeout: 10000 },
    );
  } else {
    settingsMessage();
  }
});

systemTheme.addEventListener("change", () => {
  if (settings.theme === "system" || (settings.theme === "daylight" && !solarCoordinates)) applySettings();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && settings.theme === "daylight") applySettings();
});
