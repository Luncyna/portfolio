const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const roles = ["CS Student", "Web Developer", "UI Designer"];
let roleIndex = 0;
let introSeen = reduced;
try {
  introSeen ||= sessionStorage.getItem("la-v2-intro") === "1";
  sessionStorage.setItem("la-v2-intro", "1");
} catch {}
if (introSeen) $("#intro").hidden = true;
const start = performance.now();
function count(t) {
  const v = Math.min(1, Math.max(0, (t - start) / 720));
  $("#intro b").textContent = String(Math.round(v * 100)).padStart(3, "0");
  $("#intro i").textContent = tr(
    v < 0.35 ? "Design" : v < 0.71 ? "Develop" : "Inspire",
  );
  if (v < 1) requestAnimationFrame(count);
}
requestAnimationFrame(count);
if (!reduced) {
  $(".stage").animate(
    [
      { opacity: 0, transform: "translateY(27px)", filter: "blur(8px)" },
      { opacity: 1, transform: "none", filter: "none" },
    ],
    { duration: 520, delay: introSeen ? 0 : 780, fill: "backwards" },
  );
  setInterval(() => {
    const role = $("#role");
    roleIndex = (roleIndex + 1) % roles.length;
    role.textContent = tr(roles[roleIndex]);
    role.animate(
      [
        { opacity: 0, filter: "blur(5px)", transform: "translateY(5px)" },
        { opacity: 1, filter: "none", transform: "none" },
      ],
      { duration: 520 },
    );
  }, 3600);
}

// Re-arm each block only after it has completely left the viewport.
let revealObserver, exitObserver;
if (!reduced && "IntersectionObserver" in window && Element.prototype.animate) {
  const activeReveals = new WeakMap();
  exitObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) continue;
      observer.unobserve(target);
      activeReveals.get(target)?.cancel();
      activeReveals.delete(target);
      target.classList.add("reveal-pending");
      revealObserver.observe(target);
    }
  });
  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      let delay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        exitObserver.observe(target);
        target.classList.remove("reveal-pending");
        if (target.matches(":focus-within")) continue;
        const animation = target.animate(
          [
            { opacity: 0, translate: "0 32px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            duration: 620,
            delay,
            easing: "cubic-bezier(.2,.7,.2,1)",
            fill: "backwards",
          },
        );
        activeReveals.set(target, animation);
        delay = Math.min(delay + 65, 195);
      }
    },
    // Leave room for the 32px rise without triggering another exit.
    { rootMargin: "-12px 0px -36px 0px" },
  );
}
function watchReveals(selector) {
  if (!revealObserver) return;
  for (const item of all(selector)) {
    const rect = item.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) {
      exitObserver.observe(item);
    } else {
      item.classList.add("reveal-pending");
      revealObserver.observe(item);
    }
  }
}

