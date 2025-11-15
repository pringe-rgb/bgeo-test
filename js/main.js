// 메인 초기화
document.addEventListener("DOMContentLoaded", () => {
  initLanguage();
  initHeaderCompact();
  initFadeOnScroll();
  initTiltPanel();
  initBackgroundParallax();
  initLinks();
  initMarketLoop();
});

// 언어 처리
function detectInitialLang() {
  const saved = localStorage.getItem("bgeo-lang");
  if (saved) return saved;
  const browser = navigator.language || navigator.userLanguage || "en";
  if (browser.startsWith("ko")) return "ko";
  if (browser.startsWith("ja")) return "ja";
  return "en";
}

function applyLanguage(lang) {
  const dict = window.LANG_DATA?.[lang] || window.LANG_DATA.en;
  const elements = document.querySelectorAll("[data-i18n]");

  elements.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key || !dict[key]) return;
    el.innerHTML = dict[key];
  });

  // html lang 속성도 같이 바꿔줌
  document.documentElement.lang = lang;
}

function initLanguage() {
  const select = document.getElementById("langSwitcher");
  const initial = detectInitialLang();
  select.value = initial;
  applyLanguage(initial);

  select.addEventListener("change", (e) => {
    const lang = e.target.value;
    applyLanguage(lang);
    localStorage.setItem("bgeo-lang", lang);
  });

  // 화이트페이퍼 / docs 링크 먼저 세팅
  const whitepaperUrl =
    "https://bgeo.io/wp-content/uploads/2024/11/BGEO-WHITE-PAPER-NEW-compressed.pdf";
  const btnWhitepaper = document.getElementById("btnWhitepaper");
  const btnDocs = document.getElementById("btnDocs");
  if (btnWhitepaper) btnWhitepaper.href = whitepaperUrl;
  if (btnDocs) btnDocs.href = whitepaperUrl;
}

// 헤더 compact 효과
function initHeaderCompact() {
  const header = document.getElementById("topHeader");
  if (!header) return;
  const handler = () => {
    header.classList.toggle("compact", window.scrollY > 40);
  };
  handler();
  window.addEventListener("scroll", handler);
}

