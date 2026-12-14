// In-app update for the Android app: ask GitHub for the newest release, download it with a progress bar,
// then hand it to Android's installer. Android always asks the person to confirm the install.
const RELEASE_API = "https://api.github.com/repos/growthxpertco-gif/gx-nyay-ai-app/releases/latest";
const newer = (a, b) => { const x = a.split("."), y = b.split("."); for (let i = 0; i < 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i]; return false; };

async function findUpdate() {
  const r = await fetch(RELEASE_API, { cache: "no-store" });
  if (!r.ok) throw new Error("update check " + r.status);
  const release = await r.json();
  const version = String(release.tag_name || "").replace(/^v/, "");
  const apk = (release.assets || []).find((a) => a.name === "GX-Nyay-AI.apk");
  // Only ever install a file from this app's own releases.
  if (!apk || !/^\d+\.\d+\.\d+$/.test(version) || !apk.browser_download_url.startsWith("https://github.com/growthxpertco-gif/gx-nyay-ai-app/releases/download/")) return null;
  return newer(version, window.VERSION) ? { version, url: apk.browser_download_url, size: apk.size } : null;
}

function showUpdate(update) {
  if (document.getElementById("update")) return;
  const bar = h("progress", { max: 100, value: 0, "aria-label": t("downloading"), hidden: true });
  const status = h("p", { role: "status" }, t("updateReady", update.version));
  const go = btn(t("updateNow"), () => run(), "primary");
  const later = btn(t("later"), () => box.remove());
  const box = h("div", { id: "update", role: "dialog", "aria-modal": "true", "aria-label": t("updateTitle") },
    h("section", { class: "card" }, h("h2", {}, t("updateTitle")), status, bar, h("div", { class: "pair" }, go, later)));
  let file;
  const install = () => window.Capacitor.Plugins.FileOpener.open({ filePath: file, contentType: "application/vnd.android.package-archive" });
  async function run() {
    const { Filesystem } = window.Capacitor.Plugins;
    go.disabled = later.disabled = true;
    let watch;
    try {
      if (!file) {
        const show = (n) => { bar.value = n; status.textContent = `${t("downloading")} ${n}%`; };
        bar.hidden = false; show(0);
        watch = await Filesystem.addListener("progress", (p) => show(Math.min(99, Math.floor((p.bytes / (p.contentLength || update.size)) * 100))));
        const done = await Filesystem.downloadFile({ url: update.url, path: "GX-Nyay-AI.apk", directory: "CACHE", progress: true });
        const { uri, size } = await Filesystem.stat({ path: "GX-Nyay-AI.apk", directory: "CACHE" });
        if (update.size && size !== update.size) throw new Error("incomplete download");
        file = uri || done.path;
        show(100);
      }
      status.textContent = t("tapInstall");
      go.textContent = t("install");
      await install();
    } catch (e) {
      console.error(e);
      status.textContent = t("updateFailed");
      go.textContent = t("tryAgain");
    } finally {
      watch?.remove();
      go.disabled = later.disabled = false;
    }
  }
  document.body.append(box);
}

// Quiet check: no internet simply means no pop-up.
async function checkForUpdate() {
  if (!native || !navigator.onLine) return;
  try { const u = await findUpdate(); if (u) showUpdate(u); } catch (e) { console.warn(e.message); }
}