const bar = $("header");
const star = $(".mark");
const navControls = [$("#links"), $("#menu")];
let navMotion = [];
star.addEventListener("click", () => {
  menu(false);
  setCompact(!bar.classList.contains("compact"));
});
function setCompact(compact) {
  const before = bar.getBoundingClientRect();
  bar.classList.toggle("compact", compact);
  for (const control of navControls) control.inert = compact;
  star.setAttribute("aria-expanded", String(!compact));
  star.setAttribute(
    "aria-label",
    tr(compact ? "Expand navigation" : "Collapse navigation"),
  );
  if (reduced || !bar.animate) return;
  // Reverse both animations together if the star is clicked again.
  if (navMotion[0]?.playState === "running") {
    for (const animation of navMotion) animation.reverse();
    return;
  }
  const after = bar.getBoundingClientRect();
  const expanded = compact ? before : after;
  const collapsed = compact ? after : before;
  const size = ({ width, height }) => ({
    width: width + "px",
    height: height + "px",
  });
  const timing = { duration: 480, direction: compact ? "normal" : "reverse" };
  const slide = bar.animate(
    [
      size(expanded),
      { ...size(expanded), offset: 0.12, easing: "cubic-bezier(.5,0,.24,1)" },
      size(collapsed),
    ],
    timing,
  );
  const menuRise = [
    { opacity: 1, translate: "0 0", easing: "ease-in" },
    { opacity: 0, translate: "0 12px", offset: 0.4 },
    { opacity: 0, translate: "0 12px" },
  ];
  navMotion = [slide, ...navControls.map((item) => item.animate(menuRise, timing))];
  slide.onfinish = () => {
    if (navMotion[0] === slide) navMotion = [];
  };
}
function menu(open) {
  $("header").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
  $("#menu").textContent = open ? tr("Close ×") : "Menu ☰";
}
$("#menu").onclick = () => menu(!$("header").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
function updateNav() {
  const current = all("main section,footer")
    .filter((e) => e.getBoundingClientRect().top < innerHeight * 0.32)
    .pop();
  all("nav a").forEach((a) =>
    a.classList.toggle("active", a.hash === "#" + current?.id),
  );
}
window.addEventListener("scroll", updateNav, { passive: true });
updateNav();
const bg = $("#matrix"),
  ctx = bg.getContext("2d");
let dots = [];
const spotlight = { x: 0, y: 0, strength: 0 };
function layout() {
  const w = bg.clientWidth,
    h = bg.clientHeight,
    d = Math.min(devicePixelRatio, 2);
  bg.width = w * d;
  bg.height = h * d;
  ctx.scale(d, d);
  dots = [];
  for (let y = 0; y < h; y += 18)
    for (let x = 4; x < w; x += 15)
      if (Math.random() > 0.22)
        dots.push({
          x,
          y,
          char: "01+.:*<>#"[Math.floor(Math.random() * 9)],
          v: Math.random() ** 3,
          phase: Math.random() * 6.28,
        });
  draw();
}
function draw(full = true) {
  if (full) {
    ctx.clearRect(0, 0, bg.width, bg.height);
    ctx.font = "10px monospace";
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--fg");
  }
  const t = performance.now() / 1050;
  for (const p of dots) {
    const nearness =
      Math.max(
        0,
        1 - ((p.x - spotlight.x) ** 2 + (p.y - spotlight.y) ** 2) / 12500,
      ) * spotlight.strength;
    if (full) {
      p.alpha = 0.018 + p.v * (0.105 + 0.05 * Math.sin(t + p.phase));
      if (!reduced && Math.random() < 0.003)
        p.char = "01+.:*<>#"[Math.floor(Math.random() * 9)];
    } else {
      // Only repaint cells entering, inside or leaving the spotlight.
      if (!nearness && !p.lit) continue;
      ctx.clearRect(p.x - 2, p.y - 12, 12, 16);
    }
    p.lit = nearness > 0;
    ctx.globalAlpha = p.alpha + nearness * 0.48;
    ctx.fillText(p.char, p.x, p.y);
  }
}
layout();
new ResizeObserver(layout).observe(bg);
if (!reduced) {
  setInterval(() => {
    if (scrollY <= bg.clientHeight) draw();
  }, 125);
  const home = $("#home");
  let pointer = null,
    frame = 0,
    lastTime = 0;
  function follow(time) {
    frame = 0;
    const dt = lastTime ? Math.min(64, time - lastTime) : 16;
    lastTime = time;
    const ease = 1 - Math.exp(-dt / 32);
    const x = pointer ? pointer.x : spotlight.x;
    const y = pointer ? pointer.y + scrollY : spotlight.y;
    const strength = pointer ? 1 : 0;
    spotlight.x += (x - spotlight.x) * ease;
    spotlight.y += (y - spotlight.y) * ease;
    spotlight.strength += (strength - spotlight.strength) * ease;
    if (
      Math.hypot(x - spotlight.x, y - spotlight.y) < 0.25 &&
      Math.abs(strength - spotlight.strength) < 0.005
    ) {
      Object.assign(spotlight, { x, y, strength });
      lastTime = 0;
    } else {
      frame = requestAnimationFrame(follow);
    }
    draw(false);
  }
  function scheduleFollow() {
    if (!frame) frame = requestAnimationFrame(follow);
  }
  home.onpointermove = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (!spotlight.strength) {
      spotlight.x = pointer.x;
      spotlight.y = pointer.y + scrollY;
    }
    scheduleFollow();
  };
  home.onpointerleave = home.onpointercancel = () => {
    pointer = null;
    scheduleFollow();
  };
  addEventListener(
    "scroll",
    () => {
      if (pointer) scheduleFollow();
    },
    { passive: true },
  );
}
function theme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  document.getElementById("theme").title = tr(
    dark ? "Switch to light mode" : "Switch to dark mode",
  );
  $("#theme").setAttribute("aria-checked", dark);
  draw();
}
try {
  theme(localStorage.getItem("rakaTheme") === "dark");
} catch {}
$("#theme").onclick = () => {
  const d = !document.documentElement.classList.contains("dark");
  document.body.classList.add("switching");
  theme(d);
  setTimeout(() => document.body.classList.remove("switching"), 520);
  try {
    localStorage.setItem("rakaTheme", d ? "dark" : "light");
  } catch {}
};
const photo = $("#portrait"),
  img = $("#portrait img"),
  ascii = $("#portrait canvas");
