const LAB_GUIDES = [
  {
    title: "Nmap_Practical.pdf",
    aim: "Scan a target host for open ports, running services, and operating system details.",
    steps: [
      { cmd: "nmap -sV -sC <target-ip>", desc: "Runs service version detection (-sV) and default safe scripts (-sC)." },
      { cmd: "nmap -p 1-1000 -T4 <target-ip>", desc: "Scans ports 1–1000 faster using aggressive timing template T4." },
      { cmd: "sudo nmap -O <target-ip>", desc: "Performs OS fingerprinting using TCP/IP stack responses." }
    ],
    note: "Exam note: -sS is TCP SYN (stealth) scan; -sT is full TCP connect scan; -Pn skips host discovery."
  },
  {
    title: "Digital Signature using GPG- Creating and verifying digital signatures.pdf",
    aim: "Generate a GPG key pair, digitally sign a file, and verify its authenticity and integrity.",
    steps: [
      { cmd: "gpg --full-generate-key", desc: "Creates a new RSA/ECC public-private key pair for signing." },
      { cmd: "gpg --detach-sign --armor document.txt", desc: "Creates an ASCII-armored detached signature (document.txt.asc) using your private key." },
      { cmd: "gpg --verify document.txt.asc document.txt", desc: "Verifies with the sender's public key that the file is authentic and unmodified." }
    ],
    note: "Exam note: Signing uses the sender's private key; verification uses the sender's public key."
  },
  {
    title: "Intrusion Detection using Snort- Detecting and alerting on suspicious traffic.pdf",
    aim: "Configure Snort rules to detect and alert on suspicious ICMP/TCP network traffic.",
    steps: [
      { cmd: 'alert icmp any any -> $HOME_NET any (msg:"ICMP Ping Detected"; sid:1000001; rev:1;)', desc: "Custom Snort rule in local.rules that triggers an alert on incoming ICMP echo packets." },
      { cmd: "snort -T -c C:\\Snort\\etc\\snort.conf", desc: "Tests snort.conf and rule syntax before running live capture." },
      { cmd: "snort -A console -i 1 -c C:\\Snort\\etc\\snort.conf", desc: "Runs Snort in IDS mode and prints triggered alerts directly to the console." }
    ],
    note: "Exam note: Local custom rules use sid >= 1000000 to avoid colliding with official Snort rules."
  },
  {
    title: "JohnTheRipper.pdf",
    aim: "Audit weak password hashes using John the Ripper dictionary and brute-force modes.",
    steps: [
      { cmd: "john --wordlist=rockyou.txt hashes.txt", desc: "Tests password hashes against a dictionary wordlist." },
      { cmd: "john --show hashes.txt", desc: "Displays cracked passwords recovered from john.pot." }
    ],
    note: "Exam note: Salted hashes (bcrypt/Argon2) resist precomputed rainbow tables and slow down brute-force attacks."
  }
];

const filesListEl = document.getElementById("filesList");
const notesListEl = document.getElementById("notesList");
const searchInputEl = document.getElementById("searchInput");
const localFileInputEl = document.getElementById("localFileInput");

const modalEl = document.getElementById("viewerModal");
const viewerTitleEl = document.getElementById("viewerTitle");
const viewerBodyEl = document.getElementById("viewerBody");
const viewerOpenTabEl = document.getElementById("viewerOpenTab");
const viewerDownloadEl = document.getElementById("viewerDownload");
const viewerCloseEl = document.getElementById("viewerClose");

let allFiles = [];

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function detectFileMeta(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return { badge: "PDF", cls: "badge-pdf", kind: "pdf" };
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return { badge: "DOC", cls: "badge-doc", kind: "doc" };
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(lower)) return { badge: "IMG", cls: "badge-img", kind: "img" };
  return { badge: "TXT", cls: "badge-txt", kind: "txt" };
}

