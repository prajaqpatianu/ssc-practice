(function () {
  // Prevent duplicate rendering if page already has built-in announcement UI
  if (document.getElementById("annBanner") || document.getElementById("sk-top-banner")) return;

  const WORKER_API_BASE = "https://ssc-practice-bot.anuragkumarjmi01.workers.dev";
  const POPUP_KEY = "sikshora_popup_seen";
  const BANNER_KEY = "sikshora_banner_closed";

  function safeGet(storage, key) {
    try { return storage.getItem(key) || ""; } catch (_) { return ""; }
  }

  function safeSet(storage, key, value) {
    try { storage.setItem(key, value); } catch (_) {}
  }

  async function loadSikshoraAnnouncement() {
    try {
      const res = await fetch(WORKER_API_BASE + "/api/announcement", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.active) return;
      if (data.expiresAt && Date.now() >= Number(data.expiresAt)) return;

      const stamp = String(data.updatedAt || "1");
      const mode = String(data.mode || "both").toLowerCase();

      injectStyles();

      if (mode === "banner" || mode === "both") {
        if (safeGet(sessionStorage, BANNER_KEY) !== stamp) {
          renderBanner(data, stamp);
        }
      }

      if (mode === "popup" || mode === "both") {
        if (safeGet(localStorage, POPUP_KEY) !== stamp) {
          setTimeout(function () {
            renderPopup(data, stamp);
          }, 500);
        }
      }
    } catch (_) {
      // Silently ignore if offline
    }
  }

  function injectStyles() {
    if (document.getElementById("sikshora-ann-styles")) return;
    const style = document.createElement("style");
    style.id = "sikshora-ann-styles";
    style.textContent = `
      #sk-top-banner {
        position: relative; z-index: 9998; width: 100%; box-sizing: border-box;
        background: linear-gradient(90deg, #101b3c, #254ed8, #4f46e5);
        color: #ffffff;
        font-family: Inter, "Noto Sans Devanagari", system-ui, -apple-system, sans-serif;
        font-size: 13.5px; padding: 10px 44px 10px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14);
      }
      #sk-banner-inner {
        max-width: 1120px; margin: 0 auto; display: flex; align-items: center;
        justify-content: center; flex-wrap: wrap; gap: 10px; text-align: center;
      }
      #sk-banner-badge {
        background: #fbbf24; color: #0f172a; font-size: 10.5px; font-weight: 800;
        letter-spacing: 0.04em; padding: 3px 8px; border-radius: 999px;
        text-transform: uppercase; flex-shrink: 0;
      }
      #sk-banner-text { font-weight: 600; line-height: 1.4; }
      #sk-banner-view {
        background: rgba(255, 255, 255, 0.18); color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.35); padding: 4px 11px;
        border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer;
        transition: 0.18s;
      }
      #sk-banner-view:hover { background: #ffffff; color: #1e3a8a; }
      #sk-banner-close {
        position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.16); border: none; color: #ffffff;
        width: 26px; height: 26px; border-radius: 50%; cursor: pointer;
        font-size: 17px; line-height: 26px; text-align: center; padding: 0;
      }
      #sk-banner-close:hover { background: rgba(255, 255, 255, 0.3); }

      #sk-popup-backdrop {
        position: fixed; inset: 0; z-index: 10000;
        background: rgba(10, 16, 35, 0.74); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
        animation: skFadeIn 0.22s ease;
      }
      @keyframes skFadeIn { from { opacity: 0; } to { opacity: 1; } }
      #sk-popup-card {
        background: #ffffff; color: #17213b; width: 100%; max-width: 520px;
        max-height: 92vh; overflow-y: auto; border-radius: 20px; position: relative;
        border: 1px solid #e5eaf3; box-shadow: 0 24px 65px rgba(0, 0, 0, 0.38);
        font-family: Inter, "Noto Sans Devanagari", system-ui, -apple-system, sans-serif;
        text-align: center;
      }
      body.dark #sk-popup-card {
        background: #151f3b; color: #edf1ff; border-color: #303b59;
      }
      #sk-popup-img-wrap {
        background: #0d1733; border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      }
      #sk-popup-img {
        width: 100%; height: auto; max-height: 52vh; object-fit: contain; display: block;
      }
      #sk-popup-body { padding: 20px 22px 24px; }
      #sk-popup-tag {
        display: inline-block; font-size: 11px; font-weight: 800;
        letter-spacing: 0.06em; color: #315efb; background: #eef2ff;
        padding: 5px 11px; border-radius: 999px; margin-bottom: 10px;
      }
      body.dark #sk-popup-tag { background: #202c4c; color: #8ab4ff; }
      #sk-popup-title {
        margin: 0 0 8px; font-size: 20px; font-weight: 800; line-height: 1.3;
        color: #101b3c;
      }
      body.dark #sk-popup-title { color: #edf1ff; }
      #sk-popup-text {
        margin: 0 0 20px; font-size: 14.5px; line-height: 1.6; color: #66718a;
        white-space: pre-line;
      }
      body.dark #sk-popup-text { color: #aab5ce; }
      #sk-popup-btn {
        background: #315efb; color: #ffffff; border: none; padding: 11px 26px;
        border-radius: 11px; font-size: 14.5px; font-weight: 700; cursor: pointer;
        transition: 0.2s;
      }
      #sk-popup-btn:hover { background: #2448d8; transform: translateY(-1px); }
      #sk-popup-x {
        position: absolute; top: 10px; right: 10px; z-index: 5; width: 34px; height: 34px;
        border-radius: 50%; border: none; background: rgba(15, 23, 42, 0.72);
        color: #ffffff; font-size: 20px; cursor: pointer; line-height: 34px; padding: 0;
      }
      #sk-popup-x:hover { background: rgba(15, 23, 42, 0.95); }
      @media (max-width: 600px) {
        #sk-top-banner { padding: 9px 38px 9px 12px; font-size: 12.5px; }
        #sk-popup-body { padding: 18px; }
      }
    `;
    document.head.appendChild(style);
  }

  function renderBanner(data, stamp) {
    const bar = document.createElement("div");
    bar.id = "sk-top-banner";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Latest announcement");

    const inner = document.createElement("div");
    inner.id = "sk-banner-inner";

    const badge = document.createElement("span");
    badge.id = "sk-banner-badge";
    badge.textContent = "📢 UPDATE";

    const textSpan = document.createElement("span");
    textSpan.id = "sk-banner-text";
    textSpan.textContent = data.title || data.text || "New update on SIKSHORA!";

    const viewBtn = document.createElement("button");
    viewBtn.id = "sk-banner-view";
    viewBtn.type = "button";
    viewBtn.textContent = "View Details →";
    viewBtn.onclick = function () {
      renderPopup(data, stamp);
    };

    const closeBtn = document.createElement("button");
    closeBtn.id = "sk-banner-close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close banner");
    closeBtn.textContent = "×";
    closeBtn.onclick = function () {
      safeSet(sessionStorage, BANNER_KEY, stamp);
      bar.remove();
    };

    inner.appendChild(badge);
    inner.appendChild(textSpan);
    inner.appendChild(viewBtn);
    bar.appendChild(inner);
    bar.appendChild(closeBtn);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function renderPopup(data, stamp) {
    const existing = document.getElementById("sk-popup-backdrop");
    if (existing) existing.remove();

    const backdrop = document.createElement("div");
    backdrop.id = "sk-popup-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const card = document.createElement("div");
    card.id = "sk-popup-card";

    const closePopup = function () {
      safeSet(localStorage, POPUP_KEY, stamp);
      backdrop.remove();
    };

    const xBtn = document.createElement("button");
    xBtn.id = "sk-popup-x";
    xBtn.type = "button";
    xBtn.setAttribute("aria-label", "Close announcement");
    xBtn.textContent = "×";
    xBtn.onclick = closePopup;
    card.appendChild(xBtn);

    if (data.imageUrl && /^https?:\/\//i.test(data.imageUrl)) {
      const imgWrap = document.createElement("div");
      imgWrap.id = "sk-popup-img-wrap";

      const img = document.createElement("img");
      img.id = "sk-popup-img";
      img.src = data.imageUrl;
      img.alt = data.title || "SIKSHORA Announcement";
      imgWrap.appendChild(img);
      card.appendChild(imgWrap);
    }

    const body = document.createElement("div");
    body.id = "sk-popup-body";

    const tag = document.createElement("span");
    tag.id = "sk-popup-tag";
    tag.textContent = "🎉 SIKSHORA ANNOUNCEMENT";
    body.appendChild(tag);

    if (data.title) {
      const h3 = document.createElement("h3");
      h3.id = "sk-popup-title";
      h3.textContent = data.title;
      body.appendChild(h3);
    }

    if (data.text) {
      const p = document.createElement("p");
      p.id = "sk-popup-text";
      p.textContent = data.text;
      body.appendChild(p);
    }

    const okBtn = document.createElement("button");
    okBtn.id = "sk-popup-btn";
    okBtn.type = "button";
    okBtn.textContent = "Continue to SIKSHORA";
    okBtn.onclick = closePopup;
    body.appendChild(okBtn);

    card.appendChild(body);
    backdrop.appendChild(card);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closePopup();
    });

    document.body.appendChild(backdrop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSikshoraAnnouncement);
  } else {
    loadSikshoraAnnouncement();
  }
})();