function reveal() {
  const c = ascii.getContext("2d"),
    src = document.createElement("canvas"),
    s = src.getContext("2d");
  src.width = 112;
  src.height = 100;

  s.drawImage(img, 0, 0, 112, 100);
  const data = s.getImageData(0, 0, 112, 100).data;
  ascii.width = 896;
  ascii.height = 1200;
  c.fillStyle = "#0b0b0b";
  c.fillRect(0, 0, 896, 1200);
  c.font = "13px monospace";
  for (let j = 0; j < 11200; j++) {
    const v = data[4 * j] / 255;
    c.fillStyle = "rgba(255,250,240," + (0.06 + v * 0.94) + ")";
    c.fillText(
      " .:-=+*#%@"[Math.floor(v * 9)],
      (j % 112) * 8,
      Math.floor(j / 112) * 12 + 11,
    );
  }
}
if (img.complete) reveal();
else img.onload = reveal;
let pinned = false;
function showPhoto(on) {
  photo.classList.toggle("visible", on);
  $("#portrait .bottom span").textContent = on
    ? "ASCII / 112 × 100"
    : matchMedia("(hover:hover)").matches
      ? tr("Hover to reveal")
      : tr("Tap to reveal");
}
photo.onpointermove = (e) => {
  if (e.pointerType !== "mouse") return;
  if (!pinned) showPhoto(true);
  if (reduced) return;
  const b = photo.getBoundingClientRect();
  photo.style.setProperty(
    "--ry",
    ((e.clientX - b.left) / b.width - 0.5) * 12 + "deg",
  );
  photo.style.setProperty(
    "--rx",
    (0.5 - (e.clientY - b.top) / b.height) * 12 + "deg",
  );
};
photo.onpointerleave = () => {
  showPhoto(pinned);
  photo.removeAttribute("style");
};
photo.onclick = () => {
  pinned = !pinned;
  showPhoto(pinned);
  photo.setAttribute("aria-pressed", pinned);
};
const items = [
  [
    "HTML",
    "Frontend",
    "I structure pages with headings, forms and accessible navigation.",
    "html5",
  ],
  [
    "CSS",
    "Frontend",
    "I use grid, flexbox and media queries to adapt layouts to different screens.",
    "css",
  ],
  [
    "JavaScript",
    "Frontend",
    "I build browser interactions, including the timer and the portrait effect.",
    "javascript",
  ],
  [
    "Python",
    "Programming",
    "I practice algorithms with short scripts and command-line exercises.",
    "python",
  ],
  [
    "Figma",
    "Design",
    "I sketch layouts and test typography before writing CSS.",
    "figma",
  ],
  [
    "Git",
    "Workflow",
    "I keep a record of changes as I experiment with new features.",
    "git",
  ],
  [
    "GitHub",
    "Workflow",
    "I organize repositories and share projects with classmates.",
    "github",
  ],
  [
    "Node.js",
    "Programming",
    "I write local scripts that assemble assets into web pages.",
    "nodedotjs",
  ],
  [
    "Vite",
    "Workflow",
    "I preview changes while working on frontend exercises.",
    "vite",
  ],
];
// Simple Icons (CC0)
const icons = Object.fromEntries(
  items.map(([, , , key]) => [
    key,
    '<img class="tech-icon" src="assets/icons/' + key + '.svg" alt="">',
  ]),
);
let skillFilter = 0,
  selectedSkill = "javascript";
