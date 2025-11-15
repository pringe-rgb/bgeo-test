// ======================================
// BGEO REALTIME PRICE VIA MEXC API
// 1-minute update + full error handling
// ======================================

const MEXC_URL = "https://api.mexc.com/api/v3/ticker/24hr?symbol=BGEOUSDT";

// DOM elements
const metricPrice = document.getElementById("metricPrice");
const metricFdv = document.getElementById("metricFdv");
const metricVol = document.getElementById("metricVol");
const metricSupply = document.getElementById("metricSupply");

const panelPrice = document.getElementById("panelPrice");
const panelChange = document.getElementById("panelChange");
const panelSub = document.getElementById("panelSub");
const statFdv = document.getElementById("statFdv");
const statVol = document.getElementById("statVol");
const statSupply = document.getElementById("statSupply");
const panelTime = document.getElementById("panelTime");
const tickerMid = document.getElementById("tickerMid");
const tickerSigma = document.getElementById("tickerSigma");

// Fixed supply (BGEO actual supply)
const SUPPLY = 28900000;

// Format function
const fmt = (x, d = 3) =>
  Number(x).toLocaleString("en-US", { maximumFractionDigits: d });

// 🔥 Fallback safe values
const FALLBACK = {
  price: 0,
  change: 0,
  high24: 0,
  low24: 0,
  vol24: 0,
};

// MAIN FUNCTION
async function loadMEXC() {
  try {
    const res = await fetch(MEXC_URL, { cache: "no-cache" });

    if (!res.ok) throw new Error("MEXC API error", res.status);

    const data = await res.json();

    // If API returned empty array or missing fields
    if (!data || !data.lastPrice) {
      console.warn("MEXC empty response → Using fallback");
      return applyData(FALLBACK);
    }

    const price = parseFloat(data.lastPrice);
    const change = parseFloat(data.priceChangePercent);
    const high24 = parseFloat(data.highPrice);
    const low24 = parseFloat(data.lowPrice);
    const vol24 = parseFloat(data.volume);

    applyData({ price, change, high24, low24, vol24 });

  } catch (err) {
    console.error("MEXC Fetch Failed:", err);
    applyData(FALLBACK);
  }
}

// APPLY VALUES TO UI (safe handling for NaN)
function applyData(d) {
  const price = d.price || 0;
  const change = d.change || 0;
  const high24 = d.high24 || 0;
  const low24 = d.low24 || 0;
  const vol24 = d.vol24 || 0;

  const fdv = price * SUPPLY;
  const volUsd = price * vol24;

  // LEFT HERO
  metricPrice.textContent = `$${fmt(price)}`;
  metricFdv.textContent = `$${fmt(fdv / 1_000_000, 2)}M`;
  metricVol.textContent = `$${fmt(volUsd / 1_000_000, 2)}M`;
  metricSupply.textContent = `${fmt(SUPPLY / 1_000_000, 1)}M BGEO`;

  // RIGHT PANEL
  panelPrice.textContent = `$${fmt(price)}`;
  panelChange.textContent = `${change.toFixed(2)}%`;
  panelChange.style.color = change >= 0 ? "#3bf98b" : "#ff6464";

  statFdv.textContent = `$${fmt(fdv / 1_000_000, 2)}M`;
  statVol.textContent = `$${fmt(volUsd / 1_000_000, 2)}M`;
  statSupply.textContent = `${fmt(SUPPLY / 1_000_000, 1)}M`;

  panelSub.textContent = `24h High $${fmt(high24)} · Low $${fmt(low24)}`;
  tickerMid.textContent = `$${fmt(price)}`;
  tickerSigma.textContent = `${fmt(Math.abs(change) / 3, 2)}%`;

  panelTime.textContent = new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// INITIAL LOAD
loadMEXC();

// UPDATE EVERY 1 MINUTE (60000 ms)
setInterval(loadMEXC, 60000);
