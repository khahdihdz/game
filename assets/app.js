"use strict";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const fmtDate = (d) => { const [y,m,day] = String(d||"").split("-"); return day ? `${day}/${m}/${y}` : d; };

let games = [];
let activeFilter = "Tất cả";
let currentPage = 1;
const PAGE_SIZE = 6;

const isAdult = (g) => (g.categories || []).includes("18+");
function primaryDownload(g) { return (g.downloads || []).find((d) => d.primary) || (g.downloads || [])[0]; }
function actionLabel() { return "⬇ Tải game"; }

function renderStats() {
  const links = games.reduce((n, g) => n + (g.downloads || []).length, 0);
  const latest = games.map((g) => g.updatedAt).sort().pop();
  $("#stats").innerHTML = `
    <div><b>${games.length}</b><span>game đã đăng</span></div>
    <div><b>${links}</b><span>link tải</span></div>
    <div><b>${esc(fmtDate(latest))}</b><span>cập nhật mới nhất</span></div>`;
  const feat = [...games].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)) || games.indexOf(b)-games.indexOf(a))[0];
  if (feat) {
    $("#heroCard").href = `#game/${feat.slug}`;
    const latestBtn = $("#latestBtn"); if (latestBtn) latestBtn.href = `#game/${feat.slug}`;
    $("#heroCard").innerHTML = `
      <img src="${esc(feat.cover)}" alt="${esc(feat.title)}" loading="eager">
      <div class="hc-body">
        <span class="badge new-badge">★ Bài mới nhất</span>${isAdult(feat) ? ' <span class="badge adult-badge">18+</span>' : ""} <span class="badge">${esc(feat.platform)} · ${esc(feat.version)}</span>
        <h3>${esc(feat.title)}</h3>
        <p>${esc(feat.description)}</p>
      </div>`;
  }
}

function filters() {
  const set = ["Tất cả", "Android", "Việt hóa"];
  for (const g of games) for (const c of g.categories || []) if (!set.includes(c)) set.push(c);
  return set;
}
function renderChips() {
  $("#filterChips").innerHTML = filters().map((f) =>
    `<button type="button" class="chip ${f === activeFilter ? "active" : ""}" data-filter="${esc(f)}">${esc(f)}</button>`).join("");
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    activeFilter = b.dataset.filter; currentPage = 1; renderChips(); renderGrid();
  }));
}

function visibleGames() {
  const q = norm($("#searchInput").value.trim());
  let list = games.filter((g) => {
    const inFilter = activeFilter === "Tất cả" || g.platform === activeFilter || (g.categories || []).includes(activeFilter);
    const hay = norm([g.title, g.platform, g.version, ...(g.categories || []), g.description].join(" "));
    return inFilter && (!q || q.split(/\s+/).every((w) => hay.includes(w)));
  });
  const sort = $("#sortSelect").value;
  if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title, "vi"));
  else if (sort === "featured") list.sort((a, b) => (b.featured - a.featured) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  else list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)) || games.indexOf(b) - games.indexOf(a));
  return list;
}

function cardHtml(g) {
  const dl = primaryDownload(g);
  const newest = [...games].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)) || games.indexOf(b)-games.indexOf(a))[0];
  const tags = (g.categories || []).slice(0, 3);
  const moreTags = (g.categories || []).length - tags.length;
  return `<article class="card">
    <a class="cover" href="#game/${esc(g.slug)}">
      <img src="${esc(g.cover)}" alt="${esc(g.title)}" loading="lazy">
      <span class="badge">${esc(g.platform)}</span>${newest && g.slug === newest.slug ? '<span class="badge new-badge cover-new">★ Mới nhất</span>' : ""}${isAdult(g) ? '<span class="adult-mark" aria-label="Chỉ dành cho người từ 18 tuổi">18+</span>' : ""}
    </a>
    <div class="card-body">
      <h3><a href="#game/${esc(g.slug)}">${esc(g.title)}</a></h3>
      <div class="meta"><span>⬇ ${esc(g.size)}</span><span>·</span><span>${esc(g.version)}</span><span>·</span><span>🗓 ${esc(fmtDate(g.updatedAt))}</span></div>
      <p class="desc">${esc(g.description)}</p>
      <div class="tags">${tags.map((c) => `<span class="tag">${esc(c)}</span>`).join("")}${moreTags > 0 ? `<span class="tag">+${moreTags}</span>` : ""}</div>
      <div class="card-actions">
        ${dl ? `<a class="dl-btn" href="${esc(dl.url)}" target="_blank" rel="noopener">${actionLabel()}</a>` : `<span class="dl-btn" aria-disabled="true" style="opacity:.65">Link cập nhật sau</span>`}
        <a class="more-btn" href="#game/${esc(g.slug)}">Chi tiết</a>
      </div>
    </div>
  </article>`;
}