const categories = [
  "All tools",
  "Frontend",
  "Programming",
  "Design",
  "Workflow",
];
function renderSkills() {
  const subset = items.filter(
    (t) => !skillFilter || t[1] === categories[skillFilter],
  );
  if (!subset.some((t) => t[3] === selectedSkill)) selectedSkill = subset[0][3];
  const learning = ["python", "nodedotjs", "vite", "figma"];
  $("#tools").innerHTML = subset
    .map(
      ([name, category, desc, key]) =>
        '<button data-key="' +
        key +
        '" aria-pressed="' +
        (selectedSkill === key) +
        '">' +
        icons[key] +
        name +
        (learning.includes(key)
          ? '<span class="dot" aria-hidden="true"></span>'
          : "") +
        "</button>",
    )
    .join("");
  const [name, category, desc, key] = subset.find(
    (t) => t[3] === selectedSkill,
  );
  $("#toolInfo").innerHTML =
    "<strong>" +
    name +
    " · " +
    (learning.includes(key)
      ? pick("Learning", "Sedang dipelajari")
      : pick("In use", "Digunakan")) +
    "</strong><p>" +
    tr(desc) +
    "</p>";
  all(".filters button").forEach((b, i) => {
    b.setAttribute("aria-pressed", skillFilter === i);
    b.classList.toggle("black", skillFilter === i);
  });
}
$(".filters").onclick = (e) => {
  const i = all(".filters button").indexOf(e.target);
  if (i >= 0) {
    skillFilter = i;
    renderSkills();
  }
};
$("#tools").onclick = (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  selectedSkill = btn.dataset.key;
  renderSkills();
  $('#tools button[aria-pressed="true"]').focus({ preventScroll: true });
};

const dialog = $("dialog"),
  body = $("#body");
