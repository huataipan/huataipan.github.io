// Small extras on top of monospace.js: theme toggle, pixel avatar, ~ terminal.
(function () {
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} },
  };

  // ---------- theme: auto -> dark -> light ----------
  const root = document.documentElement;
  function applyTheme(t) {
    if (t) root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
    document.querySelectorAll(".theme-toggle").forEach((b) => { b.textContent = "[theme: " + (t || "auto") + "]"; });
  }
  function cycleTheme() {
    const order = [null, "dark", "light"];
    const cur = root.getAttribute("data-theme");
    const next = order[(order.indexOf(cur) + 1) % order.length];
    store.set("theme", next);
    applyTheme(next);
    return next || "auto";
  }
  applyTheme(store.get("theme"));
  document.querySelectorAll(".theme-toggle").forEach((b) =>
    b.addEventListener("click", (e) => { e.preventDefault(); cycleTheme(); }));

  // ---------- pixel avatar: hover / tap to swap ----------
  document.querySelectorAll("img[data-pixel]").forEach((img) => {
    const real = img.getAttribute("src"), pixel = img.getAttribute("data-pixel");
    new Image().src = pixel;
    const show = (p) => { img.src = p ? pixel : real; img.classList.toggle("pixelated", p); };
    img.addEventListener("mouseenter", () => show(true));
    img.addEventListener("mouseleave", () => show(false));
    img.addEventListener("click", () => show(!img.classList.contains("pixelated")));
  });

  // ---------- terminal ----------
  const projects = {
    "summer-robotics": "Home service robot, Summer Robotics Challenge 2026 (4th)",
    "gazebridge": "Gaze-based AR assistant, Frontier Interfaces Hackathon 2026 (1st)",
    "time-series-llm": "LLM-generated wearable sensor data, Aalto project course 2026",
    "cell-in-cell": "Counting cell-in-cell structures in microscopy, MSc thesis 2025",
    "robot-localisation": "Dead reckoning, control and visual odometry on a PuzzleBot (Durham)",
    "parallel-computing": "OpenMP, MPI and CUDA coursework (Durham)",
    "calligraphy": "Web app for Chinese calligraphy (Django, React), BSc thesis 2024",
  };
  const cmds = {
    help: () => [
      "whoami        who is this",
      "ls            list projects",
      "cd <project>  open a project page",
      "cat now       what I'm doing now",
      "contact       how to reach me",
      "theme         switch auto / dark / light",
      "clear, exit",
    ],
    whoami: () => ["Huatai Pan. MSc student (Erasmus Mundus CoDaS, Aalto → UPC).",
                   "I like building things that see and move."],
    ls: () => Object.keys(projects).map((k) => k.padEnd(16) + projects[k]),
    cd: (arg) => {
      if (!arg || arg === "~" || arg === "/") { location.href = "/"; return ["→ home"]; }
      const key = arg.replace(/\/$/, "");
      if (projects[key]) { location.href = "/projects/" + key + "/"; return ["→ " + key]; }
      return ["cd: no such project: " + arg, "try: ls"];
    },
    cat: (arg) => arg === "now"
      ? ["Second year of the MSc at UPC, Barcelona.",
         "Research intern on medical vision-language models.",
         "Lately: football data."]
      : ["cat: " + (arg || "") + ": try 'cat now'"],
    contact: () => ["email     huatai.pan@estudiantat.upc.edu",
                    "github    github.com/Wichai-pan",
                    "linkedin  linkedin.com/in/huatai-pan-076360353"],
    theme: () => ["theme: " + cycleTheme()],
    sudo: (arg) => /hire/.test(arg || "")
      ? ["[sudo] permission granted.", "Great choice. Run 'contact'."]
      : ["sudo: nice try."],
    barca: () => ["Visca el Barça! ⚽"],
    clear: () => { out.innerHTML = ""; return []; },
    exit: () => { close(); return []; },
  };

  const term = document.createElement("div");
  term.className = "terminal";
  term.hidden = true;
  term.innerHTML = '<div class="terminal-out"></div>' +
    '<label class="terminal-line"><span class="terminal-prompt">huatai@web:~$</span>' +
    '<input class="terminal-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="terminal input" /></label>';
  document.body.appendChild(term);
  const out = term.querySelector(".terminal-out"), input = term.querySelector(".terminal-in");
  const history = []; let hi = 0;

  function print(lines, cls) {
    lines.forEach((l) => { const p = document.createElement("div"); if (cls) p.className = cls; p.textContent = l; out.appendChild(p); });
    out.scrollTop = out.scrollHeight;
  }
  function run(line) {
    print(["huatai@web:~$ " + line], "terminal-echo");
    const [name, ...rest] = line.trim().split(/\s+/);
    if (!name) return;
    const fn = cmds[name.toLowerCase()];
    print(fn ? fn(rest.join(" ")) : [name + ": command not found. Type 'help'."]);
  }
  function open() {
    term.hidden = false;
    if (!out.childElementCount) print(["Welcome. Type 'help'. Press ~ or Esc to close."]);
    input.focus();
  }
  function close() { term.hidden = true; input.blur(); }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const v = input.value; input.value = ""; if (v.trim()) { history.push(v); hi = history.length; } run(v); }
    else if (e.key === "ArrowUp") { if (hi > 0) input.value = history[--hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { input.value = hi < history.length - 1 ? history[++hi] : (hi = history.length, ""); e.preventDefault(); }
    else if (e.key === "Escape" || e.key === "~" || e.key === "`") { e.preventDefault(); close(); }
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t !== input && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if ((e.key === "~" || e.key === "`") && term.hidden) { e.preventDefault(); open(); }
  });
  document.querySelectorAll(".terminal-open").forEach((b) =>
    b.addEventListener("click", (e) => { e.preventDefault(); term.hidden ? open() : close(); }));
})();
