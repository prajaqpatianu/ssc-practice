(function () {
  const WORKER_API_BASE = "https://ssc-practice-bot.anuragkumarjmi01.workers.dev";

  async function loadSikshoraAnnouncement() {
    try {
      const res = await fetch(WORKER_API_BASE + "/api/announcement", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.active) return;

      const stamp = String(data.updatedAt || "1");
      injectStyles();

      if (data.mode === "banner" || data.mode === "both") {
        if (sessionStorage.getItem("sikshora_banner_closed") !== stamp) {
          renderBanner(data, stamp);
        }
      }

      if (data.mode === "popup" || data.mode === "both") {
        if (localStorage.getItem("sikshora_popup_seen") !== stamp) {
          renderPopup(data, stamp);
        }
      }
    } catch (err) {
      // Silently ignore if offline
    }
  }

  function injectStyles() {
    if (document.getElementById("sikshora-ann-styles")) return;
    const style = document.createElement("style");
    style.id = "sikshora-ann-styles";
    style.textContent = `
      #sk-top-banner {
        position: sticky; top: 0; left: 0; width: 100%; z-index: 9998;
        background: linear-gradient(90deg, #1d4ed8, #7c3aed, #db2777);
        color: #ffffff; font-family: system-ui, -apple-system, sans-serif;
        font-size: 14px; font-weight: 500; display: flex; align-items: center;
        justify-content: space-between; padding: 9px 14px; box-sizing: border-box;
        box-shadow: 0 2px 10px rgba(0,0,0,0.18);
      }
      #sk-banner-track {
        overflow: hidden; white-space: nowrap; flex: 1; margin-right: 12px;
      }
      #sk-banner-marquee {
        display: inline-block; padding-left: 100%;
        animation: skMarquee 18s linear infinite;
      }
      #sk-top-banner:hover #sk-banner-marquee { animation-play-state: paused; }
      @keyframes skMarquee {
        0% { transform: translateX(0); }
        100% { transform: translateX(-100%); }
      }
      #sk-banner-close {
        background: rgba(255,255,255,0.2); border: none; color: #fff;
        width: 24px; height: 24px; border-radius: 50%; cursor: pointer;
        font-size: 15px; line-height: 24px; text-align: center; flex-shrink: 0;
      }
      #sk-popup-backdrop {
        position: fixed; inset: 0; z-index: 10000;
        background: rgba(15, 23, 42, 0.72); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
        animation: skFadeIn 0.25s ease;
      }
      @keyframes skFadeIn { from { opacity: 0; } to { opacity: 1; } }
      #sk-popup-card {
        background: #ffffff; color: #0f172a; width: 100%; max-width: 420px;
        border-radius: 18px; overflow: hidden; position: relative;
        box-shadow: 0 20px 50px rgba(0,0,0,0.35);
        font-family: system-ui, -apple-system, sans-serif; text-align: center;
      }
      #sk-popup-img {
        width: 100%; max-height: 270px; object-fit: cover; display: block;
        background: #f1f5f9;
      }
      #sk-popup-body { padding: 20px 22px 22px; }
      #sk-popup-title {
        margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #1e293b;
      }
      #sk-popup-text {
        margin: 0 0 18px; font-size: 15px; line-height: 1.55; color: #475569;
        white-space: pre-line;
      }
      #sk-popup-btn {
        background: linear-gradient(90deg, #2563eb, #7c3aed); color: #ffffff;
        border: none; padding: 10px 26px; border-radius: 999px; font-size: 15px;
        font-weight: 600; cursor: pointer;
      }
      #sk-popup-x {
        position: absolute; top: 10px; right: 10px; width: 32px; height: 32px;
        border-radius: 50%; border: none; background: rgba(15, 23, 42, 0.65);
        color: #fff; font-size: 18px; cursor: pointer; line-height: 32px;
      }
    `;
    document.head.appendChild(style);
  }

  function renderBanner(data, stamp) {
    const bar = document.createElement("div");
    bar.id = "sk-top-banner";

    const track = document.createElement("div");
    track.id = "sk-banner-track";

    const span = document.createElement("span");
    span.id = "sk-banner-marquee";
    const fullLine = data.title ? `${data.title} — ${data.text || ""}` : (data.text || "");
    span.textContent = fullLine;

    const closeBtn = document.createElement("button");
    closeBtn.id = "sk-banner-close";
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.onclick = function () {
      sessionStorage.setItem("sikshora_banner_closed", stamp);
      bar.remove();
    };

    track.appendChild(span);
    bar.appendChild(track);
    bar.appendChild(closeBtn);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function renderPopup(data, stamp) {
    const backdrop = document.createElement("div");
    backdrop.id = "sk-popup-backdrop";

    const card = document.createElement("div");
    card.id = "sk-popup-card";

    const closePopup = function () {
      localStorage.setItem("sikshora_popup_seen", stamp);
      backdrop.remove();
    };

    const xBtn = document.createElement("button");
    xBtn.id = "sk-popup-x";
    xBtn.type = "button";
    xBtn.textContent = "×";
    xBtn.onclick = closePopup;
    card.appendChild(xBtn);

    if (data.imageUrl && /^https?:\/\//i.test(data.imageUrl)) {
      const img = document.createElement("img");
      img.id = "sk-popup-img";
      img.src = data.imageUrl;
      img.alt = data.title || "SIKSHORA Announcement";
      card.appendChild(img);
    }

    const body = document.createElement("div");
    body.id = "sk-popup-body";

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