function openPanel(kind, title, html) {
  $("#kind").textContent = kind;
  $("#title").textContent = title;
  body.innerHTML = html;
  dialog.onclose = null;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclick = (e) => {
  if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
};
all(".resume").forEach(
  (b) =>
    (b.onclick = () =>
      openPanel(
        tr("Resume / 2026"),
        "Luncyna Adam Ariyanto",
        $("#cv").innerHTML,
      )),
);
function renderProjects() {
  for (const item of all("#showcase .casecopy")) {
    revealObserver?.unobserve(item);
    exitObserver?.unobserve(item);
  }
  $("#showcase").innerHTML = projects
    .map(
      (p, i) =>
        '<article class="case"><button class="screen" data-demo="' +
        i +
        '" aria-label="' +
        pick("Try ", "Coba ") +
        p.name +
        '"><img src="assets/' +
        p.slug +
        "-" +
        language +
        '.svg" alt=""></button><div class="casecopy"><div class="micro">' +
        pick(...p.kind) +
        " / " +
        p.year +
        "</div><h3>" +
        p.name +
        "</h3><p>" +
        pick(...p.intro) +
        "</p><small>" +
        p.tech +
        '</small><div class="actions"><button class="pill black" data-demo="' +
        i +
        '">' +
        pick("Live demo", "Coba demo") +
        ' ↗</button><button class="pill" data-study="' +
        i +
        '">' +
        pick("Case study", "Studi kasus") +
        "</button></div>" +
        repo(p, i) +
        "</div></article>",
    )
    .join("");
  watchReveals(".casecopy");
}
function repo(p, i) {
  return p.github
    ? '<a class="repo" href="' +
        p.github +
        '" target="_blank" rel="noopener">GitHub ↗</a>'
    : '<button class="repo" data-repo="' +
        i +
        '">GitHub · ' +
        pick("demo", "contoh") +
        "</button>";
}
function study(i) {
  const p = projects[i];
  const fields = [
    [pick("Problem", "Masalah"), pick(...p.problem)],
    [
      pick("My role", "Peran saya"),
      pick(
        "Interface design and frontend development.",
        "Desain antarmuka dan pengembangan web.",
      ) +
        " " +
        p.tech,
    ],
    [pick("Process", "Proses"), pick(...p.process)],
    [pick("Result", "Hasil"), pick(...p.result)],
  ];
  openPanel(
    pick("Sample case study", "Contoh studi kasus") + " / " + p.year,
    p.name,
    '<img class="studyshot" src="assets/' +
      p.slug +
      "-" +
      language +
      '.svg" alt="' +
      p.name +
      '">' +
      fields.map(([h, d]) => "<h3>" + h + "</h3><p>" + d + "</p>").join("") +
      '<div class="actions"><button class="pill black" data-demo="' +
      i +
      '">' +
      pick("Live demo", "Coba demo") +
      " ↗</button>" +
      repo(p, i) +
      "</div>",
  );
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.demo != null) demo(+b.dataset.demo);
  if (b.dataset.study != null) study(+b.dataset.study);
  if (b.dataset.repo != null) {
    const p = projects[+b.dataset.repo];
    openPanel(
      "GitHub / " + pick("Sample", "Contoh"),
      p.name,
      "<p>" +
        pick(
          "No public repository yet. You can inspect the demo source here.",
          "Repositori publik belum tersedia. Kode demo bisa dilihat di sini.",
        ) +
        '</p><a class="pill" href="app.js" download>app.js ↓</a><a class="pill" href="data.js" download>data.js ↓</a>',
    );
  }
});
function demo(i) {
  const p = projects[i];

  openPanel(
    pick("Live demo", "Demo langsung") + " / " + p.year,
    p.name,
    '<div class="demoScreen">' +
      frames[p.slug + "-" + language + ".svg"] +
      '</div><div id="tool"></div>',
  );
  const [, screen, note] = body.querySelectorAll(".demoScreen text"),
    tool = $("#tool");
  if (!i) screen.setAttribute("role", "timer");
  if (!i) {
    tool.innerHTML =
      "<button></button> <button>" +
      tr("Reset") +
      "</button><p>" +
      pick(
        "Closing this demo ends the session.",
        "Menutup demo akan mengakhiri sesi.",
      ) +
      "</p>";
    const [go, reset] = tool.querySelectorAll("button");
    let left = 1500,
      deadline,
      id;
    function draw() {
      screen.textContent =
        String(Math.floor(left / 60)).padStart(2, "0") +
        ":" +
        String(left % 60).padStart(2, "0");
      go.textContent = id
        ? tr("Pause")
        : !left
          ? tr("Restart")
          : left === 1500
            ? tr("Start")
            : tr("Continue");
      note.textContent = id
        ? tr("In session")
        : !left
          ? tr("Complete")
          : left === 1500
            ? tr("Ready")
            : tr("Paused");
    }
    function stop() {
      clearInterval(id);
      id = null;
      draw();
    }
    go.onclick = () => {
      if (id) return stop();
      if (!left) left = 1500;
      deadline = Date.now() + left * 1000;
      id = setInterval(() => {
        left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        if (!left) stop();
        else draw();
      }, 250);
      draw();
    };
    reset.onclick = () => {
      left = 1500;
      stop();
    };
    dialog.onclose = stop;
    draw();
  } else if (i === 1) {
    tool.innerHTML =
      "<label>" +
      tr("Decimal number") +
      '<input type="text" inputmode="numeric" maxlength="24" value="10"></label>';
    const input = tool.querySelector("input");
    screen.setAttribute("aria-live", "polite");
    input.oninput = () => {
      const v = input.value.trim(),
        valid = /^\d+$/.test(v);
      screen.textContent = valid
        ? BigInt(v).toString(2)
        : v
          ? tr("Invalid number")
          : "—";
      screen.style.fontSize =
        screen.textContent.length > 10
          ? "44px"
          : screen.textContent.length > 8
            ? "78px"
            : "";
      screen.setAttribute(
        "letter-spacing",
        screen.textContent.length > 8 ? "0" : "-7",
      );
      if (screen.textContent.length > 24) {
        const digits = screen.textContent;
        screen.textContent = "";
        for (let n = 0; n < digits.length; n += 24) {
          const line = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "tspan",
          );
          line.setAttribute("x", 400);
          line.setAttribute("y", 181 + Math.floor(n / 24) * 47);
          line.textContent = digits.slice(n, n + 24);
          screen.append(line);
        }
      }
      note.textContent = valid
        ? tr("Decimal") + " " + v
        : tr("Decimal to binary");
    };
    input.oninput();
    input.select();
  } else {
    let a = 7,
      b = 8,
      score = 0;
    tool.innerHTML =
      "<form><label>" +
      pick("Your answer", "Jawabanmu") +
      '<input type="number" inputmode="numeric" required></label><button>' +
      tr("Check answer") +
      '</button><p role="status"></p></form>';
    const input = tool.querySelector("input");
    function question() {
      screen.textContent = a + " × " + b;
      note.textContent = pick("Score", "Skor") + " · " + score;
      input.focus();
    }
    question();
    tool.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const ok = Number(input.value) === a * b;
      tool.querySelector("p").textContent = tr(ok ? "Correct!" : "Try again");
      if (ok) {
        score++;
        a = 1 + Math.floor(Math.random() * 12);
        b = 1 + Math.floor(Math.random() * 12);
        input.value = "";
        question();
      } else input.select();
    };
  }
}

