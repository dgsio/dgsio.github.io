"use strict";

const data = window.DGS;
const byId = (id) => document.getElementById(id);
const make = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
};
const dateFormat = new Intl.DateTimeFormat("ru", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
});
const showDate = (date) => dateFormat.format(new Date(date + "T12:00:00Z"));
const formatBytes = (bytes) => new Intl.NumberFormat("ru", {
  maximumFractionDigits: 1
}).format(bytes >= 1000000 ? bytes / 1000000 : bytes / 1000) + (bytes >= 1000000 ? " МБ" : " КБ");
const safeWebUrl = (value) => {
  if (!value) return null;
  try {
    const url = new URL(value, document.baseURI);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
};

byId("current-build").textContent = data.build;
const mobileToggle = document.querySelector(".nav-toggle");
const nav = byId("nav");
function toggleNav(open) {
  nav.classList.toggle("is-open", open);
  mobileToggle.setAttribute("aria-expanded", String(open));
}
mobileToggle.addEventListener("click", () => toggleNav(!nav.classList.contains("is-open")));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleNav(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    toggleNav(false);
    mobileToggle.focus();
  }
});

const telegram = safeWebUrl(data.telegramUrl);
if (telegram) {
  const link = byId("telegram-link");
  link.href = telegram;
  link.hidden = false;
}

for (const {title, modes} of data.modeGroups) {
  const group = make("section", "", "mode-group");
  group.append(make("h3", title));
  for (const [name, description, status] of modes) {
    const row = make("article", "", "mode");
    row.append(make("h4", name));
    if (status) row.append(make("span", status, "mode-status"));
    row.append(make("p", description));
    group.append(row);
  }
  byId("mode-list").append(group);
}
for (const [title, description] of data.requirements) {
  const row = make("div");
  row.append(make("dt", title), make("dd", description));
  byId("requirements-list").append(row);
}
for (const [version, date, details] of data.history) {
  const row = make("li");
  const time = make("time", showDate(date));
  time.dateTime = date;
  row.append(make("strong", version), time, make("p", details));
  byId("history-list").append(row);
}
const activeDownloads = data.downloads.filter((entry) => safeWebUrl(entry.url)).length;
if (activeDownloads) {
  byId("download-note").textContent = activeDownloads === data.downloads.length
    ? "Файлы открываются на внешнем хостинге." : "Доступные файлы открываются на внешнем хостинге.";
}
const checksumsUrl = safeWebUrl(data.checksumsUrl);
if (checksumsUrl) {
  const checksums = byId("download-checksums");
  checksums.href = checksumsUrl;
  checksums.hidden = false;
}
for (const entry of data.downloads) {
  const card = make("article", "", "download-card");
  card.append(make("h3", entry.title));
  if (entry.version && entry.date && entry.bytes) {
    const info = make("p", entry.version + " · " + formatBytes(entry.bytes) + " · ");
    const time = make("time", showDate(entry.date));
    time.dateTime = entry.date;
    info.append(time);
    card.append(info);
  }
  if (entry.note) card.append(make("p", entry.note));
  const url = safeWebUrl(entry.url);
  const control = make(url ? "a" : "button", entry.action, "button");
  if (url) {
    control.href = url;
  } else {
    control.type = "button";
    control.disabled = true;
  }
  card.append(control);
  byId("downloads").append(card);
}

for (const entry of data.archive) {
  const row = make("li");
  const time = make("time", showDate(entry.date));
  time.dateTime = entry.date;
  row.append(make("strong", entry.title), time,
    make("p", formatBytes(entry.bytes) + " · " + entry.note));
  byId("patch-list").append(row);
}

const gallery = data.gallery;
const viewer = byId("viewer");
const stage = byId("viewer-stage");
const image = byId("viewer-image");
const smaller = byId("viewer-smaller");
const larger = byId("viewer-larger");
const reset = byId("viewer-reset");
let zoom = 1;
let current = 0;
let trigger;