// 스크롤 페이드 인
function initFadeOnScroll() {
  const items = document.querySelectorAll("[data-fade].fade");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("show"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("show");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

// 3D 틸트
function initTiltPanel() {
  const panel = document.getElementById("heroPanel");
  if (!panel) return;

  panel.addEventListener("mousemove", (e) => {
    const rect = panel.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = y * -10;
    const ry = x * 18;
    panel.style.transform =
      "perspective(900px) rotateX(" +
      rx +
      "deg) rotateY(" +
      ry +
      "deg) translateY(-2px)";
  });

  panel.addEventListener("mouseleave", () => {
    panel.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
  });
}

// 배경 오브젝트 패럴랙스
function initBackgroundParallax() {
  const orbs = document.querySelectorAll(".bg-orb");
  if (!orbs.length) return;
  const handler = () => {
    const y = window.scrollY || 0;
    orbs.forEach((orb, i) => {
      const factor = i === 0 ? -0.04 : 0.06;
      orb.style.transform = "translateY(" + y * factor + "px)";
    });
  };
  handler();
  window.addEventListener("scroll", handler);
}

// 버튼 / 링크 행동
function initLinks() {
  const btnTrade = document.getElementById("btnTrade");
  if (btnTrade) {
    btnTrade.addEventListener("click", () => {
      // 기본: MEXC 거래 페이지로
      window.open(
        "https://www.mexc.com/exchange/BGEO_USDT",
        "_blank",
        "noopener"
      );
    });
  }
}

// 숫자 포맷
function formatMoneyShort(num) {
  if (num == null || isNaN(num)) return "-";
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + "B";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toFixed(3);
}
function formatMillions(num) {
  if (num == null || isNaN(num)) return "-";
  return (num / 1_000_000).toFixed(1) + "M";
}

// 부드러운 숫자 애니메이션
function animateNumber(el, from, to, duration, formatter) {
  const start = performance.now();
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = from + (to - from) * eased;
    el.textContent = formatter ? formatter(value) : value.toFixed(3);
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// 시세 UI 업데이트
function updateMarketUI(m) {
  const priceEl = document.getElementById("panelPrice");
  const changeEl = document.getElementById("panelChange");
  const subEl = document.getElementById("panelSub");
  const statFdv = document.getElementById("statFdv");
  const statVol = document.getElementById("statVol");
  const statSup = document.getElementById("statSupply");
  const metricPrice = document.getElementById("metricPrice");
  const metricFdv = document.getElementById("metricFdv");
  const metricVol = document.getElementById("metricVol");
  const metricSup = document.getElementById("metricSupply");
  const tickerMid = document.getElementById("tickerMid");
  const tickerSigma = document.getElementById("tickerSigma");

  if (!priceEl) return;

  const oldPrice = parseFloat(
    (priceEl.textContent || "").replace(/[^\d.]/g, "")
  );
  const fromPrice = isNaN(oldPrice) ? m.priceUsd : oldPrice;

  animateNumber(
    priceEl,
    fromPrice,
    m.priceUsd,
    800,
    (v) => "$" + v.toFixed(3)
  );
  animateNumber(
    metricPrice,
    fromPrice,
    m.priceUsd,
    800,
    (v) => "$" + v.toFixed(3)
  );
  animateNumber(
    tickerMid,
    fromPrice,
    m.priceUsd,
    800,
    (v) => "$" + v.toFixed(3)
  );

  const change = m.change24h ?? 0;
  changeEl.textContent =
    (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
  changeEl.classList.toggle("pos", change >= 0);
  changeEl.classList.toggle("neg", change < 0);

  subEl.textContent =
    "24h High $" +
    (m.high24hUsd || 0).toFixed(3) +
    " · Low $" +
    (m.low24hUsd || 0).toFixed(3);

  const fdv = m.fdvUsd || 0;
  const vol = m.volume24hUsd || 0;
  const sup = m.circulatingSupply || 0;

  statFdv.textContent = "$" + formatMillions(fdv);
  metricFdv.textContent = "$" + formatMillions(fdv);
  statVol.textContent = "$" + formatMillions(vol);
  metricVol.textContent = "$" + formatMillions(vol);
  statSup.textContent = formatMillions(sup) + " BGEO";
  metricSup.textContent = formatMillions(sup) + " BGEO";

  const sigma = Math.min(Math.max(Math.abs(change) / 4, 0.5), 8);
  tickerSigma.textContent = sigma.toFixed(1) + "%";
}

// 시계
function updatePanelTime() {
  const el = document.getElementById("panelTime");
  if (!el) return;
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  el.textContent =
    "Last sync · " +
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes()) +
    ":" +
    pad(d.getSeconds());
}

// Micro variation 모션 (실시간 느낌)
let lastMarket = null;
function startMicroMotion() {
  if (!lastMarket) return;
  setInterval(() => {
    const jitter = (Math.random() - 0.5) * 0.004;
    lastMarket.priceUsd = Math.max(0.05, lastMarket.priceUsd + jitter);
    // change는 약간 흔들리게
    lastMarket.change24h += (Math.random() - 0.5) * 0.3;
    updateMarketUI(lastMarket);
  }, 2000);
}

// 시세 루프
async function initMarketLoop() {
  // 초기 한 번
  const data = await window.getMarketData();
  lastMarket = { ...data };
  updateMarketUI(lastMarket);
  updatePanelTime();
  startMicroMotion();

  // 정기적으로 CMC 데이터 리프레시 (1분에 한 번)
  setInterval(async () => {
    const fresh = await window.getMarketData();
    if (fresh) {
      lastMarket = { ...fresh };
      updateMarketUI(lastMarket);
      updatePanelTime();
    }
  }, 60_000);
}