const names = ["Orbit", "Tide", "Signal"];
$("#studies").innerHTML = names
  .map(
    (n) =>
      '<button class="art"><canvas width="600" height="460"></canvas><i>' +
      n +
      " ↗</i></button>",
  )
  .join("");
function art(cv, k, t) {
  let c = cv.getContext("2d");
  c.fillStyle = ["#171514", "#d4d9df", "#302d20"][k];
  c.fillRect(0, 0, 600, 460);
  c.strokeStyle = ["#f9e2c5", "#23445b", "#efe7b9"][k];
  c.lineWidth = 1.4;
  for (let i = 0; i < 54; i++) {
    c.beginPath();
    if (k === 0)
      c.ellipse(300, 230, 186, 40 + i * 1.55, i * 0.052 + t, 0, Math.PI * 2);
    else
      for (let x = 0; x <= 600; x += 3)
        c.lineTo(
          x,
          k === 1
            ? 80 +
                i * 5.7 +
                56 * Math.sin(x * 0.014 + t + i * 0.06) +
                17 * Math.sin(x * 0.03 + i * 0.1)
            : 70 +
                i * 6 +
                Math.sin(x * 0.12 + t + i * 0.18) *
                  92 *
                  Math.exp(-(((x - 300) / 132) ** 2)),
        );
    c.stroke();
  }
}
all(".art").forEach((b, i) => {
  art(b.querySelector("canvas"), i, 0);
  b.onclick = () => {
    openPanel(
      tr("Generative study") + " / 0" + (i + 1),
      names[i],
      '<canvas width="600" height="460"></canvas><label class="speed">' +
        pick("Speed", "Kecepatan") +
        '<input type="range" min="0" max="3" step="0.1" value="' +
        (reduced ? 0 : 1) +
        '"><output>' +
        (reduced ? 0 : 1) +
        "×</output></label>",
    );
    const cv = body.querySelector("canvas");
    let phase = 0,
      previous = performance.now();
    const speed = body.querySelector("input");
    speed.oninput = () =>
      (body.querySelector("output").textContent = speed.value + "×");
    function animate(t) {
      if (!dialog.open || !cv.isConnected) return;
      phase +=
        (Math.min(50, Math.max(0, t - previous)) * Number(speed.value)) / 1600;
      previous = t;
      art(cv, i, phase);
      requestAnimationFrame(animate);
    }
    animate(0);
  };
});

