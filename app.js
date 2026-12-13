const videoEl = document.getElementById("videoPlayer");
const fileInput = document.getElementById("fileInput");
const targetUrlInput = document.getElementById("targetUrlInput");
const m3uTextarea = document.getElementById("m3uTextarea");
const loadBtn = document.getElementById("loadBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const replayBtn = document.getElementById("replayBtn");
const statusBar = document.getElementById("statusBar");
const streamBadge = document.getElementById("streamBadge");
const channelList = document.getElementById("channelList");
const channelCount = document.getElementById("channelCount");
const endOverlay = document.getElementById("endOverlay");
const endTargetLink = document.getElementById("endTargetLink");

// İstəsəniz true edin ki, video bitəndə avtomatik hədəf linkə yönləndirsin
const AUTO_REDIRECT_ON_END = false;

let hlsInstance = null;
let currentItems = [];
let activeIndex = -1;

const SAMPLE_PLAYLIST = `#EXTM3U
#EXTINF:-1,AZTV HD
http://149.255.154.194/azertv/index.m3u8
#EXTINF:-1,Ictimai TV
http://149.255.154.194/ictimaitele/index.m3u8
#EXTINF:-1,Xezer TV
http://149.255.154.194/xazartv/index.m3u8
#EXTINF:-1,Azad Azerbaijan TV HD
http://149.255.154.194/atv/index.m3u8
#EXTINF:-1,ARB
http://149.255.154.194/arb/index.m3u8
#EXTINF:-1,Space TV HD
http://149.255.154.194/space/index.m3u8
#EXTINF:-1,ARB24
http://149.255.154.194/arb24/index.m3u8
#EXTINF:-1,REAL TV
http://149.255.154.194/real/index.m3u8
#EXTINF:-1,APA TV HD
http://149.255.154.194/apatv/index.m3u8`;

function setStatus(message, type = "warn") {
  statusBar.textContent = message;
  statusBar.className = "status-bar";
  if (type === "ok") statusBar.classList.add("ok");
  if (type === "err") statusBar.classList.add("err");
}

function setBadge(text, state = "idle") {
  streamBadge.textContent = text;
  streamBadge.className = "badge";
  if (state === "live") streamBadge.classList.add("live");
  if (state === "error") streamBadge.classList.add("error");
}

function getSafeTargetUrl() {
  const raw = (targetUrlInput.value || "").trim();
  if (!raw) return "https://example.com";
  if (/^https?:\/\//i.test(raw)) return raw;
  return "https://" + raw;
}

function syncTargetLink() {
  endTargetLink.href = getSafeTargetUrl();
}

function parsePlaylistText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const items = [];
  let pendingTitle = null;

  for (const line of lines) {
    if (line.startsWith("#EXTINF:")) {
      const commaIdx = line.indexOf(",");
      const title = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : "";
      pendingTitle = title || null;
    } else if (/^https?:\/\//i.test(line)) {
      items.push({
        title: pendingTitle || `Yayım ${items.length + 1}`,
        url: line,
        type: line.toLowerCase().includes(".m3u8") ? "HLS (.m3u8)" : "Video / Axın",
      });
      pendingTitle = null;
    }
  }

  return items;
}

function renderPlaylist(items) {
  channelCount.textContent = `${items.length} element`;
  if (!items.length) {
    channelList.innerHTML = `<div class="empty-state">Siyahıda uyğun URL tapılmadı.</div>`;
    return;
  }

  channelList.innerHTML = "";
  items.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "channel-item" + (idx === activeIndex ? " active" : "");

    const left = document.createElement("span");
    left.textContent = item.title;

    const right = document.createElement("span");
    right.className = "channel-meta";
    right.textContent = item.type;

    btn.appendChild(left);
    btn.appendChild(right);

    btn.addEventListener("click", () => {
      playItemAt(idx);
    });

    channelList.appendChild(btn);
  });
}

function destroyHls() {
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }
}

