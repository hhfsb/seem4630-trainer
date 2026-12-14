/* Course: trees-split — Entropy, information gain and Gini (SEEM4630 exam trainer). */
(function(){
  /* ---- small shared helpers ---- */
  function ent(p){                       /* binary entropy, p = fraction positive */
    if(p <= 0 || p >= 1){ return 0; }
    return -(p * Math.log(p) + (1 - p) * Math.log(1 - p)) / Math.LN2;
  }
  function entM(ps){                     /* multi-class entropy */
    var s = 0;
    for(var i = 0; i < ps.length; i++){
      if(ps[i] > 0){ s -= ps[i] * Math.log(ps[i]) / Math.LN2; }
    }
    return s;
  }
  function gini(ps){
    var s = 0;
    for(var i = 0; i < ps.length; i++){ s += ps[i] * ps[i]; }
    return 1 - s;
  }
  function f3(x){ return (Math.round(x * 1000) / 1000).toFixed(3); }
  function meter(x, y, w, h, frac, color){
    if(frac < 0){ frac = 0; }
    if(frac > 1){ frac = 1; }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
           '" rx="' + (h / 2) + '" fill="#e2e8f0"/>' +
           '<rect x="' + x + '" y="' + y + '" width="' + (w * frac).toFixed(1) + '" height="' + h +
           '" rx="' + (h / 2) + '" fill="' + color + '"/>';
  }

  window.COURSES = window.COURSES || [];
  window.COURSES.push({
    id: "trees-split",
    topic: "trees",
    order: 1, prio: 8,
    title: "Entropy, information gain and Gini",
    steps: [
      /* ---------------- 0. what ID3 / C4.5 / CART are ---------------- */
      {
        title: "ID3, C4.5, CART: three recipes for one job",
        body: "<p><b>The job.</b> You have a table — attributes plus a class column — and you want a flowchart learned from it. Which column do you split on first, and where? That single question is the whole subject.</p>"
          + "<p><b>ID3</b> (Quinlan, 1986) answers it greedily: try every attribute, score each by <b>information gain</b> (how much less mixed the children become), split on the best one, recurse, stop when a node is pure. One step at a time, no backtracking.</p>"
          + "<p><b>Its flaw:</b> gain keeps rewarding attributes that shatter the data into many small pieces, because small pieces are easy to make pure. A <code>customer ID</code> makes every child pure and wins — uselessly.</p>"
          + "<p><b>C4.5</b> (Quinlan, 1993 — same author, next version) patches exactly that: same recursion, but it maximises <b>gain ratio</b> = gain ÷ split information, so the ID pays rent for its 16 branches and loses. It also adds continuous attributes, missing values and <b>pruning</b>.</p>"
          + "<p><b>CART</b> (Breiman, 1984) is a separate statistical line — <b>Gini</b> impurity, <b>binary</b> splits only, and it can predict numbers too.</p>"
          + "<p><em>In the labs, Weka's <code>trees.J48</code> <b>is</b> C4.5 — J48 is Quinlan's C4.5 v8 in Java. So the pruning and the gain-ratio trap are C4.5 features.</em></p>",
        draw: function () {
          var rows = [
            ["split score", "information gain", "gain ÷ SplitInfo", "Gini impurity"],
            ["branching", "one per value", "one per value", "binary only"],
            ["continuous", "no", "thresholds", "thresholds"],
            ["missing values", "no", "handled", "surrogates"],
            ["pruning", "none", "error-based", "cost-complexity"],
            ["weakness", "loves many-valued ID", "costlier to compute", "binary only"]
          ];
          var s = '<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="#f8fafc"/>';
          s += '<text x="8" y="18" font-size="9" fill="#64748b"></text>';
          s += '<text x="96" y="20" font-size="10" font-weight="700" fill="#0f5d57">ID3</text>';
          s += '<text x="186" y="20" font-size="10" font-weight="700" fill="#0f5d57">C4.5</text>';
          s += '<text x="288" y="20" font-size="10" font-weight="700" fill="#0f5d57">CART</text>';
          rows.forEach(function (r, n) {
            var y = 40 + n * 32;
            s += '<text x="8" y="' + y + '" font-size="8.5" fill="#64748b">' + r[0] + '</text>';
            s += '<text x="96" y="' + y + '" font-size="8.5" fill="#334155">' + r[1] + '</text>';
            s += '<text x="186" y="' + y + '" font-size="8.5" fill="#334155">' + r[2] + '</text>';
            s += '<text x="288" y="' + y + '" font-size="8.5" fill="#334155">' + r[3] + '</text>';
            s += '<line x1="8" y1="' + (y + 12) + '" x2="392" y2="' + (y + 12) + '" stroke="#e8eef6"/>';
          });
          s += '<text x="8" y="232" font-size="9" fill="#0f766e">C4.5 = ID3 + the gain-ratio fix + continuous/missing handling + pruning</text>';
          s += '</svg>';
          return s;
        },
        q: "A table has 500 rows and an ID column with 500 distinct values. Which split score picks it as the root, and why?",
        options: [
          "Information gain (ID3) — every child is pure, so the gain is maximal",
          "Gain ratio (C4.5) — it rewards attributes with many branches",
          "Gini (CART) — it is highest for pure children, so CART picks it too",
          "None — every algorithm rejects an ID automatically"
        ],
        answer: 0,
        why: "Plain gain is maximal because 500 one-row children are all pure. Gain ratio is exactly the correction for this, so option 2 states the opposite of what C4.5 does, and option 4 is wrong because ID3 has no such safeguard. CART would also be tempted, but it scores with Gini, not gain."
      },
      /* ---------------- 1. entropy ---------------- */
      {
        title: "How mixed is this box?",
        body: "<p>A box of 10 loans: <b>7 repaid, 3 defaulted</b>. How mixed is it?</p><p style='font-size:15px;margin:6px 0'><b>H = −Σ p log₂ p</b></p><p>Pure box → <b>H = 0</b>. Even 5/5 → <b>H = 1.000</b> (the max). This box → <b>H = 0.881</b>.</p><p><em>Trap: quote the number in the exam, not the formula.</em></p>",
        sliders: [ {key:"p", label:"share repaid p (box of 10)", min:0, max:1, step:0.01, value:0.7} ],
        draw: function(v){
          var p = v.p;
          if(p < 0){ p = 0; }
          if(p > 1){ p = 1; }
          var h = ent(p);
          var X = function(t){ return 46 + t * 200; };
          var Y = function(val){ return 196 - val * 136; };
          var d = "", i, t;
          for(i = 0; i <= 120; i++){
            t = i / 120;
            d += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(ent(t)).toFixed(1) + " ";
          }
          var pos = Math.round(p * 10);
          var strip = "";
          for(i = 0; i < 10; i++){
            strip += '<rect x="' + (46 + i * 20) + '" y="20" width="18" height="16" rx="3" fill="' +
                     (i < pos ? "#0f766e" : "#cbd5e1") + '"/>';
          }
          var lines;
          if(p <= 0 || p >= 1){
            lines = '<text x="258" y="84" font-size="9.5" fill="#334155">every row in the box is</text>' +
                    '<text x="258" y="98" font-size="9.5" fill="#334155">one class, so log₂1 = 0</text>' +
                    '<text x="258" y="134" font-size="13" font-weight="700" fill="#0f766e">H = 0.000 bit</text>' +
                    '<text x="258" y="150" font-size="9" fill="#64748b">the tree stops here</text>';
          } else {
            var a = -Math.log(p) / Math.LN2, b = -Math.log(1 - p) / Math.LN2;
            lines = '<text x="258" y="76" font-size="9.5" fill="#334155">H = −Σ p log₂ p</text>' +
                    '<text x="258" y="94" font-size="9.5" fill="#334155">= −' + p.toFixed(3) + ' log₂' + p.toFixed(3) + '</text>' +
                    '<text x="258" y="108" font-size="9.5" fill="#334155">  − ' + (1 - p).toFixed(3) + ' log₂' + (1 - p).toFixed(3) + '</text>' +
                    '<text x="258" y="126" font-size="9.5" fill="#334155">= ' + (p * a).toFixed(3) + ' + ' + ((1 - p) * b).toFixed(3) + '</text>' +
                    '<text x="258" y="148" font-size="13" font-weight="700" fill="#0f766e">H = ' + f3(h) + ' bit</text>';
          }
          return '<svg viewBox="0 0 400 240">' +
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
            '<text x="46" y="14" font-size="8.5" fill="#64748b">the box</text>' +
            strip +
            '<text x="256" y="32" font-size="9" fill="#64748b">' + pos + ' repaid / ' + (10 - pos) + ' defaulted</text>' +
            '<line x1="46" y1="196" x2="246" y2="196" stroke="#94a3b8"/>' +
            '<line x1="46" y1="196" x2="46" y2="44" stroke="#94a3b8"/>' +
            '<line x1="46" y1="' + Y(1).toFixed(1) + '" x2="246" y2="' + Y(1).toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="4 4"/>' +
            '<path d="' + d + '" fill="none" stroke="#0f766e" stroke-width="3"/>' +
            '<line x1="' + X(p).toFixed(1) + '" y1="' + Y(h).toFixed(1) + '" x2="' + X(p).toFixed(1) + '" y2="196" stroke="#b45309" stroke-dasharray="3 3"/>' +
            '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(h).toFixed(1) + '" r="5" fill="#b45309"/>' +
            '<text x="28" y="64" font-size="9" fill="#64748b">1.0</text>' +
            '<text x="36" y="199" font-size="9" fill="#64748b">0</text>' +
            '<text x="42" y="208" font-size="9" fill="#64748b">0</text>' +
            '<text x="134" y="208" font-size="9" fill="#64748b">0.5</text>' +
            '<text x="238" y="208" font-size="9" fill="#64748b">1</text>' +
            '<text x="46" y="226" font-size="9" fill="#64748b">p — share of repaid applicants in the box</text>' +
            '<text x="20" y="42" font-size="10" fill="#64748b">H</text>' +
            '<text x="94" y="176" font-size="9" fill="#94a3b8">worst case 1.000 at p = 0.5</text>' +
            '<rect x="252" y="52" width="140" height="106" rx="6" fill="#ffffff" stroke="#e2e8f0"/>' +
            lines +
            '</svg>';
        },
        note: function(v){
          var p = v.p, h = ent(p);
          if(p <= 0.001 || p >= 0.999){
            return "<b>p = " + p.toFixed(2) + " — pure box → H = 0.000 bit.</b> All rows share a class, so no question can split it further; a tree stops at this node.";
          }
          var a = -Math.log(p) / Math.LN2, b = -Math.log(1 - p) / Math.LN2;
          var state = Math.abs(p - 0.5) < 0.02 ? "the most mixed a 2-class box can be" :
                      (h > 0.7 ? "quite mixed — a split should pay" : "mostly one class — little left to gain");
          return "<b>H = " + p.toFixed(3) + " × " + a.toFixed(3) + " + " + (1 - p).toFixed(3) + " × " + b.toFixed(3) +
                 " = " + f3(h) + " bit</b> · " + state + ".";
        },
        q: "The 7-repaid / 3-defaulted box (H = 0.881) gains one more defaulter, becoming 7 repaid / 4 defaulted. Its entropy…",
        options: ["rises to 0.946 — the box is closer to 50/50",
                 "falls to 0.811 — fewer good loans means less mixing",
                 "stays 0.881 — entropy counts rows, not proportions",
                 "rises to 1.000 — any extra bad row doubles the uncertainty"],
        answer: 0,
        why: "p = 7/11 = 0.636, so H = −0.636 log₂0.636 − 0.364 log₂0.364 = 0.636(0.652) + 0.364(1.459) = 0.415 + 0.531 = 0.946. Moving the class split towards 50/50 always raises entropy; only purity lowers it."
      },

      /* ---------------- 2. information gain ---------------- */
      {
        title: "Did the split make it purer?",
        body: "<p>Parent 4 good / 4 bad → <b>H = 1.000</b>. Split it, then:</p><p style='font-size:14px;margin:6px 0'><b>Gain = parent H − Σ (child share × child H)</b></p><ul style='margin:4px 0 0 16px;padding:0;font-size:11.5px;line-height:1.6'><li>k=4 → both children pure → <b>Gain 1.000</b></li><li>k=1 → H 0.811 each → <b>0.189</b></li><li>k=2 → still 2/2 each → <b>0.000</b>, the split taught nothing</li></ul><p><em>Trap: always weight a child by its share of rows.</em></p>",
        sliders: [ {key:"k", label:"positives sent left (of 4)", min:0, max:4, step:1, value:1} ],
        draw: function(v){
          var k = Math.round(v.k);
          if(k < 0){ k = 0; }
          if(k > 4){ k = 4; }
          var lp = k, ln = 4 - k, rp = 4 - k, rn = k;
          var hL = ent(lp / 4), hR = ent(rp / 4);
          var gain = 1 - (0.5 * hL + 0.5 * hR);
          var cells = function(x0, pos, neg){
            var s = "", j = 0, i;
            for(i = 0; i < pos; i++){ s += '<rect x="' + (x0 + j * 20) + '" y="142" width="16" height="16" rx="3" fill="#0f766e"/>'; j++; }
            for(i = 0; i < neg; i++){ s += '<rect x="' + (x0 + j * 20) + '" y="142" width="16" height="16" rx="3" fill="#cbd5e1"/>'; j++; }
            return s;
          };
          var verdict = gain > 0.9 ? "both children pure — a perfect split" :
                        (gain > 0.05 ? "purer, but the rival split may beat 0.189" :
                                       "no purer than the parent — a useless split");
          return '<svg viewBox="0 0 400 240">' +
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
            '<rect x="150" y="18" width="100" height="38" rx="8" fill="#e2e8f0" stroke="#94a3b8"/>' +
            '<text x="162" y="34" font-size="11" fill="#334155">4 good, 4 bad</text>' +
            '<text x="162" y="49" font-size="9.5" fill="#475569">H(S) = 1.000 bit</text>' +
            '<line x1="200" y1="56" x2="115" y2="92" stroke="#94a3b8"/>' +
            '<line x1="200" y1="56" x2="285" y2="92" stroke="#94a3b8"/>' +
            '<rect x="40" y="92" width="150" height="42" rx="8" fill="#ffffff" stroke="#0f766e"/>' +
            '<text x="50" y="110" font-size="11" fill="#334155">left: ' + lp + ' good, ' + ln + ' bad</text>' +
            '<text x="50" y="126" font-size="9.5" fill="#0f766e">H = ' + f3(hL) + (hL === 0 ? " (pure)" : "") + '</text>' +
            '<rect x="210" y="92" width="150" height="42" rx="8" fill="#ffffff" stroke="#0f766e"/>' +
            '<text x="220" y="110" font-size="11" fill="#334155">right: ' + rp + ' good, ' + rn + ' bad</text>' +
            '<text x="220" y="126" font-size="9.5" fill="#0f766e">H = ' + f3(hR) + (hR === 0 ? " (pure)" : "") + '</text>' +
            cells(54, lp, ln) + cells(224, rp, rn) +
            '<text x="26" y="178" font-size="10" fill="#334155">Gain</text>' +
            meter(76, 166, 268, 16, gain, "#0f766e") +
            '<text x="350" y="179" font-size="11" fill="#334155">' + f3(gain) + '</text>' +
            '<text x="22" y="202" font-size="10.5" fill="#334155">Gain = 1.000 − (4/8 × ' + f3(hL) + ' + 4/8 × ' + f3(hR) + ') = ' + f3(gain) + '</text>' +
            '<text x="22" y="222" font-size="9.5" fill="#64748b">' + verdict + '</text>' +
            '</svg>';
        },
        note: function(v){
          var k = Math.round(v.k);
          var hL = ent(k / 4), hR = ent((4 - k) / 4);
          var gain = 1 - (0.5 * hL + 0.5 * hR);
          return "<b>Gain = 1.000 − (4/8 × " + f3(hL) + " + 4/8 × " + f3(hR) + ") = " + f3(gain) + " bit</b>" +
                 " · children are 4 and 4 rows, so the weights stay 0.5 each — at k = 2 the split buys you nothing.";
        },
        q: "Parent box: 8 rows, 4 good / 4 bad (H = 1.000). A split gives children of 4 rows each — 3 good + 1 bad, and 1 good + 3 bad (H = 0.811 each). The gain is…",
        options: ["0.189", "0.811", "1.000", "0.500"],
        answer: 0,
        why: "Gain = 1.000 − (4/8 × 0.811 + 4/8 × 0.811) = 1.000 − 0.811 = 0.189. Option 1 (0.811) is the child entropy you subtract, not the gain — the classic slip: forgetting that a child only counts in proportion to its share of rows."
      },

      /* ---------------- 3. Gini ---------------- */
      {
        title: "Gini: the same question, no log",
        body: "<p>Same question, no log — CART tries hundreds of splits, so it uses plain arithmetic.</p><p style='font-size:15px;margin:6px 0'><b>Gini = 1 − Σ p²</b> = chance two random rows disagree</p><p>Pure → <b>0</b>. Even 2-class → <b>0.500</b>. Three classes, 1/3 each → 1 − 3(0.111) = <b>0.667</b> (that box's entropy = 1.585).</p><p><em>Both rank splits the same way — Gini is just faster.</em></p>",
        sliders: [ {key:"c3", label:"rows of class C (A = B = 4)", min:0, max:8, step:1, value:4} ],
        draw: function(v){
          var c3 = Math.round(v.c3);
          if(c3 < 0){ c3 = 0; }
          if(c3 > 8){ c3 = 8; }
          var n = 8 + c3;
          var p1 = 4 / n, p2 = 4 / n, p3 = c3 / n;
          var sq = p1 * p1 + p2 * p2 + p3 * p3;
          var g = 1 - sq, e = entM([p1, p2, p3]);
          var W = 320, x0 = 40;
          return '<svg viewBox="0 0 400 240">' +
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
            '<text x="40" y="24" font-size="10.5" fill="#334155">the box: 4 A, 4 B, ' + c3 + ' C  (n = ' + n + ' rows)</text>' +
            '<rect x="' + x0 + '" y="32" width="' + (p1 * W).toFixed(1) + '" height="26" fill="#0f766e"/>' +
            '<rect x="' + (x0 + p1 * W).toFixed(1) + '" y="32" width="' + (p2 * W).toFixed(1) + '" height="26" fill="#b45309"/>' +
            '<rect x="' + (x0 + (p1 + p2) * W).toFixed(1) + '" y="32" width="' + (p3 * W).toFixed(1) + '" height="26" fill="#7c3aed"/>' +
            '<text x="' + x0 + '" y="74" font-size="9.5" fill="#334155">A: ' + f3(p1) + '</text>' +
            '<text x="' + (x0 + 86) + '" y="74" font-size="9.5" fill="#334155">B: ' + f3(p2) + '</text>' +
            '<text x="' + (x0 + 172) + '" y="74" font-size="9.5" fill="#334155">C: ' + f3(p3) + '</text>' +
            '<text x="' + x0 + '" y="98" font-size="10" fill="#334155">Gini</text>' +
            meter(84, 88, 190, 14, g / 0.6667, "#0f766e") +
            '<text x="280" y="99" font-size="11" fill="#0f766e">' + f3(g) + '</text>' +
            '<text x="' + x0 + '" y="126" font-size="10" fill="#334155">Entropy</text>' +
            meter(84, 116, 190, 14, e / 1.585, "#7c3aed") +
            '<text x="280" y="127" font-size="11" fill="#7c3aed">' + f3(e) + '</text>' +
            '<text x="' + x0 + '" y="148" font-size="9" fill="#64748b">bars scaled to each max: 0.667 and 1.585 bit</text>' +
            '<text x="24" y="176" font-size="10.5" fill="#334155">Σp² = ' + f3(p1 * p1) + ' + ' + f3(p2 * p2) + ' + ' + f3(p3 * p3) + ' = ' + f3(sq) + '</text>' +
            '<text x="24" y="196" font-size="10.5" fill="#334155">Gini = 1 − ' + f3(sq) + ' = ' + f3(g) + '</text>' +
            '<text x="24" y="216" font-size="10" fill="#64748b">at 4/4/4 this is 1 − 3(1/3)² = 0.667, the 3-class maximum</text>' +
            '</svg>';
        },
        note: function(v){
          var c3 = Math.round(v.c3), n = 8 + c3;
          var ps = [4 / n, 4 / n, c3 / n];
          return "Σp² = " + f3(ps[0] * ps[0]) + " + " + f3(ps[1] * ps[1]) + " + " + f3(ps[2] * ps[2]) +
                 " = " + f3(ps[0] * ps[0] + ps[1] * ps[1] + ps[2] * ps[2]) +
                 " → <b>Gini = " + f3(gini(ps)) + "</b> · entropy = " + f3(entM(ps)) + " bit. Set C = 4 for the even 3-class case (0.667 / 1.585).";
        },
        q: "Box A is 6 good / 6 bad; box B is 10 good / 2 bad. Which is the more mixed box, by Gini?",
        options: ["Box A — 0.500 against 0.278", "Box B — 0.500 against 0.278", "They tie at 0.500"],
        answer: 0,
        why: "A: 1 − 0.5² − 0.5² = 0.500. B: p = 10/12 = 0.833, so 1 − 0.833² − 0.167² = 1 − 0.694 − 0.028 = 0.278. A 10/2 box is already fairly pure, so it takes the smaller impurity — the usual slip is assuming “more rows of one class” means “more mixed”."
      },

      /* ---------------- 4. gain ratio ---------------- */
      {
      title: "Gain ratio: stop rewarding many branches",
      body: "<p><b>The problem.</b> Two candidates on 16 rows: <b>own home?</b> (2 branches) and <b>customer ID</b> (16 branches). The ID makes 16 children of one row each, so every child is pure and Gain = <b>1.000</b> — the highest possible score. Gain never asks how many branches it took.</p>"
        + "<p><b>The fix.</b> Charge rent per branch. <b>SplitInfo</b> is the entropy of the branch <i>sizes</i> — how much information the split spends just saying which branch a row went to. With k equal branches it is exactly log2 k: k=2 → 1, k=4 → 2, k=16 → 4.</p>"
        + "<p style='font-size:14px;margin:7px 0;background:#f0fdfa;border:1px solid #99e6d8;border-radius:8px;padding:7px 10px'><b>GainRatio = Gain ÷ SplitInfo</b></p>"
        + "<p>k=2 → 1.000 ÷ 1 = <b>1.000</b> · k=4 → <b>0.500</b> · k=8 → <b>0.333</b> · k=16 → 1.000 ÷ 4 = <b>0.250</b>. So the ID scores 0.250 and loses to own home at 1.000 — which is the whole point.</p>"
        + "<p><em>ID3 → gain · C4.5 → gain ratio · CART → Gini. Drag k and watch only the ratio move.</em></p>",
      sliders: [{ key: "t", label: "branches k = 2^t", min: 1, max: 4, step: 1, value: 3 }],
      draw: function (v) {
        var t = Math.round(v.t);
        if (t < 1) t = 1;
        if (t > 4) t = 4;
        var s = '<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="16" y="18" font-size="10" fill="#334155">16 rows (8 good, 8 bad) split into k equal, pure children</text>';
        s += '<text x="62" y="40" font-size="9" fill="#64748b">k</text>';
        s += '<text x="140" y="40" font-size="9" fill="#64748b">Gain</text>';
        s += '<text x="224" y="40" font-size="9" fill="#64748b">SplitInfo</text>';
        s += '<text x="316" y="40" font-size="9" fill="#64748b">Ratio</text>';
        for (var i = 1; i <= 4; i++) {
          var k = Math.pow(2, i), si = i, r = 1 / si;
          var y = 40 + i * 30;
          var on = (i === t);
          if (on) s += '<rect x="52" y="' + (y - 17) + '" width="332" height="25" rx="5" fill="#e6f7f2"/>';
          s += '<text x="62" y="' + y + '" font-size="11" font-weight="' + (on ? 700 : 400) + '" fill="' + (on ? "#0f5d57" : "#475467") + '">' + k + '</text>';
          s += '<text x="140" y="' + y + '" font-size="11" fill="#0f766e">1.000</text>';
          s += '<text x="224" y="' + y + '" font-size="11" fill="#b45309">' + si.toFixed(3) + '</text>';
          s += '<text x="316" y="' + y + '" font-size="11" font-weight="' + (on ? 700 : 400) + '" fill="#7c3aed">' + r.toFixed(3) + '</text>';
        }
        s += '<text x="16" y="176" font-size="9" fill="#64748b">SplitInfo = log2 k = ' + t + ' when k = ' + Math.pow(2, t) + '</text>';
        s += '<text x="16" y="200" font-size="9.5" fill="#334155">Gain stays 1.000 for every k — it is blind to the branch count.</text>';
        s += '<text x="16" y="222" font-size="9.5" fill="#64748b">C4.5 divides by SplitInfo, so the ID falls to 0.250.</text>';
        s += '</svg>';
        return s;
      },
      note: function (v) {
        var t = Math.round(v.t);
        if (t < 1) t = 1;
        if (t > 4) t = 4;
        return "k = " + Math.pow(2, t) + " branches -> SplitInfo = log2 k = " + t
          + ", so GainRatio = 1.000 / " + t + " = " + (1 / t).toFixed(3)
          + ". Raise k and only the ratio falls — that is C4.5 refusing to pay for fragmentation.";
      },
      q: "On the same 16 rows, “own home?” scores Gain 1.000 with SplitInfo 1.000, while “customer ID” scores Gain 1.000 with SplitInfo 4.000. Which algorithm rejects the ID, and why?",
      options: [
        "C4.5 — its gain ratio is 0.250 against 1.000",
        "ID3 — its gain ratio is 0.250 against 1.000",
        "CART — Gini is 0 for the ID attribute",
        "Neither — the gains are equal, so either attribute is fine"
      ],
      answer: 0,
      why: "C4.5 divides gain by SplitInfo: the ID's 4.000 drags 1.000 down to 0.250, while own home keeps 1.000. ID3 uses plain gain and would happily pick the ID, so option 2 has the right number attached to the wrong algorithm. Option 4 is the trap of thinking equal gain means equal value."
    }
    ]
  });
})();
