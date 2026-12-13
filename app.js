const addChannelForm = document.getElementById("addChannelForm");
const chName = document.getElementById("chName");
const chGroup = document.getElementById("chGroup");
const chLogo = document.getElementById("chLogo");
const chUrl = document.getElementById("chUrl");
const m3uCode = document.getElementById("m3uCode");
const itemCount = document.getElementById("itemCount");
const playlistView = document.getElementById("playlistView");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const downloadM3uBtn = document.getElementById("downloadM3uBtn");
const copyM3uBtn = document.getElementById("copyM3uBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const importM3uFile = document.getElementById("importM3uFile");
const syncFromCodeBtn = document.getElementById("syncFromCodeBtn");

const video = document.getElementById("video");
const playerStatus = document.getElementById("playerStatus");
const logBox = document.getElementById("logBox");
const afterLinkInput = document.getElementById("afterLinkInput");
const endModal = document.getElementById("endModal");
const endLinkBtn = document.getElementById("endLinkBtn");
const replayVideoBtn = document.getElementById("replayVideoBtn");

let channels = [];
let activeIndex = -1;
let hls = null;

const SAMPLE_CHANNELS = [
  {
    name: "Sample MP4 Test",
    group: "Test",
    logo: "",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  },
  {
    name: "Xezer TV (M3U8)",
    group: "TV",
    logo: "",
    url: "http://149.255.154.194/xazartv/index.m3u8"
  }
];

function buildM3uText(list) {
  const lines = ["#EXTM3U"];
  for (const ch of list) {
    const attrs = [];
    if (ch.logo) attrs.push(`tvg-logo="${ch.logo.replace(/"/g, "")}"`);
    if (ch.group) attrs.push(`group-title="${ch.group.replace(/"/g, "")}"`);
    const attrPart = attrs.length ? " " + attrs.join(" ") : "";
    lines.push(`#EXTINF:-1${attrPart},${ch.name}`);
    lines.push(ch.url);
  }
  return lines.join("\n");
}

function parseM3uText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const parsed = [];
  let current = { name: "", group: "", logo: "" };

  for (const line of lines) {
    if (line.startsWith("#EXTINF:")) {
      const commaIdx = line.indexOf(",");
      const metaPart = commaIdx !== -1 ? line.slice(0, commaIdx) : line;
      const titlePart = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : "";

      const groupMatch = metaPart.match(/group-title="([^"]*)"/i);
      const logoMatch = metaPart.match(/tvg-logo="([^"]*)"/i);

      current = {
        name: titlePart || `Kanal ${parsed.length + 1}`,
        group: groupMatch ? groupMatch[1] : "",
        logo: logoMatch ? logoMatch[1] : ""
      };
    } else if (/^https?:\/\//i.test(line)) {
      parsed.push({
        name: current.name || `Kanal ${parsed.length + 1}`,
        group: current.group || "",
        logo: current.logo || "",
        url: line
      });
      current = { name: "", group: "", logo: "" };
    }
  }
  return parsed;
}

function renderAll(updateTextarea = true) {
  itemCount.textContent = `${channels.length} kanal`;
  if (updateTextarea) {
    m3uCode.value = buildM3uText(channels);
  }

  playlistView.innerHTML = "";
  if (!channels.length) {
    playlistView.innerHTML = `<div class="ch-url">Hələ kanal yoxdur. Yuxarıdan əlavə et və ya nümunə siyahı qoy.</div>`;
    return;
  }

  channels.forEach((ch, idx) => {
    const row = document.createElement("div");
    row.className = "ch-row" + (idx === activeIndex ? " active" : "");

    const info = document.createElement("div");
    info.className = "ch-info";
    info.innerHTML = `<div class="ch-title">${idx + 1}. ${ch.name}${ch.group ? " [" + ch.group + "]" : ""}</div><div class="ch-url">${ch.url}</div>`;
    info.addEventListener("click", () => playChannel(idx));

    const del = document.createElement("button");
    del.type = "button";
    del.className = "del-btn";
    del.textContent = "Sil";
    del.addEventListener("click", () => {
      channels.splice(idx, 1);
      if (activeIndex === idx) activeIndex = -1;
      else if (activeIndex > idx) activeIndex -= 1;
      renderAll(true);
    });

    row.appendChild(info);
    row.appendChild(del);
    playlistView.appendChild(row);
  });
}