function playItemAt(index) {
  if (index < 0 || index >= currentItems.length) return;
  activeIndex = index;
  renderPlaylist(currentItems);

  const item = currentItems[index];
  endOverlay.classList.add("hidden");
  syncTargetLink();
  destroyHls();

  const isHls = item.url.toLowerCase().includes(".m3u8");
  const isHttpsPage = window.location.protocol === "https:";
  const isHttpStream = item.url.toLowerCase().startsWith("http://");

  if (isHttpsPage && isHttpStream) {
    setStatus(
      `Qeyd: Sayt HTTPS-dir, axın isə HTTP-dir (${item.url}). Brauzer mixed-content və ya CORS səbəbindən bloklaya bilər.`,
      "err"
    );
  } else {
    setStatus(`Yüklənir: ${item.title}`, "warn");
  }
  setBadge("Yüklənir", "idle");

  if (isHls && window.Hls && window.Hls.isSupported()) {
    hlsInstance = new window.Hls({
      enableWorker: true,
      lowLatencyMode: true,
    });
    hlsInstance.loadSource(item.url);
    hlsInstance.attachMedia(videoEl);

    hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
      setBadge("Canlı", "live");
      setStatus(`Oynadılır: ${item.title}`, "ok");
      videoEl.play().catch(() => {
        setStatus(`Başlatmaq üçün pleyer üzərinə basın: ${item.title}`, "warn");
      });
    });

    hlsInstance.on(window.Hls.Events.ERROR, (_event, data) => {
      if (data && data.fatal) {
        setBadge("Xəta", "error");
        setStatus(`Axın açıla bilmədi (${item.title}). Link sönmüş, bloklanmış və ya CORS məhdudiyyətli ola bilər.`, "err");
      }
    });
  } else {
    videoEl.src = item.url;
    videoEl.play()
      .then(() => {
        setBadge("Oynadılır", "live");
        setStatus(`Oynadılır: ${item.title}`, "ok");
      })
      .catch(() => {
        setBadge("Hazır", "idle");
        setStatus(`Oynatmaq üçün videonun üzərinə basın: ${item.title}`, "warn");
      });
  }
}

function handleLoadFromInput() {
  const raw = (m3uTextarea.value || "").trim();
  if (!raw) {
    setStatus("Zəhmət olmasa M3U mətni / link daxil edin və ya fayl seçin.", "err");
    return;
  }

  const parsed = parsePlaylistText(raw);
  if (!parsed.length) {
    setStatus("Daxil edilən mətnin içində http:// və ya https:// video/axın keçidi tapılmadı.", "err");
    return;
  }

  currentItems = parsed;
  playItemAt(0);
}

fileInput.addEventListener("change", async (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  syncTargetLink();
  endOverlay.classList.add("hidden");
  destroyHls();

  if (file.type.startsWith("video/") || /\.(mp4|webm|ogg)$/i.test(file.name)) {
    const objectUrl = URL.createObjectURL(file);
    currentItems = [{ title: file.name, url: objectUrl, type: "Lokal video" }];
    activeIndex = 0;
    renderPlaylist(currentItems);
    videoEl.src = objectUrl;
    setBadge("Lokal video", "live");
    setStatus(`Lokal fayl yükləndi: ${file.name}`, "ok");
    videoEl.play().catch(() => {});
    return;
  }

  const content = await file.text();
  m3uTextarea.value = content;
  handleLoadFromInput();
});

loadBtn.addEventListener("click", handleLoadFromInput);

sampleBtn.addEventListener("click", () => {
  m3uTextarea.value = SAMPLE_PLAYLIST;
  handleLoadFromInput();
});

clearBtn.addEventListener("click", () => {
  destroyHls();
  videoEl.removeAttribute("src");
  videoEl.load();
  fileInput.value = "";
  m3uTextarea.value = "";
  currentItems = [];
  activeIndex = -1;
  renderPlaylist([]);
  endOverlay.classList.add("hidden");
  setBadge("Gözləmədə", "idle");
  setStatus("Təmizləndi. Yeni fayl və ya siyahı daxil edə bilərsiniz.", "warn");
});

targetUrlInput.addEventListener("input", syncTargetLink);

replayBtn.addEventListener("click", () => {
  endOverlay.classList.add("hidden");
  videoEl.currentTime = 0;
  videoEl.play().catch(() => {});
});

videoEl.addEventListener("ended", () => {
  syncTargetLink();
  const target = getSafeTargetUrl();
  setBadge("Bitdi", "live");
  setStatus(`Video tamamlandı. Hədəf keçid: ${target}`, "ok");

  if (AUTO_REDIRECT_ON_END) {
    window.location.href = target;
    return;
  }

  endOverlay.classList.remove("hidden");
});

const yearEl = document.getElementById("currentYear");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
syncTargetLink();
