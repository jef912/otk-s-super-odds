/* =============================
   ⚡ OTK Super Odds v4.3
   Animated Stats Edition
   ============================= */

const oddsBody = document.getElementById("oddsBody");
const tomorrowBody = document.getElementById("tomorrowBody");
const todayBetBanner = document.getElementById("todayBetBanner");
const tomorrowBetBanner = document.getElementById("tomorrowBetBanner");
const toast = document.getElementById("toast");
const backToTop = document.getElementById("backToTop");
const collapseToggle = document.querySelector(".collapse-toggle");
const collapseContent = document.querySelector(".collapse-content");

const copyCodeBtn = document.getElementById("copyCodeBtn");
const betNowBtn = document.getElementById("betNowBtn");

const todayLoader = document.getElementById("todayLoader");
const tomorrowLoader = document.getElementById("tomorrowLoader");
const oddsTable = document.getElementById("oddsTable");
const tomorrowTable = document.getElementById("tomorrowTable");

const totalMatchesEl = document.getElementById("totalMatches");
const accuracyEl = document.getElementById("accuracy");
const streakEl = document.getElementById("streak");

/* ===== Country detection ===== */
function getSportyDomain() {
  const region = (navigator.language || "en-GH").toLowerCase();
  if (region.includes("ng")) return "www.sportybet.com/ng";
  if (region.includes("ke")) return "www.sportybet.com/ke";
  if (region.includes("tz")) return "www.sportybet.com/tz";
  if (region.includes("gh")) return "www.sportybet.com/gh";
  return "www.sportybet.com";
}
const SPORTY_DOMAIN = getSportyDomain();

/* ===== Toast ===== */
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* ===== Animated Counter ===== */
function animateValue(el, start, end, duration, suffix = "") {
  let startTime = null;
  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    el.textContent = Math.floor(progress * (end - start) + start) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ===== Fetch & Render ===== */
async function loadOdds(file, tableBody, betBanner, loader, table) {
  try {
    loader.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const row = document.createElement("div");
      row.className = "skeleton-row";
      loader.appendChild(row);
    }

    const res = await fetch(`./data/${file}`);
    const data = await res.json();

    loader.style.display = "none";
    table.classList.remove("hidden");
    tableBody.innerHTML = "";

    data.matches.forEach((m, i) => {
      const resultLower = m.result ? m.result.toLowerCase() : "pending";
      const resultClass =
        resultLower === "win"
          ? "win"
          : resultLower === "lose"
          ? "lose"
          : "pending";
      let icon =
        resultLower === "win" ? "✅" : resultLower === "lose" ? "❌" : "⏳";

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${m.league}</td>
        <td>${m.teams}</td>
        <td>${m.tip}</td>
        <td class="result ${resultClass}">
          <span class="result-icon">${icon}</span>
          <span class="result-text">${m.result}</span>
        </td>
      `;
      tableBody.appendChild(row);
    });

    if (data.shareCode) {
      betBanner.innerHTML = `
        <div class="bet-code">Code: ${data.shareCode}</div>
        <a href="https://${SPORTY_DOMAIN}/bookingcode/${data.shareCode}" target="_blank" class="bet-btn">
          ⚽ Bet Directly on SportyBet
        </a>
      `;
      copyCodeBtn.onclick = () => {
        navigator.clipboard.writeText(data.shareCode);
        showToast("✅ Code Copied!");
      };
      betNowBtn.onclick = () => {
        window.open(
          `https://${SPORTY_DOMAIN}/bookingcode/${data.shareCode}`,
          "_blank"
        );
      };
    }

    if (file.includes("super-odds")) {
      const total = data.matches.length;
      const wins = data.matches.filter(
        (m) => m.result.toLowerCase() === "win"
      ).length;
      const acc = total ? ((wins / total) * 100).toFixed(1) : 0;

      animateValue(totalMatchesEl, 0, total, 1000);
      animateValue(accuracyEl, 0, acc, 1200, "%");
      animateValue(streakEl, 0, wins, 1000);
    }
  } catch (err) {
    loader.innerHTML =
      "<p style='color:#aaa'>⚠️ Could not load odds. Check your connection.</p>";
    console.error(err);
  }
}

/* ===== Collapsible Tomorrow Section ===== */
collapseToggle.addEventListener("click", () => {
  collapseContent.classList.toggle("open");
  collapseToggle.classList.toggle("active");
  collapseToggle.textContent = collapseContent.classList.contains("open")
    ? "📅 Tomorrow’s Predictions ⬆️"
    : "📅 Tomorrow’s Predictions ⬇️";
});

/* ===== Back to Top ===== */
window.addEventListener("scroll", () => {
  backToTop.style.display = window.scrollY > 200 ? "block" : "none";
});
backToTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" })
);

/* ===== Offline Alert ===== */
window.addEventListener("offline", () => {
  alert("⚠️ You are offline. Odds may not refresh until you reconnect.");
});