function destroyHls() {
  if (hls) {
    hls.destroy();
    hls = null;
  }
}

function syncEndLink() {
  const val = (afterLinkInput.value || "").trim() || "https://example.com";
  endLinkBtn.href = /^https?:\/\//i.test(val) ? val : "https://" + val;
}

function playChannel(index) {
  if (index < 0 || index >= channels.length) return;
  activeIndex = index;
  renderAll(false);
  endModal.classList.add("hidden");
  syncEndLink();
  destroyHls();

  const ch = channels[index];
  playerStatus.textContent = "Yüklənir";
  logBox.textContent = `Başladılır: ${ch.name} (${ch.url})`;

  if (ch.url.toLowerCase().includes(".m3u8") && window.Hls && window.Hls.isSupported()) {
    hls = new window.Hls();
    hls.loadSource(ch.url);
    hls.attachMedia(video);
    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
      playerStatus.textContent = "Canlı / HLS";
      logBox.textContent = `Yayım oxunur: ${ch.name}`;
      video.play().catch(() => {});
    });
    hls.on(window.Hls.Events.ERROR, (_ev, data) => {
      if (data && data.fatal) {
        playerStatus.textContent = "Xəta";
        logBox.textContent = `Bu axın açılmadı (${ch.name}). Link işləmir, bloklanıb və ya CORS icazəsi yoxdur.`;
      }
    });
  } else {
    video.src = ch.url;
    video.play()
      .then(() => {
        playerStatus.textContent = "Oxunur";
        logBox.textContent = `Oxunur: ${ch.name}`;
      })
      .catch(() => {
        playerStatus.textContent = "Hazır";
        logBox.textContent = `Oxutmaq üçün video üzərinə bas və ya linkin uyğunluğunu yoxla: ${ch.name}`;
      });
  }
}

addChannelForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = chName.value.trim();
  const group = chGroup.value.trim();
  const logo = chLogo.value.trim();
  const url = chUrl.value.trim();
  if (!name || !url) return;

  channels.push({ name, group, logo, url });
  chName.value = "";
  chUrl.value = "";
  renderAll(true);
  logBox.textContent = `"${name}" siyahıya əlavə olundu.`;
});

loadSampleBtn.addEventListener("click", () => {
  channels = SAMPLE_CHANNELS.map((x) => ({ ...x }));
  renderAll(true);
  playChannel(0);
});

syncFromCodeBtn.addEventListener("click", () => {
  channels = parseM3uText(m3uCode.value);
  activeIndex = -1;
  renderAll(false);
  logBox.textContent = `Koddan ${channels.length} kanal oxundu.`;
});

importM3uFile.addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const text = await file.text();
  m3uCode.value = text;
  channels = parseM3uText(text);
  activeIndex = 0;
  renderAll(false);
  if (channels.length) playChannel(0);
});

downloadM3uBtn.addEventListener("click", () => {
  const content = m3uCode.value.trim() || buildM3uText(channels);
  const blob = new Blob([content], { type: "audio/x-mpegurl;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "playlist.m3u";
  a.click();
  URL.revokeObjectURL(a.href);
  logBox.textContent = "playlist.m3u faylı yükləndi.";
});

copyM3uBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(m3uCode.value);
    logBox.textContent = "M3U mətni kopyalandı.";
  } catch {
    m3uCode.select();
    document.execCommand("copy");
    logBox.textContent = "M3U mətni seçildi/kopyalandı.";
  }
});

clearAllBtn.addEventListener("click", () => {
  destroyHls();
  video.removeAttribute("src");
  video.load();
  channels = [];
  activeIndex = -1;
  renderAll(true);
  endModal.classList.add("hidden");
  playerStatus.textContent = "Təmiz";
  logBox.textContent = "Siyahı təmizləndi.";
});

afterLinkInput.addEventListener("input", syncEndLink);

replayVideoBtn.addEventListener("click", () => {
  endModal.classList.add("hidden");
  video.currentTime = 0;
  video.play().catch(() => {});
});

video.addEventListener("ended", () => {
  syncEndLink();
  endModal.classList.remove("hidden");
  playerStatus.textContent = "Bitdi";
  logBox.textContent = `Video/yayım bitdi. Link hazırdır: ${endLinkBtn.href}`;
});

renderAll(true);
syncEndLink();
