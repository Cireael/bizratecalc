/*
 * CalcRateBiz — every ad slot on the site is controlled from this file.
 * CalcRateBiz — все рекламные блоки сайта управляются из этого файла.
 *
 * Pages only contain empty containers:
 * Страницы содержат только пустые контейнеры:
 *
 *   <div class="ad-slot" data-ad-slot="top"></div>
 *   <div class="ad-slot" data-ad-slot="sidebar"></div>
 *
 * When you are ready for Google AdSense, edit the three values below.
 * Do not paste the ad code into the HTML pages.
 * Когда будете подключать Google AdSense, измените три значения ниже.
 * Не вставляйте рекламный код в HTML-страницы.
 *
 * 1) Publisher script / Скрипт издателя
 *    AdSense gives you a tag like this:
 *    AdSense выдаёт такой тег:
 *
 *    <script async
 *      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
 *      crossorigin="anonymous"></script>
 *
 *    Paste only the client id into publisherId:
 *    В publisherId вставьте только client id:
 *    "ca-pub-XXXXXXXXXXXXXXXX"
 *
 * 2) Top banner slot / Слот верхнего баннера (leaderboard, 728×90)
 *    In the ad unit snippet, copy the numeric data-ad-slot value into slots.top.
 *    В коде блока скопируйте числовой data-ad-slot в slots.top.
 *
 * 3) Sidebar banner slot / Слот бокового баннера (rectangle, 300×250)
 *    Copy that unit's data-ad-slot value into slots.sidebar.
 *    Скопируйте data-ad-slot этого блока в slots.sidebar.
 *
 *    <ins class="adsbygoogle"
 *      style="display:block"
 *      data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
 *      data-ad-slot="YYYYYYYYYY"
 *      data-ad-format="auto"
 *      data-full-width-responsive="true"></ins>
 */
(function () {
  // Google Analytics 4 (gtag.js). Loads on every page that includes this file.
  // Google Analytics 4 (gtag.js). Подключается на каждой странице, где подключён этот файл.
  const gaMeasurementId = "G-66ELH20Z31";

  function loadGoogleAnalytics(id) {
    if (!/^G-[A-Z0-9]+$/.test(id)) return;
    if (document.querySelector("script[data-ga-loader]")) return;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }
    window.gtag("js", new Date());
    window.gtag("config", id);
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    script.setAttribute("data-ga-loader", id);
    const first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) {
      first.parentNode.insertBefore(script, first);
    } else {
      (document.head || document.documentElement).appendChild(script);
    }
  }

  loadGoogleAnalytics(gaMeasurementId);

  // true  = styled "Advertisement" placeholder on every slot.
  // false = real AdSense units (only after publisherId and slot ids are set).
  // true  = стилизованная заглушка «Advertisement» во всех слотах.
  // false = настоящие блоки AdSense (после заполнения publisherId и id слотов).
  const showPlaceholders = false;

  // AdSense publisher id / ID издателя AdSense. Example / Пример: "ca-pub-1234567890123456"
  const publisherId = "";

  const slots = {
    // Top banner / Верхний баннер. Example / Пример: "1234567890"
    top: "",
    // Sidebar banner / Боковой баннер. Example / Пример: "0987654321"
    sidebar: ""
  };

  const PLACEHOLDER_LABEL = "Advertisement";

  function injectStyles() {
    if (document.getElementById("ad-slot-styles")) return;
    const style = document.createElement("style");
    style.id = "ad-slot-styles";
    style.textContent = [
      ".ad-slot--placeholder {",
      "  background: #e2e8f0;",
      "  border: 1px dashed #94a3b8;",
      "  color: #475569;",
      "  border-radius: 8px;",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  text-align: center;",
      "  font-size: 0.75rem;",
      "  font-weight: 700;",
      "  letter-spacing: 0.08em;",
      "  text-transform: uppercase;",
      "  line-height: 1.2;",
      "}",
      ".ad-slot--live .adsbygoogle { display: block; }",
      ".ad-slot[hidden] { display: none !important; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function isPublisherId(value) {
    return /^ca-pub-\d+$/.test(value);
  }

  function isSlotId(value) {
    return /^\d{6,}$/.test(value);
  }

  function fillPlaceholder(el) {
    el.classList.add("ad-slot--placeholder");
    el.setAttribute("aria-label", PLACEHOLDER_LABEL);
    const label = document.createElement("span");
    label.textContent = PLACEHOLDER_LABEL;
    el.appendChild(label);
  }

  function fillAd(el, clientId, slotId) {
    el.classList.add("ad-slot--live");
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", clientId);
    ins.setAttribute("data-ad-slot", slotId);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    el.appendChild(ins);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  function loadAdSense(clientId) {
    const src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(clientId);
    if (document.querySelector("script[data-adsense-loader]")) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-adsense-loader", "true");
    document.head.appendChild(script);
  }

  function mount() {
    const nodes = document.querySelectorAll(".ad-slot[data-ad-slot]");
    if (!nodes.length) return;
    injectStyles();

    const clientId = publisherId.trim();
    const clientOk = isPublisherId(clientId);
    const pending = [];

    nodes.forEach(function (el) {
      if (el.childElementCount) return;
      const name = el.getAttribute("data-ad-slot");
      const slotId = String(slots[name] || "").trim();

      if (showPlaceholders) {
        fillPlaceholder(el);
        return;
      }

      if (clientOk && isSlotId(slotId)) {
        pending.push({ el: el, slotId: slotId });
        return;
      }

      el.hidden = true;
    });

    if (!pending.length) {
      if (!showPlaceholders && publisherId.trim() && !clientOk) {
        console.warn('ads.js: publisherId must look like "ca-pub-################".');
      }
      return;
    }

    pending.forEach(function (item) {
      fillAd(item.el, clientId, item.slotId);
    });
    loadAdSense(clientId);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