function setZoom(next) {
  const horizontal = stage.scrollWidth
    ? (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth : 0.5;
  const vertical = stage.scrollHeight
    ? (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight : 0.5;
  zoom = Math.min(3, Math.max(1, next));
  stage.style.setProperty("--zoom", zoom);
  stage.toggleAttribute("data-zoomed", zoom > 1);
  stage.scrollLeft = horizontal * stage.scrollWidth - stage.clientWidth / 2;
  stage.scrollTop = vertical * stage.scrollHeight - stage.clientHeight / 2;
  reset.textContent = Math.round(zoom * 100) + "%";
  reset.setAttribute("aria-label", "Сбросить масштаб. Текущий масштаб " + reset.textContent);
  smaller.disabled = zoom === 1;
  larger.disabled = zoom === 3;
}

function showFrame(index) {
  current = (index + gallery.length) % gallery.length;
  const frame = gallery[current];
  setZoom(1);
  image.src = frame.src;
  image.alt = frame.alt || frame.title;
  byId("viewer-caption").textContent = frame.title;
  byId("viewer-count").textContent = (current + 1) + " / " + gallery.length;
}
for (const [index, frame] of gallery.entries()) {
  const button = make("button", "", "frame");
  button.type = "button";
  button.setAttribute("aria-label", "Открыть кадр «" + frame.title + "»");
  const thumbnail = make("img");
  thumbnail.src = frame.thumb;
  thumbnail.alt = "";
  thumbnail.loading = "lazy";
  thumbnail.decoding = "async";
  thumbnail.width = 480;
  thumbnail.height = 270;
  button.append(thumbnail, make("span", frame.title));
  button.addEventListener("click", () => {
    trigger = button;
    showFrame(index);
    viewer.showModal();
    byId("viewer-close").focus();
  });
  byId("gallery-grid").append(button);
}
byId("gallery-empty").hidden = gallery.length > 0;
byId("viewer-close").addEventListener("click", () => viewer.close());
byId("viewer-prev").addEventListener("click", () => showFrame(current - 1));
byId("viewer-next").addEventListener("click", () => showFrame(current + 1));
smaller.addEventListener("click", () => setZoom(zoom - 0.5));
larger.addEventListener("click", () => setZoom(zoom + 0.5));
reset.addEventListener("click", () => setZoom(1));
viewer.addEventListener("keydown", (event) => {
  if (event.key === "+" || event.key === "=") setZoom(zoom + 0.5);
  if (event.key === "-") setZoom(zoom - 0.5);
  if (zoom > 1 && event.target === stage && event.key.startsWith("Arrow")) {
    event.preventDefault();
    stage.scrollLeft += (Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft")) * 60;
    stage.scrollTop += (Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp")) * 60;
    return;
  }
  if (event.key === "ArrowLeft") showFrame(current - 1);
  if (event.key === "ArrowRight") showFrame(current + 1);
});
viewer.addEventListener("close", () => trigger?.focus());
if (data.hero) {
  const hero = byId("hero-image");
  hero.classList.add("hero-photo");
  hero.style.backgroundImage = "url(" + JSON.stringify(data.hero.src) + ")";
  byId("hero-caption").textContent = data.hero.title;
}
for (const [id, source] of Object.entries(data.dlcArt)) {
  byId(id).style.setProperty("--dlc-image", "url(" + JSON.stringify(source) + ")");
}

const form = byId("bug-form");
const endpoint = safeWebUrl(data.reportEndpoint);
const submit = form.querySelector('button[type="submit"]');
const status = byId("form-status");

function saveReport(report) {
  const text = [
    "D.G.S. — сообщение об ошибке", "Дата: " + report.createdAt,
    "Платформа: " + report.platform, "Версия: " + report.version,
    "Режим или локация: " + report.context, "", "Что произошло",
    report.problem, "", "Как повторить", report.steps, ""
  ].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = make("a");
  link.href = url;
  link.download = "DGS-bug-report-" + report.createdAt.slice(0, 10) + ".txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

if (endpoint) {
  submit.textContent = "Отправить отчёт";
  byId("form-intro").textContent = "Укажи версию игры и опиши, как повторить ошибку.";
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const report = Object.fromEntries(
    Array.from(new FormData(form), ([key, value]) => [key, value.trim()])
  );
  if (!report.version || !report.problem) {
    status.textContent = "Заполни версию и описание ошибки.";
    form.elements[report.version ? "problem" : "version"].focus();
    return;
  }
  report.createdAt = new Date().toISOString();
  if (!endpoint) {
    saveReport(report);
    status.textContent = "Отчёт подготовлен. Проверь загрузки браузера.";
    return;
  }
  submit.disabled = true;
  status.textContent = "Отправляем отчёт…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify(report),
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Report rejected");
    form.reset();
    status.textContent = "Отчёт отправлен.";
  } catch {
    saveReport(report);
    status.textContent = "Отправка не удалась. Копия отчёта подготовлена к скачиванию.";
  } finally {
    submit.disabled = false;
  }
});
