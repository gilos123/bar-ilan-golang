// Gopher Quest front end. No build step and no dependencies.
(() => {
  "use strict";

  const STORE_KEY = "gopherquest.v1";
  const $ = (id) => document.getElementById(id);

  const els = {
    list: $("level-list"),
    title: $("level-title"),
    concept: $("level-concept"),
    num: $("level-num"),
    story: $("level-story"),
    lesson: $("level-lesson"),
    task: $("level-task"),
    hint: $("level-hint"),
    hintBox: $("hint-box"),
    code: $("code"),
    gutter: $("gutter"),
    run: $("run-btn"),
    resetCode: $("reset-code"),
    output: $("output"),
    expected: $("expected"),
    verdict: $("verdict"),
    progressFill: $("progress-fill"),
    progressText: $("progress-text"),
    modal: $("win-modal"),
    winTitle: $("win-title"),
    winText: $("win-text"),
    nextBtn: $("next-btn"),
    stayBtn: $("stay-btn"),
    resetProgress: $("reset-progress"),
  };

  let levels = [];
  let current = null;
  let state = loadState();

  // ---------- persistence ----------
  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && typeof s === "object") {
        return { done: s.done || {}, code: s.code || {}, current: s.current || 1 };
      }
    } catch (_) { /* ignore broken storage */ }
    return { done: {}, code: {}, current: 1 };
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { /* private mode */ }
  }

  // A level is open when it is the first one or the one before it is done.
  function isUnlocked(id) {
    const idx = levels.findIndex((l) => l.id === id);
    return idx <= 0 || !!state.done[levels[idx - 1].id];
  }

  // ---------- rendering ----------
  // Turn `backticks` and Go-looking snippets in lesson text into <code>.
  function richText(text) {
    const esc = text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    return esc.replace(
      /(\bfunc\b[^.]*?\{[^}]*\}|\b[\w.]+\([^()]*(?:\([^()]*\))?[^()]*\)|\b\w+ := [^,.]+|\[\][\w]+\{[^}]*\}|map\[[^\]]+\][\w]+\{[^}]*\}|%[sd]|&quot;[^&]*&quot;)/g,
      "<code>$1</code>"
    );
  }

  function renderList() {
    els.list.innerHTML = "";
    levels.forEach((l) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn";
      if (state.done[l.id]) btn.classList.add("done");
      if (current && current.id === l.id) {
        btn.classList.add("current");
        btn.setAttribute("aria-current", "step");
      }
      btn.disabled = !isUnlocked(l.id);
      btn.innerHTML =
        `<span class="dot">${state.done[l.id] ? "✓" : l.id}</span>` +
        `<span class="meta"><span class="name"></span><span class="concept"></span></span>`;
      btn.querySelector(".name").textContent = l.title;
      btn.querySelector(".concept").textContent = btn.disabled ? "Locked" : l.concept;
      btn.title = btn.disabled ? "Finish the level before to unlock this one" : `Level ${l.id}: ${l.title}`;
      btn.addEventListener("click", () => openLevel(l.id));
      li.appendChild(btn);
      els.list.appendChild(li);
    });

    const doneCount = levels.filter((l) => state.done[l.id]).length;
    els.progressFill.style.width = levels.length ? `${(doneCount / levels.length) * 100}%` : "0";
    els.progressText.textContent = `${doneCount} / ${levels.length} levels`;
  }

  function openLevel(id) {
    const lvl = levels.find((l) => l.id === id);
    if (!lvl || !isUnlocked(id)) return;
    current = lvl;
    state.current = id;
    saveState();

    els.title.textContent = lvl.title;
    els.concept.textContent = lvl.concept;
    els.num.textContent = `Level ${lvl.id} of ${levels.length}`;
    els.story.textContent = lvl.story;
    els.lesson.innerHTML = richText(lvl.lesson);
    els.task.innerHTML = richText(lvl.task);
    els.hint.textContent = lvl.hint;
    els.hintBox.open = false;
    els.code.value = state.code[id] ?? lvl.starter;
    els.expected.textContent = lvl.expectedOutput;
    setOutput("Press Run to see what your program prints.", "muted");
    els.verdict.hidden = true;
    updateGutter();
    renderList();
  }

  function setOutput(text, kind) {
    els.output.textContent = text;
    els.output.className = "output" + (kind ? " " + kind : "");
  }

  function setVerdict(text, kind) {
    els.verdict.textContent = text;
    els.verdict.className = "verdict " + kind;
    els.verdict.hidden = false;
  }

  // ---------- editor ----------
  function updateGutter() {
    const n = els.code.value.split("\n").length;
    let s = "";
    for (let i = 1; i <= n; i++) s += i + "\n";
    els.gutter.textContent = s;
    els.gutter.scrollTop = els.code.scrollTop;
  }

  function insertText(text) {
    const { selectionStart: a, selectionEnd: b, value } = els.code;
    els.code.value = value.slice(0, a) + text + value.slice(b);
    els.code.selectionStart = els.code.selectionEnd = a + text.length;
    onEdit();
  }

  function onEdit() {
    if (current) {
      state.code[current.id] = els.code.value;
      saveState();
    }
    updateGutter();
  }

  els.code.addEventListener("input", onEdit);
  els.code.addEventListener("scroll", () => { els.gutter.scrollTop = els.code.scrollTop; });
  els.code.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runCode();
      return;
    }
    if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      insertText("\t");
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      // Keep the indentation of the current line, and add one after an opening brace.
      const { selectionStart: a, value } = els.code;
      const lineStart = value.lastIndexOf("\n", a - 1) + 1;
      const line = value.slice(lineStart, a);
      let indent = (line.match(/^[\t ]*/) || [""])[0];
      if (/[{(]\s*$/.test(line)) indent += "\t";
      e.preventDefault();
      insertText("\n" + indent);
    }
  });

  els.resetCode.addEventListener("click", () => {
    if (!current) return;
    delete state.code[current.id];
    els.code.value = current.starter;
    onEdit();
    els.code.focus();
  });

  // ---------- running ----------
  async function runCode() {
    if (!current || els.run.disabled) return;
    const lvl = current;
    els.run.disabled = true;
    els.run.innerHTML = '<span class="run-icon" aria-hidden="true">⏳</span> Running…';
    setOutput("Compiling and running your program…", "muted");
    els.verdict.hidden = true;

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: lvl.id, code: els.code.value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `server answered ${res.status}`);
      if (current !== lvl) return; // player switched level while waiting
      showResult(lvl, data);
    } catch (err) {
      setOutput("Could not reach the Gopher Quest server: " + err.message, "error");
      setVerdict("Is the server still running? Start it with: go run .", "err");
    } finally {
      els.run.disabled = false;
      els.run.innerHTML = '<span class="run-icon" aria-hidden="true">▶</span> Run';
    }
  }

  function showResult(lvl, data) {
    if (data.stage === "check" || data.stage === "compile") {
      setOutput(data.error, "error");
      setVerdict(
        data.stage === "compile"
          ? "Your program didn't compile. The line number above shows where Go got confused."
          : "Gopher Quest can't run this program yet.",
        "err"
      );
      return;
    }

    let text = data.output;
    if (data.error) text += (text ? "\n" : "") + "⚠ " + data.error;
    setOutput(text || "(your program printed nothing)", data.stage === "run" ? "error" : (text ? "" : "muted"));

    if (data.passed) {
      const first = !state.done[lvl.id];
      state.done[lvl.id] = true;
      saveState();
      renderList();
      setVerdict("Perfect! Your output matches exactly.", "pass");
      celebrate(lvl, first);
    } else if (data.stage === "run") {
      setVerdict("Your program crashed or ran too long. Read the message above and try again.", "err");
    } else {
      setVerdict(diffHint(data.output, data.expected), "fail");
    }
  }

  // Point the player at the first line that differs.
  function diffHint(got, want) {
    const g = got.replace(/\r\n/g, "\n").replace(/\s+$/, "").split("\n").map((l) => l.replace(/\s+$/, ""));
    const w = want.split("\n");
    if (got.trim() === "") return "Your program ran but printed nothing. Did you call fmt.Println?";
    for (let i = 0; i < Math.max(g.length, w.length); i++) {
      if (g[i] !== w[i]) {
        if (g[i] === undefined) return `Almost! Line ${i + 1} is missing. Expected: ${w[i]}`;
        if (w[i] === undefined) return `Close! Your program prints an extra line ${i + 1}: ${g[i]}`;
        if (g[i].toLowerCase() === w[i].toLowerCase()) return `Line ${i + 1} differs only in capital letters. Expected: ${w[i]}`;
        return `Not quite. Line ${i + 1} should be "${w[i]}" but your program printed "${g[i]}".`;
      }
    }
    return "Not quite. Compare your output with the expected output.";
  }

  function celebrate(lvl, first) {
    const idx = levels.findIndex((l) => l.id === lvl.id);
    const next = levels[idx + 1];
    const allDone = levels.every((l) => state.done[l.id]);
    if (allDone && first) {
      els.winTitle.textContent = "Quest complete! 🎉";
      els.winText.textContent = "Gofi made it through every level. You now know the basics of Go: printing, variables, loops, functions, slices, maps, structs and errors.";
      els.nextBtn.hidden = true;
    } else if (next) {
      els.winTitle.textContent = "Level complete!";
      els.winText.textContent = `You learned ${lvl.concept}. Next up: ${next.title}.`;
      els.nextBtn.hidden = false;
      els.nextBtn.onclick = () => { closeModal(); openLevel(next.id); els.code.focus(); };
    } else {
      els.winTitle.textContent = "Level complete!";
      els.winText.textContent = "Nice work. Pick any level on the trail to practise more.";
      els.nextBtn.hidden = true;
    }
    els.modal.hidden = false;
    (els.nextBtn.hidden ? els.stayBtn : els.nextBtn).focus();
  }

  function closeModal() { els.modal.hidden = true; }
  els.stayBtn.addEventListener("click", closeModal);
  els.modal.addEventListener("click", (e) => { if (e.target === els.modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !els.modal.hidden) closeModal(); });
  els.run.addEventListener("click", runCode);

  els.resetProgress.addEventListener("click", () => {
    if (!window.confirm("Start over? This clears your progress and saved code.")) return;
    state = { done: {}, code: {}, current: 1 };
    saveState();
    openLevel(levels[0].id);
  });

  // ---------- start ----------
  async function init() {
    try {
      const res = await fetch("/api/levels");
      levels = await res.json();
    } catch (err) {
      els.title.textContent = "Could not load the levels";
      els.story.textContent = "Start the server with `go run .` and reload this page.";
      return;
    }
    const start = isUnlocked(state.current) && levels.some((l) => l.id === state.current) ? state.current : levels[0].id;
    openLevel(start);
  }

  init();
})();