function renderGrid() {
  const list = visibleGames();
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = list.slice(start, start + PAGE_SIZE);
  $("#gameGrid").innerHTML = pageItems.map(cardHtml).join("");
  $("#emptyState").hidden = list.length > 0;
  $("#resultCount").textContent = list.length
    ? `Hiển thị ${start + 1}–${start + pageItems.length}/${list.length} game` +
      (activeFilter !== "Tất cả" ? ` · lọc: ${activeFilter}` : "")
    : `Hiển thị 0/${games.length} game`;
  renderPagination(totalPages);
}
function renderPagination(totalPages) {
  const nav = $("#pagination");
  if (!nav) return;
  if (totalPages <= 1) { nav.innerHTML = ""; nav.hidden = true; return; }
  nav.hidden = false;
  let html = `<button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>‹ Trước</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button type="button" class="page-btn ${i === currentPage ? "active" : ""}" data-page="${i}" ${i === currentPage ? 'aria-current="page"' : ""}>${i}</button>`;
  }
  html += `<button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Sau ›</button>`;
  nav.innerHTML = html;
  nav.querySelectorAll("[data-page]").forEach((b) => b.addEventListener("click", () => {
    const page = Number(b.dataset.page);
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      currentPage = page; renderGrid();
      $("#menu").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }));
}

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(t._timer); t._timer = setTimeout(() => { t.hidden = true; }, 2200);
}
async function copyText(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast("Không sao chép được, bạn hãy sao chép thủ công nhé"); }
}