function renderFiles(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? allFiles.filter((f) =>
        f.fileName.toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q)
      )
    : allFiles;

  if (filtered.length === 0) {
    filesListEl.innerHTML = `<div class="empty-state">No files match "${escapeHtml(query)}".</div>`;
    return;
  }

  filesListEl.innerHTML = filtered
    .map((file, idx) => {
      const meta = detectFileMeta(file.fileName);
      const parts = [file.sizeLabel];
      if (file.pages) parts.push(`${file.pages} pages`);
      if (file.description) parts.push(file.description);

      return `
        <div class="file-row" data-index="${idx}">
          <div class="file-main">
            <div class="badge ${meta.cls}">${meta.badge}</div>
            <div class="file-info">
              <p class="file-title">${escapeHtml(file.fileName)}</p>
              <p class="file-meta">${escapeHtml(parts.join(" · "))}</p>
            </div>
          </div>
          <div class="file-actions">
            <button class="btn btn-view" type="button" data-action="view" data-file="${escapeHtml(file.fileName)}">View</button>
            <a class="btn btn-download" href="${escapeHtml(file.url)}" download="${escapeHtml(file.fileName)}">Download</a>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderGuides() {
  notesListEl.innerHTML = LAB_GUIDES.map((g) => `
    <article class="experiment-card">
      <div class="experiment-title-row">
        <h3>${escapeHtml(g.title)}</h3>
      </div>
      <p class="experiment-aim">Aim: ${escapeHtml(g.aim)}</p>
      <div class="step-list">
        ${g.steps.map((s, i) => `
          <div>
            <div class="step-cmd">${i + 1}. ${escapeHtml(s.cmd)}</div>
            <p class="step-desc">${escapeHtml(s.desc)}</p>
          </div>
        `).join("")}
      </div>
      <p class="exam-note">${escapeHtml(g.note)}</p>
    </article>
  `).join("");
}

async function openViewer(file) {
  const meta = detectFileMeta(file.fileName);
  viewerTitleEl.textContent = file.fileName;
  viewerOpenTabEl.href = file.url;
  viewerDownloadEl.href = file.url;
  viewerDownloadEl.setAttribute("download", file.fileName);

  viewerBodyEl.innerHTML = "";

  if (meta.kind === "pdf") {
    const iframe = document.createElement("iframe");
    iframe.className = "viewer-frame";
    iframe.src = file.url;
    iframe.title = file.fileName;
    viewerBodyEl.appendChild(iframe);
  } else if (meta.kind === "img") {
    const img = document.createElement("img");
    img.className = "viewer-image";
    img.src = file.url;
    img.alt = file.fileName;
    viewerBodyEl.appendChild(img);
  } else if (meta.kind === "txt") {
    const pre = document.createElement("pre");
    pre.className = "viewer-text";
    pre.textContent = "Loading...";
    viewerBodyEl.appendChild(pre);
    try {
      const res = await fetch(file.url);
      pre.textContent = await res.text();
    } catch {
      pre.textContent = "Unable to preview this text file inline. Click Download to save it.";
    }
  } else {
    const box = document.createElement("div");
    box.className = "viewer-fallback";
    box.innerHTML = `
      <p style="margin-top:0;font-weight:600;color:#111827;">${escapeHtml(file.fileName)}</p>
      <p style="color:#4b5563;">Word documents (.doc/.docx) cannot be rendered natively inside all browsers. Click <strong>Download</strong> above to open it locally.</p>
    `;
    viewerBodyEl.appendChild(box);
  }

  modalEl.hidden = false;
}

function closeViewer() {
  modalEl.hidden = true;
  viewerBodyEl.innerHTML = "";
}

filesListEl.addEventListener("click", (e) => {
  const btn = e.target.closest('button[data-action="view"]');
  if (!btn) return;
  const targetName = btn.getAttribute("data-file");
  const file = allFiles.find((f) => f.fileName === targetName);
  if (file) openViewer(file);
});

searchInputEl.addEventListener("input", (e) => {
  renderFiles(e.target.value);
});

localFileInputEl.addEventListener("change", (e) => {
  const picked = Array.from(e.target.files || []);
  if (!picked.length) return;

  for (const f of picked) {
    const objectUrl = URL.createObjectURL(f);
    const meta = detectFileMeta(f.name);
    allFiles.unshift({
      fileName: f.name,
      badge: meta.badge,
      ext: f.name.split(".").pop()?.toLowerCase() || "",
      sizeBytes: f.size,
      sizeLabel: formatBytes(f.size),
      url: objectUrl,
      description: "Added locally in browser session"
    });
  }
  renderFiles(searchInputEl.value);
  localFileInputEl.value = "";
});

viewerCloseEl.addEventListener("click", closeViewer);
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closeViewer();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalEl.hidden) closeViewer();
});

async function init() {
  renderGuides();
  try {
    const res = await fetch("files-manifest.json");
    allFiles = await res.json();
    renderFiles();
  } catch {
    filesListEl.innerHTML = '<div class="empty-state">Could not load files-manifest.json.</div>';
  }
}

init();