const address = "luncynaadam@gmail.com";
let noticeTimer;
function toast(msg) {
  const el = $("#notice");
  clearTimeout(noticeTimer);
  el.textContent = msg;
  el.classList.add("on");
  noticeTimer = setTimeout(() => el.classList.remove("on"), 2300);
}
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(address);
    toast(pick("Email copied", "Email disalin"));
  } catch {
    openPanel(
      "Email",
      pick("Copy email", "Salin email"),
      '<input readonly value="' +
        address +
        '" aria-label="Email"><p>' +
        pick(
          "Select and copy the address above.",
          "Pilih dan salin alamat di atas.",
        ) +
        "</p>",
    );
    body.querySelector("input").select();
  }
}
$(".copy").onclick = copyEmail;
all("[data-social]").forEach((el) => {
  const name = el.dataset.social,
    profile = profiles[name];
  el.onclick = () => {
    if (profile.url) {
      window.open(profile.url, "_blank", "noopener");
      return;
    }
    openPanel(
      pick("Sample profile", "Profil contoh"),
      name,
      "<p>" +
        profile.handle +
        "</p><p>" +
        pick(
          "This is a placeholder. Reach me by email instead.",
          "Ini akun contoh. Silakan hubungi saya lewat email.",
        ) +
        '</p><a class="textlink" href="mailto:' +
        address +
        '">' +
        address +
        " ↗</a>",
    );
  };
});
let keys = "";
window.addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1)
    return;
  keys = (keys + e.key.toLowerCase()).slice(-4);
  if (keys === "luna") {
    keys = "";
    document.body.classList.toggle("luna");
    toast(
      document.body.classList.contains("luna")
        ? pick("✦ Moonlight unlocked", "✦ Cahaya bulan aktif")
        : pick("Back to Earth", "Kembali ke Bumi"),
    );
  }
});
const floating = all("#contact-link,#language,#theme");
let lastY = scrollY;
function indicate() {
  const range = document.documentElement.scrollHeight - innerHeight;
  $("#reading").style.transform =
    "scaleX(" +
    (range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0) +
    ")";
  if (Math.abs(scrollY - lastY) > 6 || scrollY <= 0 || scrollY >= range - 5) {
    document.body.classList.toggle(
      "hide-dock",
      scrollY > lastY && scrollY > 64 && scrollY < range - 5,
    );
    lastY = scrollY;
  }
}
addEventListener("scroll", indicate, { passive: true });
addEventListener("resize", indicate);
indicate();
floating.forEach((el) =>
  el.addEventListener("focusin", () =>
    document.body.classList.remove("hide-dock"),
  ),
);
if (!reduced && matchMedia("(pointer:fine)").matches) {
  const ring = $("#pointer");
  document.addEventListener("pointermove", (e) => {
    ring.style.left = e.clientX + "px";
    ring.style.top = e.clientY + "px";
    ring.classList.toggle(
      "over",
      !dialog.open && !!e.target.closest("a,button"),
    );
  });
  document.addEventListener("pointerleave", () =>
    ring.classList.remove("over"),
  );
}

const translatePage = bindTranslations(document.body);
const translateCV = bindTranslations($("#cv").content);
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.title =
    "Luncyna Adam Ariyanto — " +
    (next === "id"
      ? "Mahasiswa Informatika, UNESA"
      : "Informatics Student, UNESA");
  translatePage();
  translateCV();
  $("#cv").content.querySelector(".pdf").href =
    "assets/Luncyna-CV-" + language.toUpperCase() + ".pdf";
  renderProjects();
  renderSkills();
  $("#role").textContent = tr(roles[roleIndex]);
  star.setAttribute(
    "aria-label",
    tr(
      bar.classList.contains("compact")
        ? "Expand navigation"
        : "Collapse navigation",
    ),
  );
  menu(false);
  theme(document.documentElement.classList.contains("dark"));
  showPhoto(pinned);
  all("#language button").forEach((b) =>
    b.setAttribute("aria-pressed", b.lang === next),
  );
  updateNav();
}
all("#language button").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.lang === language) return;
      setLanguage(b.lang);
      try {
        localStorage.setItem("portfolioLanguage", language);
      } catch {}
    }),
);
setLanguage(language);
watchReveals(
  ".part > .micro, .split > div:first-child > *, .story > *, .heading > *, " +
    ".filters, #tools, #toolInfo, .rail > div, #studies .art i, footer > *",
);