function openDetail(g) {
  const downloads = (g.downloads || []).map((d) => `
    <a class="${d.primary ? "" : "backup"}" href="${esc(d.url)}" target="_blank" rel="noopener">
      <span>⬇ ${esc(d.label)}</span><small>${esc(d.host)} ↗</small>
    </a>`).join("");
  $("#detailContent").innerHTML = `
    <img class="detail-cover" src="${esc(g.cover)}" alt="${esc(g.title)}">
    <div class="detail-inner">
      <span class="badge ${g.platform === "Web" ? "web" : ""}">${esc(g.platform)}</span>
      <span class="badge free">${(g.downloads || []).length ? "Tải APK" : "Link cập nhật sau"}</span>
      <h2 id="detailTitle">${esc(g.title)}</h2>
      <p class="desc">${esc(g.description)}</p>
      ${(g.screenshots || []).length ? `<div class="shots">${g.screenshots.map((s) => `<img src="${esc(s)}" alt="Ảnh chụp màn hình ${esc(g.title)}" loading="lazy">`).join("")}</div>` : ""}
      <div class="info">
        <div><span>Phiên bản</span><b>${esc(g.version)}</b></div>
        <div><span>Dung lượng</span><b>${esc(g.size)}</b></div>
        <div><span>Yêu cầu</span><b>${esc(g.requirement)}</b></div>
        <div><span>Cập nhật</span><b>${esc(fmtDate(g.updatedAt))}</b></div>
        <div><span>Thể loại</span><b>${esc((g.categories || []).join(", "))}</b></div>
      </div>
      ${(g.features || []).length ? `<h3>Tính năng nổi bật</h3><ul class="features">${g.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      <div class="download-box">
        <h3>Link tải game</h3>
        <div class="download-list">${downloads || `<p class="desc" style="margin:0">Link tải cập nhật sau — bài đăng đã lên kèm ảnh màn hình, link APK sẽ bổ sung ngay tại đây khi sẵn sàng.</p>`}</div>
        ${g.fileName ? `<p class="file-line">File: <code>${esc(g.fileName)}</code>${g.sizeBytes ? ` · ${Number(g.sizeBytes).toLocaleString("vi-VN")} byte` : ""}</p>` : ""}
        ${g.sha256 ? `<p class="file-line">SHA-256: <code>${esc(g.sha256)}</code><button type="button" class="copy-btn" id="copySha">Sao chép</button></p>` : ""}
      </div>
      ${g.installNote ? `<h3>Cách cài đặt</h3><p class="desc">${esc(g.installNote)}</p>` : ""}
      <div class="detail-links">
        <button type="button" class="btn" id="copyPostLink">Sao chép link chia sẻ</button>
        ${g.detailUrl ? `<a class="btn ghost" href="${esc(g.detailUrl)}" target="_blank" rel="noopener">Xem trên Lẩu Game ↗</a>` : ""}
        <a class="btn ghost" href="#menu" data-close-link>← Về menu game</a>
      </div>
    </div>`;
  $("#detail").hidden = false;
  document.body.style.overflow = "hidden";
  $(".detail-panel").scrollTop = 0;
  document.title = `${g.title} — Lẩu Game Download`;
  const copySha = $("#copySha");
  if (copySha) copySha.addEventListener("click", () => copyText(g.sha256, "Đã sao chép SHA-256"));
  $("#copyPostLink").addEventListener("click", () =>
    copyText(`${location.origin}${location.pathname}game/${g.slug}/`, "Đã sao chép link chia sẻ bài đăng"));
}
function closeDetail() {
  $("#detail").hidden = true;
  document.body.style.overflow = "";
  document.title = "Lẩu Game Download — Tải game Android việt hóa";
}
function route() {
  const m = location.hash.match(/^#game\/([\w-]+)$/);
  if (m) {
    const g = games.find((x) => x.slug === m[1]);
    if (g) { openDetail(g); return; }
  }
  closeDetail();
}

document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => {
  history.pushState(null, "", location.pathname + location.search + "#menu"); route();
}));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#detail").hidden) {
    history.pushState(null, "", location.pathname + location.search + "#menu"); route();
  }
});
$("#searchInput").addEventListener("input", () => { currentPage = 1; renderGrid(); });
$("#sortSelect").addEventListener("change", () => { currentPage = 1; renderGrid(); });
$("#resetFilter").addEventListener("click", () => {
  $("#searchInput").value = ""; activeFilter = "Tất cả"; currentPage = 1; renderChips(); renderGrid();
});
window.addEventListener("hashchange", route);


// Popup xác nhận 18+ khi vào trang (ghi nhớ 30 ngày trên thiết bị)
(function ageGate() {
  const KEY = "lau-game-age-ok-until";
  let okUntil = 0;
  try { okUntil = Number(localStorage.getItem(KEY) || 0); } catch {}
  if (Date.now() < okUntil) return;
  const gate = $("#ageGate");
  gate.hidden = false;
  document.body.style.overflow = "hidden";
  $("#ageYes").addEventListener("click", () => {
    try { localStorage.setItem(KEY, String(Date.now() + 30 * 24 * 60 * 60 * 1000)); } catch {}
    gate.hidden = true;
    document.body.style.overflow = "";
  });
  $("#ageNo").addEventListener("click", () => {
    $("#ageTitle").textContent = "Bạn chưa đủ tuổi truy cập";
    $("#ageNote").textContent = "Trang này chỉ dành cho người từ 18 tuổi trở lên. Bạn hãy quay lại khi đã đủ 18 tuổi nhé.";
    $("#ageYes").hidden = true;
    $("#ageNo").textContent = "Đóng trang";
    $("#ageNo").addEventListener("click", () => { location.href = "https://www.google.com"; }, { once: true });
  }, { once: true });
})();

fetch("./data/games.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
  .then((data) => {
    games = (data.games || []).filter((g) => !g.hidden);
    renderStats(); renderChips(); renderGrid(); route();
  })
  .catch(() => {
    $("#resultCount").textContent = "Không tải được danh sách game. Hãy thử tải lại trang.";
  });

// Nút về đầu trang: trượt theo màn hình, hiện khi cuộn xuống
(function backToTop() {
  const btn = $("#backTop");
  if (!btn) return;
  const onScroll = () => btn.classList.toggle("show", window.scrollY > 420);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
