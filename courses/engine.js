/* ============================================================
   SEEM4630 course engine — micro-framework for interactive
   mini-courses. Every course file registers into
   window.COURSES and is rendered by this engine.
   Load order: courses/*.js may load in any order; engine
   sorts by topic + order.
   ============================================================ */
window.COURSES = window.COURSES || [];

window.CourseEngine = (function () {

  function all(topic) {
    return (window.COURSES || [])
      .filter(function (c) { return c && c.topic === topic; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  function steps(topic) {
    var out = [];
    all(topic).forEach(function (c) {
      (c.steps || []).forEach(function (s, i) {
        out.push(Object.assign({}, s, {
          _key: c.id + ":" + i,
          _course: c.title,
          _courseId: c.id,
          prio: typeof c.prio === "number" ? c.prio : s.prio
        }));
      });
    });
    return out;
  }

  /* highest-priority subtopics first, for ranking in the UI */
  function ranked(topic) {
    return all(topic).slice().sort(function (a, b) {
      return (b.prio || 0) - (a.prio || 0) || (a.order || 0) - (b.order || 0);
    });
  }

  function progress(topic) {
    var ss = steps(topic), done = 0;
    ss.forEach(function (s) { if (S.cloudDone && S.cloudDone[s._key]) done++; });
    return { done: done, total: ss.length };
  }

  /* ---------------- state ---------------- */
  function st() {
    if (!window.__ce) window.__ce = { topic: null, i: 0, quiz: {}, vals: {}, st: {} };
    return window.__ce;
  }
  function rerender() {
    var y = (typeof window !== "undefined" && (window.pageYOffset || window.scrollY)) || 0;
    if (typeof window.__render === "function") window.__render();
    else if (typeof render === "function") render();
    try { if (y) window.scrollTo(0, y); } catch (e) {}
  }

  /* repaint only the visual + note of the current step (no page re-render) */
  function refreshViz(key) {
    var s = st();
    var step = steps(s.topic).find(function (x) { return x._key === key; });
    if (!step) return false;
    var vals = s.vals[key] || {}, state = s.st[key] || {};
    var viz = document.getElementById("ce-viz");
    var note = document.getElementById("ce-note");
    if (!viz) return false;
    var h = "";
    try { if (typeof step.draw === "function") h += step.draw(vals, state); } catch (e) {}
    if (note) {
      var n = "";
      try { if (typeof step.note === "function") n = step.note(vals, state); } catch (e) {}
      note.innerHTML = n;
    }
    /* keep the sliders/buttons, replace only the drawing */
    var holder = viz.querySelector("[data-ce-draw]");
    if (holder) holder.innerHTML = h;
    return true;
  }
  function persist(key) {
    if (!S.cloudDone) S.cloudDone = {};
    S.cloudDone[key] = true;
    if (typeof save === "function") save();
  }

  /* ---------------- shell ---------------- */
  function prioTag(p) {
    p = typeof p === "number" ? p : 5;
    var tone = p >= 9 ? "hot" : p >= 7 ? "warm" : p >= 5 ? "mid" : "cool";
    var bars = "";
    for (var i = 0; i < 10; i++) bars += '<i class="' + (i < p ? "on" : "") + '"></i>';
    return '<span class="ce-prio ' + tone + '" title="Exam priority ' + p +
      '/10 for this subtopic"><span class="prio-bar">' + bars + "</span><b>" + p + "</b><small>/10</small></span>";
  }

  function view(topic, title) {
    var s = st();
    if (s.topic !== topic) { s.topic = topic; s.i = 0; s.quiz = {}; s.vals = {}; s.st = {}; }
    var ss = steps(topic);
    if (!ss.length) {
      return '<div class="card"><h2>Course not loaded</h2><p class="muted">No course steps found for <b>' + esc(topic) + '</b>.</p></div>';
    }
    if (s.i >= ss.length) s.i = ss.length - 1;
    if (s.i < 0) s.i = 0;
    var step = ss[s.i];
    if (!s.st[step._key]) s.st[step._key] = Object.assign({}, (typeof step.init === "function" ? step.init() : step.init) || {});
    if (!s.vals[step._key]) {
      var v = {};
      (step.sliders || []).forEach(function (sl) { v[sl.key] = sl.value; });
      s.vals[step._key] = v;
    }

    return strip(topic, ss, s) + renderStep(topic, ss, s, step);
  }

  function strip(topic, ss, s) {
    var p = progress(topic);
    var dots = ss.map(function (x, i) {
      var done = S.cloudDone && S.cloudDone[x._key];
      var cls = done ? "done" : (i === s.i ? "current" : "");
      var pr = typeof x.prio === "number" ? x.prio : 5;
      return '<button class="ce-dot ' + cls + '" data-caction="ce-go" data-i="' + i + '" title="' + esc(x.title || "") + '">' +
        '<span class="ce-dot-top"><span class="n">' + (done ? "✓" : (i + 1)) + "</span>" +
        '<span class="ce-mini ' + (pr >= 9 ? "hot" : pr >= 7 ? "warm" : pr >= 5 ? "mid" : "cool") + '">' + pr + "</span></span>" +
        '<span class="t">' + esc(x.title || "Step " + (i + 1)) + "</span></button>";
    }).join("");
    return '<div class="ce-head"><div class="bar" style="flex:1"><i style="width:' + Math.round(p.done / Math.max(1, p.total) * 100) + '%"></i></div>' +
      '<small class="muted">' + p.done + " / " + p.total + " passed</small></div>" +
      '<div class="ce-strip">' + dots + "</div>";
  }

  function renderStep(topic, ss, s, step) {
    var key = step._key;
    var vals = s.vals[key], state = s.st[key];
    var qz = s.quiz[key];
    var body = '<div class="ce-step">' +
      '<div class="ce-title"><span class="ce-badge">' + esc(step._course || topic) + "</span>" +
      prioTag(step.prio) +
      "<h3>" + esc(step.title || "") + "</h3></div>" +
      '<div class="ce-body' + ((step.body || "").length > 2000 ? " wide" : "") + '"><div class="ce-text">' + (step.body || "") + "</div>" +
      '<div class="ce-viz" id="ce-viz">' + inner(step, vals, state, key) + "</div></div>" +
      quizBlock(step, qz, key) +
      "<div class='ce-foot'>" +
      '<button class="btn ghost" data-caction="ce-go" data-i="0">Restart</button>' +
      '<button class="btn" data-caction="ce-go" data-i="' + (s.i - 1) + '" ' + (s.i === 0 ? "disabled" : "") + ">Back</button>" +
      '<button class="btn primary" data-caction="ce-go" data-i="' + (s.i + 1) + '" ' +
      ((S.cloudDone && S.cloudDone[key]) ? "" : "disabled title='Answer the checkpoint first'") + ">" +
      (s.i + 1 >= ss.length ? "Finish" : "Next") + "</button>" +
      "</div></div>";
    return body;
  }

  function inner(step, vals, state, key) {
    var h = '<div data-ce-draw>';
    try {
      if (typeof step.draw === "function") h += step.draw(vals, state);
    } catch (e) { h += '<div class="small muted">visual error</div>'; }
    h += "</div>";
    if (step.sliders && step.sliders.length) {
      h += '<div class="ce-controls">' + step.sliders.map(function (sl) {
        return '<label>' + esc(sl.label || sl.key) +
          ' <b data-ce-val="' + key + "|" + sl.key + '">' + fmt(vals[sl.key]) + "</b></label>" +
          '<input type="range" min="' + sl.min + '" max="' + sl.max + '" step="' + (sl.step || 1) +
          '" value="' + vals[sl.key] + '" data-caction="ce-slide" data-key="' + key + '" data-k="' + sl.key + '">';
      }).join("") + "</div>";
    }
    if (step.actions && step.actions.length) {
      h += '<div class="ce-controls"><div class="qactions">' + step.actions.map(function (a, i) {
        return '<button type="button" class="btn sm" data-caction="ce-act" data-key="' + key + '" data-i="' + i + '">' + esc(a.label) + "</button>";
      }).join("") + "</div></div>";
    }
    var nhtml = "";
    try { if (typeof step.note === "function") nhtml = step.note(vals, state); } catch (e) {}
    h += '<div class="ce-note" id="ce-note">' + nhtml + "</div>";
    return h;
  }

  function quizBlock(step, qz, key) {
    var q = step.q || (step.quiz && step.quiz.q);
    if (!q) {
      /* no quiz: mark as passable with an "I got it" button */
      var done = S.cloudDone && S.cloudDone[key];
      return '<div class="ce-quiz">' + (step.checkpoint || "") +
        (step.noQuiz ? "" : '<button class="btn sm ' + (done ? "" : "primary") + '" data-caction="ce-ok" data-key="' + key + '">' +
          (done ? "Marked done" : "I understand this step") + "</button>") + "</div>";
    }
    var opts = step.options || [];
    var ans = step.answer;
    var why = step.why || "";
    return '<div class="ce-quiz ' + (qz ? qz.state : "") + '">' +
      '<div class="qn">Checkpoint</div><div class="qq">' + q + "</div>" +
      '<div class="qopts">' + opts.map(function (o, i) {
        var cls = "qopt";
        if (qz) { if (i === ans) cls += " correct"; else if (i === qz.pick) cls += " wrong"; }
        return '<button class="' + cls + '" data-caction="ce-ans" data-key="' + key + '" data-i="' + i + '"' +
          (qz ? " disabled" : "") + ">" + o + "</button>";
      }).join("") + "</div>" +
      (qz ? '<div class="feedback ' + (qz.state === "ok" ? "ok" : "bad") + '"><b>' +
        (qz.state === "ok" ? "Correct — checkpoint passed." : "Not yet.") + "</b><div class='exp'>" + why + "</div></div>"
        : '<div class="small muted" style="margin-top:6px">Answer to unlock the next step.</div>') +
      "</div>";
  }

  /* ---------------- helpers exported to courses ---------------- */
  function fmt(n) {
    if (typeof n !== "number") return String(n);
    return Math.abs(n) >= 100 ? n.toFixed(0) : (Math.round(n * 100) / 100).toString();
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------------- events ---------------- */
  function handle(act, el) {
    var s = st();
    var ss = steps(s.topic);
    if (!ss.length) return false;

    if (act === "ce-go") {
      var i = Number(el.dataset.i);
      if (i < 0 || i >= ss.length) return true;
      s.i = i; rerender(); return true;
    }
    if (act === "ce-slide") {
      var key = el.dataset.key, k = el.dataset.k;
      if (!s.vals[key]) s.vals[key] = {};
      s.vals[key][k] = Number(el.value);
      var lbl = document.querySelector('[data-ce-val="' + key + "|" + k + '"]');
      if (lbl) lbl.textContent = fmt(s.vals[key][k]);
      refreshViz(key);
      return true;
    }
    if (act === "ce-act") {
      var key2 = el.dataset.key, idx = Number(el.dataset.i);
      var step = ss.find(function (x) { return x._key === key2; });
      if (!step || !step.actions || !step.actions[idx]) return true;
      try { step.actions[idx].run(s.st[key2], s.vals[key2]); } catch (e) {}
      refreshViz(key2);
      return true;
    }
    if (act === "ce-ans") {
      var key3 = el.dataset.key, pick = Number(el.dataset.i);
      var stp = ss.find(function (x) { return x._key === key3; });
      if (!stp) return true;
      var ok = pick === stp.answer;
      s.quiz[key3] = { pick: pick, state: ok ? "ok" : "bad" };
      if (ok) {
        var was = S.cloudDone && S.cloudDone[key3];
        persist(key3);
        if (!was && typeof bump === "function") { bump(s.topic, 3); }
        if (typeof sidebar === "function") sidebar();
        if (typeof burst === "function") { try { burst(window.innerWidth / 2, window.innerHeight * 0.4); } catch (e) {} }
      }
      rerender(); return true;
    }
    if (act === "ce-ok") {
      var key4 = el.dataset.key;
      if (S.cloudDone && S.cloudDone[key4]) return true;
      persist(key4);
      if (typeof bump === "function") bump(s.topic, 2);
      if (typeof sidebar === "function") sidebar();
      rerender(); return true;
    }
    return false;
  }

  return {
    view: view,
    steps: steps,
    ranked: ranked,
    progress: progress,
    handle: handle,
    prioTag: prioTag,
    fmt: fmt,
    esc: esc,
    _state: st
  };
})();
