/* =========================================================
   სიგრძის საზომი ერთეულები — ინტერაქტიული გაკვეთილი (III კლასი)
   ========================================================= */

(() => {
  "use strict";

  // ---------- Sound Helper (gentle Web Audio API chimes) ----------
  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration = 0.14, type = "sine", delay = 0) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.11, audioCtx.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + delay);
      osc.stop(audioCtx.currentTime + delay + duration + 0.02);
    } catch (_) {
      // Ignore audio errors on restricted devices
    }
  }

  function sfxClick() {
    playTone(520, 0.07, "triangle");
  }

  function sfxSuccess() {
    playTone(523.25, 0.12, "triangle", 0);
    playTone(659.25, 0.12, "triangle", 0.09);
    playTone(783.99, 0.22, "triangle", 0.18);
  }

  function sfxWrong() {
    playTone(260, 0.16, "sawtooth", 0);
    playTone(210, 0.22, "sawtooth", 0.12);
  }

  function sfxFanfare() {
    playTone(523.25, 0.14, "triangle", 0);
    playTone(659.25, 0.14, "triangle", 0.1);
    playTone(783.99, 0.14, "triangle", 0.2);
    playTone(1046.5, 0.35, "triangle", 0.3);
  }

  // ---------- Confetti ----------
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchConfetti(count = 70) {
    const colors = ["#ff6b6b", "#ffd166", "#06d6a0", "#4361ee", "#9b5de5", "#ff9f1c"];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * 80,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 4.5,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10
      });
    }
    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 30);
    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rot * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cCtx.restore();
    }
    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // ---------- Stars Counter ----------
  let totalStars = 0;
  const totalStarsEl = document.getElementById("total-stars");
  const starCounterBox = totalStarsEl.closest(".star-counter");

  function addStar(amount = 1) {
    totalStars += amount;
    totalStarsEl.textContent = totalStars;
    starCounterBox.classList.remove("pop");
    void starCounterBox.offsetWidth;
    starCounterBox.classList.add("pop");
  }

  // Sound toggle button
  const soundToggle = document.getElementById("sound-toggle");
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "🔊" : "🔇";
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    if (soundEnabled) sfxClick();
  });

  // ---------- Tab Navigation ----------
  const navTabs = document.querySelectorAll(".nav-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function switchTab(tabId) {
    navTabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabId));
    tabPanels.forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${tabId}`));
    sfxClick();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navTabs.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll(".next-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.go));
  });

  // =========================================================
  // TAB 1: გაიცანი ერთეულები (Unit Details)
  // =========================================================
  const UNIT_INFO = {
    mm: {
      title: "მილიმეტრი (მმ) — პაწაწინა ზომა",
      desc: "მილიმეტრს ვიყენებთ ძალიან პატარა და თხელი საგნების გასაზომად. სახაზავზე ეს არის ორი მეზობელი პატარა ხაზის მანძილი!",
      eq: "10 მმ = 1 სმ",
      eqClass: "badge-mm",
      examples: [
        "🪙 1 ლარიანი მონეტის სისქე ≈ 2 მმ",
        "🐜 პატარა ჭიანჭველას სიგრძე ≈ 3–5 მმ",
        "✏️ ფანქრის წვერის სისქე ≈ 1–2 მმ",
        "💧 წვიმის წვეთის ზომა ≈ 2–4 მმ"
      ]
    },
    cm: {
      title: "სანტიმეტრი (სმ) — ჩვენი ყოველდღიური მეგობარი",
      desc: "სანტიმეტრით ვზომავთ რვეულში მონაკვეთებს და პატარა საგნებს. სახაზავზე დიდი ციფრები (0, 1, 2, 3...) სწორედ სანტიმეტრებს აღნიშნავს.",
      eq: "1 სმ = 10 მმ",
      eqClass: "badge-cm",
      examples: [
        "🐞 ჭიამაიას სიგრძე ≈ 1 სმ",
        "🧽 საშლელის სიგრძე ≈ 4–5 სმ",
        "🔑 გასაღების სიგრძე ≈ 6–7 სმ",
        "📏 პატარა სასკოლო სახაზავი ≈ 15–20 სმ"
      ]
    },
    dm: {
      title: "დეციმეტრი (დმ) — ათი სანტიმეტრი ერთად!",
      desc: "დეციმეტრი 10 სანტიმეტრის ტოლია. როდესაც 10 სმ გროვდება, შეგვიძლია მოკლედ ვთქვათ: 1 დეციმეტრი!",
      eq: "1 დმ = 10 სმ = 100 მმ",
      eqClass: "badge-dm",
      examples: [
        "✋ ბავშვის ხელისგულის სიგრძე ≈ 1 დმ",
        "✏️ ფანქრის სიგრძე ≈ 1–2 დმ",
        "📘 მათემატიკის წიგნის სიგანე ≈ 2 დმ",
        "📱 სმარტფონის სიმაღლე ≈ 1.5 დმ (15 სმ)"
      ]
    },
    m: {
      title: "მეტრი (მ) — დიდი საგნების საზომი",
      desc: "მეტრით ვზომავთ ოთახს, დაფას, კარს, ხეს და ადამიანის სიმაღლეს. 1 მეტრში 10 დეციმეტრი ან 100 სანტიმეტრი ეტევა!",
      eq: "1 მ = 10 დმ = 100 სმ = 1000 მმ",
      eqClass: "badge-m",
      examples: [
        "🚪 საკლასო ოთახის კარის სიგანე ≈ 1 მ",
        "🧍 მესამეკლასელის სიმაღლე ≈ 1 მ 30 სმ",
        "🏫 საკლასო დაფის სიგრძე ≈ 3–4 მ",
        "🚌 ავტობუსის სიგრძე ≈ 10–12 მ"
      ]
    }
  };

  const unitCards = document.querySelectorAll(".unit-card");
  const unitDetailEl = document.getElementById("unit-detail");

  function renderUnitDetail(unitKey) {
    const info = UNIT_INFO[unitKey];
    unitDetailEl.innerHTML = `
      <div>
        <h3>${info.title}</h3>
        <p>${info.desc}</p>
        <span class="detail-eq ${info.eqClass}">${info.eq}</span>
      </div>
      <ul class="detail-examples">
        ${info.examples.map((ex) => `<li>${ex}</li>`).join("")}
      </ul>
    `;
  }

  unitCards.forEach((card) => {
    card.addEventListener("click", () => {
      unitCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      renderUnitDetail(card.dataset.unit);
      sfxClick();
    });
  });
  renderUnitDetail("mm");

  // =========================================================
  // TAB 2: ჯადოსნური სახაზავი (Interactive Ruler)
  // =========================================================
  const rulerSvg = document.getElementById("interactive-ruler-svg");
  const rulerSlider = document.getElementById("ruler-slider");
  const measureBar = document.getElementById("measure-bar");
  const measureBarText = document.getElementById("measure-bar-text");
  const rulerItemLabel = document.getElementById("ruler-item-label");
  const roMmVal = document.getElementById("ro-mm-val");
  const roCmVal = document.getElementById("ro-cm-val");
  const roDmVal = document.getElementById("ro-dm-val");
  const rulerTip = document.getElementById("ruler-tip");
  const presetChips = document.querySelectorAll(".preset-bar .chip-btn");

  function buildInteractiveRuler() {
    const svgNS = "http://www.w3.org/2000/svg";
    const startX = 20;
    const widthPerMm = 6; // 150 mm * 6 = 900 px; viewBox width = 940
    rulerSvg.innerHTML = "";

    // Ruler body
    const bg = document.createElementNS(svgNS, "rect");
    bg.setAttribute("x", "4");
    bg.setAttribute("y", "8");
    bg.setAttribute("width", "932");
    bg.setAttribute("height", "98");
    bg.setAttribute("rx", "14");
    bg.setAttribute("fill", "#FFE08A");
    bg.setAttribute("stroke", "#2D3142");
    bg.setAttribute("stroke-width", "3.5");
    rulerSvg.appendChild(bg);

    // Highlight 1 dm zone (0 to 10 cm)
    const dmBand = document.createElementNS(svgNS, "rect");
    dmBand.setAttribute("x", String(startX));
    dmBand.setAttribute("y", "82");
    dmBand.setAttribute("width", String(100 * widthPerMm));
    dmBand.setAttribute("height", "18");
    dmBand.setAttribute("rx", "6");
    dmBand.setAttribute("fill", "rgba(247, 127, 0, 0.25)");
    rulerSvg.appendChild(dmBand);

    const dmText = document.createElementNS(svgNS, "text");
    dmText.setAttribute("x", String(startX + 50 * widthPerMm));
    dmText.setAttribute("y", "95");
    dmText.setAttribute("text-anchor", "middle");
    dmText.setAttribute("font-size", "12");
    dmText.setAttribute("font-weight", "900");
    dmText.setAttribute("fill", "#9C4D00");
    dmText.textContent = "◄─────── 1 დეციმეტრი (1 დმ = 10 სმ = 100 მმ) ───────►";
    rulerSvg.appendChild(dmText);

    // Ticks 0..150 mm
    for (let mm = 0; mm <= 150; mm++) {
      const x = startX + mm * widthPerMm;
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0 && !isCm;
      const len = isCm ? 38 : isHalf ? 26 : 16;

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", String(x));
      line.setAttribute("y1", "10");
      line.setAttribute("x2", String(x));
      line.setAttribute("y2", String(10 + len));
      line.setAttribute("stroke", isCm ? "#2D3142" : isHalf ? "#4a4e69" : "#6c7288");
      line.setAttribute("stroke-width", isCm ? "3" : isHalf ? "2.2" : "1.4");
      rulerSvg.appendChild(line);

      if (isCm) {
        const cm = mm / 10;
        const txt = document.createElementNS(svgNS, "text");
        txt.setAttribute("x", String(x));
        txt.setAttribute("y", "70");
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("font-size", cm === 10 ? "22" : "20");
        txt.setAttribute("font-weight", "900");
        txt.setAttribute("fill", cm === 10 ? "#C46200" : "#2D3142");
        txt.textContent = String(cm);
        rulerSvg.appendChild(txt);
      }
    }

    // Dynamic pointer line showing exact end of the measured length
    const pointer = document.createElementNS(svgNS, "line");
    pointer.setAttribute("id", "ruler-pointer-line");
    pointer.setAttribute("x1", String(startX + 10 * widthPerMm));
    pointer.setAttribute("y1", "4");
    pointer.setAttribute("x2", String(startX + 10 * widthPerMm));
    pointer.setAttribute("y2", "78");
    pointer.setAttribute("stroke", "#e63956");
    pointer.setAttribute("stroke-width", "3.5");
    pointer.setAttribute("stroke-linecap", "round");
    rulerSvg.appendChild(pointer);
  }
  buildInteractiveRuler();

  function formatCleanCm(mm) {
    const cm = Math.floor(mm / 10);
    const rem = mm % 10;
    if (rem === 0) return `${cm} სმ`;
    return `${cm} სმ ${rem} მმ`;
  }

  function updateRuler(mmValue, customLabel = null) {
    const mm = Math.max(1, Math.min(150, Number(mmValue)));
    rulerSlider.value = String(mm);

    const pct = (mm / 150) * 100;
    measureBar.style.width = `${pct}%`;
    measureBar.classList.toggle("narrow", mm < 22);

    const pointer = document.getElementById("ruler-pointer-line");
    if (pointer) {
      const px = 20 + mm * 6;
      pointer.setAttribute("x1", String(px));
      pointer.setAttribute("x2", String(px));
    }

    const cm = Math.floor(mm / 10);
    const remMm = mm % 10;
    const dm = Math.floor(mm / 100);
    const remCmAfterDm = Math.floor((mm % 100) / 10);

    measureBarText.textContent = mm < 10 ? `${mm} მმ` : formatCleanCm(mm);
    roMmVal.textContent = `${mm} მმ`;
    roCmVal.textContent = formatCleanCm(mm);

    if (remMm === 0) {
      roDmVal.textContent = `${dm} დმ ${remCmAfterDm} სმ`;
    } else {
      roDmVal.textContent = `${dm} დმ ${remCmAfterDm} სმ ${remMm} მმ`;
    }

    if (customLabel) {
      rulerItemLabel.textContent = customLabel;
    } else {
      rulerItemLabel.textContent = `📐 არჩეული სიგრძე: ${mm} მმ`;
    }

    if (mm === 10) {
      rulerTip.innerHTML = "ზუსტად <strong>1 სმ = 10 მმ</strong>! დაითვალე 10 პატარა ხაზი 0-დან 1-მდე.";
    } else if (mm === 100) {
      rulerTip.innerHTML = "ვაუ! <strong>100 მმ = 10 სმ = 1 დმ</strong>! ეს ზუსტად 1 დეციმეტრია!";
    } else if (mm < 10) {
      rulerTip.innerHTML = `ეს <strong>1 სმ-ზე ნაკლებია</strong> (${mm} მმ). პატარა სიგრძეებისთვის მილიმეტრს ვიყენებთ!`;
    } else if (mm > 100) {
      rulerTip.innerHTML = `აქ უკვე <strong>1 დეციმეტრზე მეტია</strong>! 10 სმ ცალკე გამოვყოთ: ${dm} დმ ${remCmAfterDm} სმ${remMm ? " " + remMm + " მმ" : ""}.`;
    } else {
      rulerTip.innerHTML = `ყოველ სანტიმეტრში <strong>10 მმ</strong>-ია, ამიტომ <strong>${formatCleanCm(mm)} = ${mm} მმ</strong>!`;
    }
  }

  rulerSlider.addEventListener("input", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    updateRuler(rulerSlider.value);
  });

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      presetChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      updateRuler(Number(chip.dataset.len), chip.dataset.item);
      sfxClick();
    });
  });

  document.getElementById("ruler-minus").addEventListener("click", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    updateRuler(Number(rulerSlider.value) - 1);
    sfxClick();
  });
  document.getElementById("ruler-plus").addEventListener("click", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    updateRuler(Number(rulerSlider.value) + 1);
    sfxClick();
  });
  document.getElementById("ruler-minus-cm").addEventListener("click", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    updateRuler(Number(rulerSlider.value) - 10);
    sfxClick();
  });
  document.getElementById("ruler-plus-cm").addEventListener("click", () => {
    presetChips.forEach((c) => c.classList.remove("active"));
    updateRuler(Number(rulerSlider.value) + 10);
    sfxClick();
  });

  updateRuler(10, "🐞 ჭიამაია");

  // =========================================================
  // TAB 3: გადაყვანის ლაბორატორია (Converter)
  // =========================================================
  const convInput = document.getElementById("conv-number");
  const convUnitBtns = document.querySelectorAll(".ut-btn");
  let convUnit = "dm";

  const FACTOR_TO_MM = { mm: 1, cm: 10, dm: 100, m: 1000 };
  const UNIT_LABEL = { mm: "მმ", cm: "სმ", dm: "დმ", m: "მ" };

  function fmtNum(n) {
    if (Number.isInteger(n)) return String(n);
    return Number(n.toFixed(4)).toString();
  }

  function explainStep(val, fromUnit, toUnit) {
    if (fromUnit === toUnit) return "საწყისი ერთეულია";
    const ratio = FACTOR_TO_MM[fromUnit] / FACTOR_TO_MM[toUnit];
    if (ratio > 1) {
      return `${val} × ${ratio} = ${fmtNum(val * ratio)}`;
    }
    const div = Math.round(1 / ratio);
    return `${val} ÷ ${div} = ${fmtNum(val / div)}`;
  }

  function updateConverter() {
    let val = parseFloat(convInput.value);
    if (Number.isNaN(val) || val < 1) val = 1;
    if (val > 5000) val = 5000;

    const mmTotal = Math.round(val * FACTOR_TO_MM[convUnit]);
    const cmTotal = mmTotal / 10;
    const dmTotal = mmTotal / 100;
    const mTotal = mmTotal / 1000;

    document.getElementById("res-mm").textContent = `${fmtNum(mmTotal)} მმ`;
    document.getElementById("res-cm").textContent = `${fmtNum(cmTotal)} სმ`;
    document.getElementById("res-dm").textContent = `${fmtNum(dmTotal)} დმ`;
    document.getElementById("res-m").textContent = `${fmtNum(mTotal)} მ`;

    document.getElementById("why-mm").textContent = explainStep(val, convUnit, "mm");
    document.getElementById("why-cm").textContent = explainStep(val, convUnit, "cm");
    document.getElementById("why-dm").textContent = explainStep(val, convUnit, "dm");
    document.getElementById("why-m").textContent = explainStep(val, convUnit, "m");

    // Friendly mixed Georgian notation (m, dm, cm, mm)
    const parts = [];
    const mPart = Math.floor(mmTotal / 1000);
    const dmPart = Math.floor((mmTotal % 1000) / 100);
    const cmPart = Math.floor((mmTotal % 100) / 10);
    const mmPart = mmTotal % 10;
    if (mPart) parts.push(`${mPart} მ`);
    if (dmPart) parts.push(`${dmPart} დმ`);
    if (cmPart) parts.push(`${cmPart} სმ`);
    if (mmPart) parts.push(`${mmPart} მმ`);

    const breakdownText = parts.length ? parts.join(" ") : "0 მმ";
    document.getElementById("conv-breakdown").innerHTML =
      `<strong>🧩 შედგენილი ჩანაწერი:</strong> <span>${val} ${UNIT_LABEL[convUnit]} = ${breakdownText}</span>`;
  }

  convInput.addEventListener("input", updateConverter);

  document.getElementById("conv-inc").addEventListener("click", () => {
    convInput.value = String(Math.min(5000, (parseInt(convInput.value, 10) || 0) + 1));
    updateConverter();
    sfxClick();
  });

  document.getElementById("conv-dec").addEventListener("click", () => {
    convInput.value = String(Math.max(1, (parseInt(convInput.value, 10) || 2) - 1));
    updateConverter();
    sfxClick();
  });

  convUnitBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      convUnitBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      convUnit = btn.dataset.cu;
      updateConverter();
      sfxClick();
    });
  });

  document.querySelectorAll(".conv-preset").forEach((chip) => {
    chip.addEventListener("click", () => {
      convInput.value = chip.dataset.val;
      convUnit = chip.dataset.u;
      convUnitBtns.forEach((b) => b.classList.toggle("active", b.dataset.cu === convUnit));
      updateConverter();
      sfxClick();
    });
  });

  document.getElementById("print-btn").addEventListener("click", () => {
    window.print();
  });

  updateConverter();

  // =========================================================
  // TAB 4: თამაშები (Mini-Games)
  // =========================================================
  const gameTabs = document.querySelectorAll(".game-tab");
  const gamePanels = document.querySelectorAll(".game-panel");

  gameTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      gameTabs.forEach((t) => t.classList.remove("active"));
      gamePanels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`game-${tab.dataset.game}`).classList.add("active");
      sfxClick();
    });
  });

  // ---------- Game 1: Measure with Ruler ----------
  const gameRulerSvg = document.getElementById("game-ruler-svg");
  const gmItemName = document.getElementById("gm-item-name");
  const gmOptions = document.getElementById("gm-options");
  const gmFeedback = document.getElementById("gm-feedback");
  const gmNext = document.getElementById("gm-next");
  const diffBtns = document.querySelectorAll(".diff-btn");

  const MEASURE_ITEMS = [
    { name: "🖍️ ფერადი ფანქარი", type: "crayon", color: "#ff6b6b" },
    { name: "🍫 შოკოლადის ფილა", type: "choco", color: "#7f4f24" },
    { name: "🩹 საშლელი", type: "eraser", color: "#ff8fab" },
    { name: "🌿 მწვანე ფოთოლი", type: "bar", color: "#06a77d" },
    { name: "🎀 ლენტი", type: "ribbon", color: "#5e60ce" },
    { name: "✏️ ყვითელი ფანქარი", type: "pencil", color: "#ffd166" }
  ];

  let measureDiff = "easy";
  let currentMeasure = null;

  diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      diffBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      measureDiff = btn.dataset.diff;
      sfxClick();
      loadMeasureRound();
    });
  });

  function drawGameRuler(startCm, lenCm, item) {
    const svgNS = "http://www.w3.org/2000/svg";
    gameRulerSvg.innerHTML = "";
    const leftPad = 40;
    const cmPx = 60; // 12 cm * 60 = 720 px; viewBox = 820

    const endCm = startCm + lenCm;
    const x1 = leftPad + startCm * cmPx;
    const w = lenCm * cmPx;

    // Guide dashed lines down to ruler ticks
    [x1, x1 + w].forEach((gx) => {
      const guide = document.createElementNS(svgNS, "line");
      guide.setAttribute("x1", String(gx));
      guide.setAttribute("y1", "18");
      guide.setAttribute("x2", String(gx));
      guide.setAttribute("y2", "72");
      guide.setAttribute("stroke", "#e63956");
      guide.setAttribute("stroke-width", "2.5");
      guide.setAttribute("stroke-dasharray", "5,4");
      gameRulerSvg.appendChild(guide);
    });

    // Draw item shape
    if (item.type === "crayon" || item.type === "pencil") {
      const tipW = Math.min(28, w * 0.28);
      const body = document.createElementNS(svgNS, "rect");
      body.setAttribute("x", String(x1));
      body.setAttribute("y", "22");
      body.setAttribute("width", String(w - tipW));
      body.setAttribute("height", "30");
      body.setAttribute("rx", "4");
      body.setAttribute("fill", item.color);
      body.setAttribute("stroke", "#2D3142");
      body.setAttribute("stroke-width", "3");
      gameRulerSvg.appendChild(body);

      const tip = document.createElementNS(svgNS, "polygon");
      tip.setAttribute("points", `${x1 + w - tipW},22 ${x1 + w},37 ${x1 + w - tipW},52`);
      tip.setAttribute("fill", "#FDE4CF");
      tip.setAttribute("stroke", "#2D3142");
      tip.setAttribute("stroke-width", "3");
      tip.setAttribute("stroke-linejoin", "round");
      gameRulerSvg.appendChild(tip);

      const lead = document.createElementNS(svgNS, "polygon");
      lead.setAttribute("points", `${x1 + w - tipW * 0.35},31.8 ${x1 + w},37 ${x1 + w - tipW * 0.35},42.2`);
      lead.setAttribute("fill", "#2D3142");
      gameRulerSvg.appendChild(lead);
    } else if (item.type === "choco") {
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", String(x1));
      rect.setAttribute("y", "18");
      rect.setAttribute("width", String(w));
      rect.setAttribute("height", "38");
      rect.setAttribute("rx", "6");
      rect.setAttribute("fill", item.color);
      rect.setAttribute("stroke", "#2D3142");
      rect.setAttribute("stroke-width", "3");
      gameRulerSvg.appendChild(rect);
      for (let i = 1; i < lenCm; i++) {
        const div = document.createElementNS(svgNS, "line");
        div.setAttribute("x1", String(x1 + i * cmPx));
        div.setAttribute("y1", "20");
        div.setAttribute("x2", String(x1 + i * cmPx));
        div.setAttribute("y2", "54");
        div.setAttribute("stroke", "#582f0e");
        div.setAttribute("stroke-width", "2.5");
        gameRulerSvg.appendChild(div);
      }
    } else {
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", String(x1));
      rect.setAttribute("y", "20");
      rect.setAttribute("width", String(w));
      rect.setAttribute("height", "34");
      rect.setAttribute("rx", item.type === "ribbon" ? "4" : "10");
      rect.setAttribute("fill", item.color);
      rect.setAttribute("stroke", "#2D3142");
      rect.setAttribute("stroke-width", "3");
      gameRulerSvg.appendChild(rect);

      if (item.type === "eraser") {
        const sleeve = document.createElementNS(svgNS, "rect");
        sleeve.setAttribute("x", String(x1 + w * 0.45));
        sleeve.setAttribute("y", "20");
        sleeve.setAttribute("width", String(w * 0.55));
        sleeve.setAttribute("height", "34");
        sleeve.setAttribute("rx", "8");
        sleeve.setAttribute("fill", "#4EA8DE");
        sleeve.setAttribute("stroke", "#2D3142");
        sleeve.setAttribute("stroke-width", "3");
        gameRulerSvg.appendChild(sleeve);
      }
    }

    // Ruler body (0..12 cm)
    const rBg = document.createElementNS(svgNS, "rect");
    rBg.setAttribute("x", "18");
    rBg.setAttribute("y", "72");
    rBg.setAttribute("width", "764");
    rBg.setAttribute("height", "70");
    rBg.setAttribute("rx", "12");
    rBg.setAttribute("fill", "#FFE08A");
    rBg.setAttribute("stroke", "#2D3142");
    rBg.setAttribute("stroke-width", "3.5");
    gameRulerSvg.appendChild(rBg);

    for (let mm = 0; mm <= 120; mm++) {
      const x = leftPad + mm * (cmPx / 10);
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0 && !isCm;
      if (!isCm && !isHalf && mm % 2 !== 0) continue; // keep small ticks super crisp
      const h = isCm ? 30 : isHalf ? 20 : 12;

      const tick = document.createElementNS(svgNS, "line");
      tick.setAttribute("x1", String(x));
      tick.setAttribute("y1", "74");
      tick.setAttribute("x2", String(x));
      tick.setAttribute("y2", String(74 + h));
      tick.setAttribute("stroke", "#2D3142");
      tick.setAttribute("stroke-width", isCm ? "3" : isHalf ? "2" : "1.2");
      gameRulerSvg.appendChild(tick);

      if (isCm) {
        const num = mm / 10;
        const txt = document.createElementNS(svgNS, "text");
        txt.setAttribute("x", String(x));
        txt.setAttribute("y", "126");
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("font-size", "20");
        txt.setAttribute("font-weight", "900");
        txt.setAttribute("fill", num === startCm || num === endCm ? "#D63353" : "#2D3142");
        txt.textContent = String(num);
        gameRulerSvg.appendChild(txt);
      }
    }
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadMeasureRound() {
    gmFeedback.className = "feedback-box";
    gmFeedback.textContent = "";
    gmNext.hidden = true;

    const item = MEASURE_ITEMS[Math.floor(Math.random() * MEASURE_ITEMS.length)];
    const startCm = measureDiff === "easy" ? 0 : 1 + Math.floor(Math.random() * 4);
    const maxLen = Math.min(9, 12 - startCm);
    const lenCm = 2 + Math.floor(Math.random() * Math.max(2, maxLen - 2));
    const askMm = Math.random() < 0.35;

    currentMeasure = { startCm, lenCm, askMm, item };
    drawGameRuler(startCm, lenCm, item);

    gmItemName.textContent = `${item.name} — იპოვე სიგრძე ${askMm ? "მილიმეტრებში (მმ)" : "სანტიმეტრებში (სმ)"}!`;

    const correctVal = askMm ? lenCm * 10 : lenCm;
    const unitText = askMm ? "მმ" : "სმ";
    const optsSet = new Set([correctVal]);

    // Include clever distractor for "hard" mode (endCm)
    if (startCm > 0) {
      optsSet.add(askMm ? (startCm + lenCm) * 10 : startCm + lenCm);
    }
    while (optsSet.size < 4) {
      const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)) * (askMm ? 10 : 1);
      const candidate = correctVal + delta;
      if (candidate > 0 && candidate <= (askMm ? 120 : 12)) {
        optsSet.add(candidate);
      }
    }

    const options = shuffle([...optsSet]);
    gmOptions.innerHTML = "";
    options.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.textContent = `${val} ${unitText}`;
      btn.addEventListener("click", () => checkMeasureAnswer(val, correctVal, unitText, btn));
      gmOptions.appendChild(btn);
    });
  }

  function checkMeasureAnswer(chosen, correct, unitText, clickedBtn) {
    const allBtns = gmOptions.querySelectorAll(".opt-btn");
    allBtns.forEach((b) => (b.disabled = true));

    const { startCm, lenCm, askMm } = currentMeasure;
    const endCm = startCm + lenCm;
    const explain =
      startCm === 0
        ? `საგანი იწყება 0-დან და მთავრდება ${endCm}-ზე, ანუ ${lenCm} სმ = ${lenCm * 10} მმ.`
        : `გამოაკელი: ${endCm} − ${startCm} = ${lenCm} სმ${askMm ? ` = ${lenCm * 10} მმ` : ""}!`;

    if (chosen === correct) {
      clickedBtn.classList.add("correct");
      gmFeedback.className = "feedback-box ok";
      gmFeedback.textContent = `🎉 ყოჩაღ! სწორია: ${correct} ${unitText}. ${explain}`;
      addStar(1);
      sfxSuccess();
    } else {
      clickedBtn.classList.add("wrong");
      allBtns.forEach((b) => {
        if (b.textContent === `${correct} ${unitText}`) b.classList.add("correct");
      });
      gmFeedback.className = "feedback-box bad";
      gmFeedback.textContent = `არაუშავს! სწორი პასუხია ${correct} ${unitText}. ${explain}`;
      sfxWrong();
    }
    gmNext.hidden = false;
  }

  gmNext.addEventListener("click", () => {
    sfxClick();
    loadMeasureRound();
  });
  loadMeasureRound();

  // ---------- Game 2: Choose the Right Unit ----------
  const CHOOSE_QUESTIONS = [
    { emoji: "🏫", prompt: "საკლასო ოთახის სიგრძე", hint: "ეს ძალიან დიდი მანძილია!", ans: "m", why: "ოთახის სიგრძე რამდენიმე მეტრია!" },
    { emoji: "🐜", prompt: "პატარა ჭიანჭველის სიგრძე", hint: "ის თითქმის წერტილივით პატარაა!", ans: "mm", why: "ჭიანჭველა ძალიან პატარაა — დაახლოებით 3–5 მმ." },
    { emoji: "🐞", prompt: "ჭიამაიას სიგრძე", hint: "დაახლოებით შენი ნეკა თითის სიგანეა.", ans: "cm", why: "ჭიამაია დაახლოებით 1 სმ-ია!" },
    { emoji: "🪙", prompt: "მონეტის სისქე", hint: "ძალიან თხელი საგანია!", ans: "mm", why: "მონეტის სისქე დაახლოებით 2 მმ-ია." },
    { emoji: "🌳", prompt: "მაღალი ხის სიმაღლე", hint: "სახლსაც კი სჯობია სიმაღლით!", ans: "m", why: "ხის სიმაღლეს მეტრებით (მ) ვზომავთ." },
    { emoji: "✏️", prompt: "ახალი ფანქრის სიგრძე", hint: "დაახლოებით 10 სანტიმეტრი და ცოტა მეტი...", ans: "dm", why: "ფანქრის სიგრძე დაახლოებით 1–2 დეციმეტრია (10–18 სმ)." },
    { emoji: "🧽", prompt: "პატარა საშლელის სიგრძე", hint: "სახაზავზე 3-დან 5-მდე იქნება.", ans: "cm", why: "საშლელი პატარაა, სანტიმეტრებით (სმ) ვზომავთ." },
    { emoji: "🦒", prompt: "ჟირაფის სიმაღლე", hint: "ზოოპარკში ყველაზე მაღალი ცხოველია!", ans: "m", why: "ჟირაფი დაახლოებით 5 მეტრი სიმაღლისაა!" }
  ];

  let gcIndex = 0;
  const gcEmoji = document.getElementById("gc-emoji");
  const gcPrompt = document.getElementById("gc-prompt");
  const gcHint = document.getElementById("gc-hint");
  const gcProgress = document.getElementById("gc-progress");
  const gcFeedback = document.getElementById("gc-feedback");
  const gcNext = document.getElementById("gc-next");
  const gcBtns = document.querySelectorAll(".unit-choice-btn");

  function loadChooseQuestion() {
    const q = CHOOSE_QUESTIONS[gcIndex];
    gcProgress.textContent = `${gcIndex + 1} / ${CHOOSE_QUESTIONS.length}`;
    gcEmoji.textContent = q.emoji;
    gcPrompt.textContent = q.prompt;
    gcHint.textContent = q.hint;
    gcFeedback.className = "feedback-box";
    gcFeedback.textContent = "";
    gcNext.hidden = true;
    gcBtns.forEach((b) => {
      b.disabled = false;
      b.classList.remove("correct", "wrong");
    });
  }

  gcBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = CHOOSE_QUESTIONS[gcIndex];
      const choice = btn.dataset.choice;
      gcBtns.forEach((b) => (b.disabled = true));

      if (choice === q.ans) {
        btn.classList.add("correct");
        gcFeedback.className = "feedback-box ok";
        gcFeedback.textContent = `⭐ ზუსტად! ${q.why}`;
        addStar(1);
        sfxSuccess();
      } else {
        btn.classList.add("wrong");
        gcBtns.forEach((b) => {
          if (b.dataset.choice === q.ans) b.classList.add("correct");
        });
        gcFeedback.className = "feedback-box bad";
        gcFeedback.textContent = `არაუშავს! უკეთესია ${UNIT_LABEL[q.ans]}. ${q.why}`;
        sfxWrong();
      }
      gcNext.textContent =
        gcIndex < CHOOSE_QUESTIONS.length - 1 ? "შემდეგი →" : "თავიდან თამაში 🔄";
      gcNext.hidden = false;
    });
  });

  gcNext.addEventListener("click", () => {
    gcIndex = (gcIndex + 1) % CHOOSE_QUESTIONS.length;
    sfxClick();
    loadChooseQuestion();
  });

  loadChooseQuestion();

  // =========================================================
  // TAB 5: ვიქტორინა (10-Question Quiz)
  // =========================================================
  const QUIZ_BANK = [
    {
      cat: "გადაყვანა",
      q: "რამდენი მილიმეტრია 1 სანტიმეტრი?",
      options: ["5 მმ", "10 მმ", "100 მმ", "1000 მმ"],
      ans: 1,
      explain: "1 სმ = 10 მმ!"
    },
    {
      cat: "გადაყვანა",
      q: "რამდენი სანტიმეტრია 3 დეციმეტრი?",
      options: ["3 სმ", "13 სმ", "30 სმ", "300 სმ"],
      ans: 2,
      explain: "1 დმ = 10 სმ, ამიტომ 3 დმ = 3 × 10 = 30 სმ."
    },
    {
      cat: "გადაყვანა",
      q: "რამდენი სანტიმეტრია 1 მეტრი?",
      options: ["10 სმ", "50 სმ", "100 სმ", "1000 სმ"],
      ans: 2,
      explain: "1 მ = 10 დმ = 100 სმ!"
    },
    {
      cat: "შედარება",
      q: "რომელი ნიშანი ჩავწეროთ უჯრაში?",
      visual: `<div class="compare-box"><span>2 დმ</span><span class="compare-blank">?</span><span>18 სმ</span></div>`,
      options: [">", "<", "="],
      ans: 0,
      explain: "2 დმ = 20 სმ. 20 სმ მეტია 18 სმ-ზე (20 > 18)!"
    },
    {
      cat: "შედარება",
      q: "რომელი ნიშანი ჩავწეროთ უჯრაში?",
      visual: `<div class="compare-box"><span>40 მმ</span><span class="compare-blank">?</span><span>4 სმ</span></div>`,
      options: [">", "<", "="],
      ans: 2,
      explain: "4 სმ = 40 მმ, ამიტომ ისინი ტოლია (=)!"
    },
    {
      cat: "შედგენილი ერთეული",
      q: "ნინომ გაზომა ლენტი: 2 დმ 5 სმ. რამდენი სანტიმეტრია ლენტი?",
      options: ["7 სმ", "20 სმ", "25 სმ", "205 სმ"],
      ans: 2,
      explain: "2 დმ = 20 სმ, დავუმატოთ 5 სმ = 25 სმ!"
    },
    {
      cat: "გადაყვანა",
      q: "რამდენი დეციმეტრია 1 მეტრი?",
      options: ["10 დმ", "100 დმ", "5 დმ", "1000 დმ"],
      ans: 0,
      explain: "1 მ = 10 დმ!"
    },
    {
      cat: "ამოცანა",
      q: "კუმ ჯერ გაიარა 6 სმ, მერე კიდევ 4 სმ. რამდენი დეციმეტრი გაიარა სულ?",
      options: ["1 დმ", "10 დმ", "2 დმ", "100 დმ"],
      ans: 0,
      explain: "6 სმ + 4 სმ = 10 სმ, ხოლო 10 სმ = 1 დმ!"
    },
    {
      cat: "ყველაზე პატარა",
      q: "რომელი სიგრძის ერთეულია ყველაზე პატარა?",
      options: ["მეტრი (მ)", "დეციმეტრი (დმ)", "სანტიმეტრი (სმ)", "მილიმეტრი (მმ)"],
      ans: 3,
      explain: "მილიმეტრი (მმ) ყველაზე პატარა ერთეულია!"
    },
    {
      cat: "ამოცანა",
      q: "კალმის სიგრძე 14 სმ-ია, საშლელისა — 4 სმ. რამდენით გრძელია კალამი საშლელზე?",
      options: ["10 სმ (1 დმ)", "18 სმ", "10 მმ", "4 დმ"],
      ans: 0,
      explain: "14 სმ − 4 სმ = 10 სმ, რაც ზუსტად 1 დმ-ია!"
    }
  ];

  let quizQuestions = [];
  let qIdx = 0;
  let qScore = 0;

  const quizActiveEl = document.getElementById("quiz-active");
  const quizResultEl = document.getElementById("quiz-result");
  const quizCounter = document.getElementById("quiz-counter");
  const quizProgressBar = document.getElementById("quiz-progress-bar");
  const quizScorePill = document.getElementById("quiz-score-pill");
  const quizCategory = document.getElementById("quiz-category");
  const quizQuestion = document.getElementById("quiz-question");
  const quizVisual = document.getElementById("quiz-visual");
  const quizOptions = document.getElementById("quiz-options");
  const quizFeedback = document.getElementById("quiz-feedback");
  const quizNext = document.getElementById("quiz-next");

  function startQuiz() {
    quizQuestions = shuffle(QUIZ_BANK);
    qIdx = 0;
    qScore = 0;
    quizActiveEl.hidden = false;
    quizResultEl.hidden = true;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = quizQuestions[qIdx];
    const total = quizQuestions.length;
    quizCounter.textContent = `კითხვა ${qIdx + 1} / ${total}`;
    quizProgressBar.style.width = `${((qIdx + 1) / total) * 100}%`;
    quizScorePill.textContent = `ქულა: ${qScore}`;
    quizCategory.textContent = q.cat;
    quizQuestion.textContent = q.q;
    quizVisual.innerHTML = q.visual || "";
    quizFeedback.className = "feedback-box";
    quizFeedback.textContent = "";
    quizNext.hidden = true;

    quizOptions.innerHTML = "";
    q.options.forEach((optText, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.textContent = optText;
      btn.addEventListener("click", () => handleQuizAnswer(i, btn));
      quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIdx, clickedBtn) {
    const q = quizQuestions[qIdx];
    const allBtns = quizOptions.querySelectorAll(".opt-btn");
    allBtns.forEach((b) => (b.disabled = true));

    if (selectedIdx === q.ans) {
      qScore++;
      clickedBtn.classList.add("correct");
      quizScorePill.textContent = `ქულა: ${qScore}`;
      quizFeedback.className = "feedback-box ok";
      quizFeedback.textContent = `🎉 სწორია! ${q.explain}`;
      addStar(1);
      sfxSuccess();
    } else {
      clickedBtn.classList.add("wrong");
      allBtns[q.ans].classList.add("correct");
      quizFeedback.className = "feedback-box bad";
      quizFeedback.textContent = `სწორი პასუხია „${q.options[q.ans]}“. ${q.explain}`;
      sfxWrong();
    }

    quizNext.textContent =
      qIdx < quizQuestions.length - 1 ? "შემდეგი კითხვა →" : "შედეგის ნახვა 🏆";
    quizNext.hidden = false;
  }

  function showQuizResult() {
    quizActiveEl.hidden = true;
    quizResultEl.hidden = false;
    const total = quizQuestions.length;
    const trophy = document.getElementById("result-trophy");
    const title = document.getElementById("result-title");
    const text = document.getElementById("result-text");
    const stars = document.getElementById("result-stars");

    if (qScore >= 9) {
      trophy.textContent = "🏆";
      title.textContent = "ბრავო! სიგრძის ნამდვილი ოსტატი ხარ!";
      text.textContent = `შენ ${total}-დან ${qScore} კითხვას სწორად უპასუხე!`;
      stars.textContent = "⭐⭐⭐⭐⭐";
      launchConfetti(110);
      sfxFanfare();
    } else if (qScore >= 6) {
      trophy.textContent = "🥇";
      title.textContent = "ყოჩაღ! ძალიან კარგი შედეგია!";
      text.textContent = `შენ ${total}-დან ${qScore} კითხვას სწორად უპასუხე. ცოტაც და 10-ვე სწორი გექნება!`;
      stars.textContent = "⭐⭐⭐⭐";
      launchConfetti(60);
      sfxFanfare();
    } else {
      trophy.textContent = "💪";
      title.textContent = "კარგი მცდელობაა! კიდევ სცადე!";
      text.textContent = `შენ ${total}-დან ${qScore} კითხვას უპასუხე სწორად. გადახედე „სახაზავს“ და ისევ სცადე!`;
      stars.textContent = "⭐⭐⭐";
      sfxClick();
    }
  }

  quizNext.addEventListener("click", () => {
    if (qIdx < quizQuestions.length - 1) {
      qIdx++;
      sfxClick();
      renderQuizQuestion();
    } else {
      showQuizResult();
    }
  });

  document.getElementById("quiz-restart").addEventListener("click", () => {
    sfxClick();
    startQuiz();
  });

  startQuiz();
})();