/* ===== PDF Download ===== */
function downloadPDF(day) {
  import(
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
  ).then((jsPDF) => {
    const { jsPDF: PDF } = jsPDF;
    const doc = new PDF();
    const isTomorrow = day === "tomorrow";
    const title = isTomorrow ? "Tomorrow’s Predictions" : "Today’s Super Odds";
    doc.text(`OTK Super Odds - ${title}`, 10, 10);
    const rows = [
      ...document.querySelectorAll(
        `#${isTomorrow ? "tomorrowBody" : "oddsBody"} tr`
      ),
    ].map((tr) => tr.innerText);
    doc.text(rows.join("\n"), 10, 20);
    doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
  });
}

/* ===== Init ===== */
window.addEventListener("DOMContentLoaded", () => {
  loadOdds("super-odds.json", oddsBody, todayBetBanner, todayLoader, oddsTable);
  loadOdds(
    "tomorrow-odds.json",
    tomorrowBody,
    tomorrowBetBanner,
    tomorrowLoader,
    tomorrowTable
  );

  /* ===== SportyBet Banner Copy Logic ===== */
  document.querySelectorAll(".sporty-code").forEach(code => {
    code.addEventListener("click", () => {
      const text = "FN4GV"; // your constant code
      navigator.clipboard.writeText(text);
      code.classList.add("copied");
      showToast("✅ Code Copied!");
      setTimeout(() => code.classList.remove("copied"), 1200);
    });
  });
});

/* ===== Auto Refresh every 10 minutes ===== */
setInterval(() => window.location.reload(), 600000);

/* ===== Animated Stats Card Reveal ===== */
window.addEventListener("load", () => {
  const statsCard = document.querySelector(".stats-card.landscape");
  if (!statsCard) return;

  setTimeout(() => {
    statsCard.classList.add("show");
    const stats = [
      { el: totalMatchesEl, end: parseInt(totalMatchesEl.textContent) || 25 },
      { el: accuracyEl, end: parseFloat(accuracyEl.textContent) || 85, suffix: "%" },
      { el: streakEl, end: parseInt(streakEl.textContent) || 12 },
    ];
    stats.forEach((s, i) => {
      setTimeout(() => {
        animateValue(s.el, 0, s.end, 1000, s.suffix || "");
      }, 600 * i);
    });
  }, 600);
});

/* ===== Cinematic Smooth Counter Animation ===== */
function animateCount(id, endValue, duration = 2500) {
  const el = document.getElementById(id);
  const startTime = performance.now();
  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(eased * endValue);
    el.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

window.addEventListener("load", () => {
  setTimeout(() => {
    animateCount("clients", 154154);
    animateCount("predictions", 40560);
    animateCount("satisfied", 103550);
  }, 800);
});

/* ===== Live Date and Time with Glow Intro ===== */
function updateDateTime() {
  const el = document.getElementById("datetime");
  const now = new Date();
  const options = {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };
  el.textContent = now.toLocaleString("en-GB", options);
}
setInterval(updateDateTime, 1000);
updateDateTime();

window.addEventListener("load", () => {
  const datetimeEl = document.getElementById("datetime");
  datetimeEl.classList.add("glow");
  setTimeout(() => datetimeEl.classList.remove("glow"), 4000);
});

/* ===== Rotating Hero Tagline ===== */
(() => {
  const headlineEl = document.getElementById("heroHeadline");
  const subEl = document.getElementById("heroSub");
  if (!headlineEl || !subEl) return;

  const slides = [
    {
      h: "Predict Smarter, Win Bigger, Every Day",
      s: "Join thousands of punters who trust OTK Super Odds for reliable results."
    },
    {
      h: "Stop Guessing. Start Winning.",
      s: "Daily verified odds — less guesswork, more winning."
    },
    {
      h: "Join the Winners’ Circle",
      s: "Bet alongside a growing network of smart punters worldwide."
    }
  ];

  let i = 0;
  headlineEl.textContent = slides[0].h;
  subEl.textContent = slides[0].s;

  function swap() {
    headlineEl.classList.add("is-fading");
    subEl.classList.add("is-fading");
    setTimeout(() => {
      i = (i + 1) % slides.length;
      headlineEl.textContent = slides[i].h;
      subEl.textContent = slides[i].s;
      headlineEl.classList.remove("is-fading");
      subEl.classList.remove("is-fading");
      headlineEl.classList.add("gold-pulse");
      subEl.classList.add("gold-pulse");
      setTimeout(() => {
        headlineEl.classList.remove("gold-pulse");
        subEl.classList.remove("gold-pulse");
      }, 1200);
    }, 500);
  }

  const intervalMs = 5000;
  let timer = setInterval(swap, intervalMs);
  const hero = document.querySelector(".hero-banner");
  if (hero) {
    hero.addEventListener("mouseenter", () => clearInterval(timer));
    hero.addEventListener("mouseleave", () => (timer = setInterval(swap, intervalMs)));
  }
})();
