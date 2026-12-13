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
      /* ---------------- 1. entropy ---------------- */
      {
        title: "How mixed is this box?",
        body: "<p><b>Situation:</b> a box of 10 loan applications — 7 repaid, 3 defaulted. Before splitting it, the tree needs one number for <em>how mixed is this box?</em>, so it can later check whether a split helped.</p>" +
          "<p>Entropy is that number: <code>H = −Σ p log₂ p</code>, with p the share of each class.</p>" +
          "<ul style='margin:6px 0 0 16px;padding:0;font-size:11.5px;line-height:1.5'>" +
          "<li style='margin-bottom:4px'><b>Pure box</b> (10 repaid, 0 defaulted): H = 0 — nothing left to separate.</li>" +
          "<li><b>Even box</b> (5 and 5): H = −0.5(−1) − 0.5(−1) = <b>1.000</b> bit — the maximum.</li></ul>" +
          "<p style='margin-top:6px'>The 7/3 box: H = −0.7 log₂0.7 − 0.3 log₂0.3 = 0.7(0.515) + 0.3(1.737) = 0.360 + 0.521 = <b>0.881</b>. Drag p and the marker slides down the curve to 0 at both ends.</p>" +
          "<p><em>Hook: entropy = the bits of yes/no questions still needed to sort the box.</em></p>" +
          "<p>Exam phrasing: “before the split, H(S) = 0.881” — quote the number, not just the formula.</p>",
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
        body: "<p><b>Situation:</b> the 4-good / 4-bad box scores H = 1.000 — as mixed as possible. You split it on a question (“income over 50k?”) and get two smaller boxes. Did they get purer, and was that worth a split? <b>Information gain</b> answers in bits.</p>" +
          "<p>Do it in this order: (1) parent H = 1.000; (2) each child's H; (3) weight each child by <em>its share of rows</em>; (4) subtract. The slider sends k of the 4 positives to the left child.</p>" +
          "<ul style='margin:6px 0 0 16px;padding:0;font-size:11.5px;line-height:1.5'>" +
          "<li style='margin-bottom:4px'><b>k = 4</b> → left 4/0, right 0/4, both pure (H = 0): Gain = 1.000 − (0.5×0 + 0.5×0) = <b>1.000</b>.</li>" +
          "<li style='margin-bottom:4px'><b>k = 1</b> → left 3/1, right 1/3, H = 0.811 each: Gain = 1.000 − (0.5×0.811 + 0.5×0.811) = <b>0.189</b>.</li>" +
          "<li><b>k = 2</b> → both children 2/2, still H = 1.000: Gain = 1.000 − 1.000 = <b>0.000</b> — the split taught nothing.</li></ul>" +
          "<p style='margin-top:6px'><em>Hook: gain = parent impurity − row-weighted impurity of the children. Always weight a child by its share of rows.</em></p>",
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
        body: "<p><b>Situation:</b> CART is about to try hundreds of candidate splits, and every log₂ in the entropy formula costs time. It needs the same “how mixed is this box?” number from plain arithmetic.</p>" +
          "<p>Recipe: square each class share, add the squares, subtract that sum from 1 — <code>Gini = 1 − Σ p<sub>k</sub>²</code>, the chance two random rows in the box disagree. Pure box: 1 − 1² = <b>0</b>. Even 2-class box: 1 − 0.25 − 0.25 = <b>0.500</b>.</p>" +
          "<p>Three-class worked case — 4 A's, 4 B's, 4 C's, so each share is 1/3: Gini = 1 − (0.333² + 0.333² + 0.333²) = 1 − (0.111 + 0.111 + 0.111) = 1 − 0.333 = <b>0.667</b>. The same box's entropy is 3 × 0.333 × log₂3 = <b>1.585</b> bit.</p>" +
          "<p><b>Gini vs entropy:</b> both are 0 when pure and largest when balanced (Gini caps at 1 − 1/c = 0.667 here, entropy at log₂c = 1.585), so they normally rank splits the same way. Gini is pure arithmetic and leans towards isolating the biggest class; the log makes entropy punish a very mixed child harder.</p>" +
          "<p><em>Hook: Gini = “chance a random pair disagrees”; entropy = “bits still needed”.</em></p>",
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
        body: "<p><b>Situation:</b> two candidates for the root split — “own home?” (2 values) and “customer ID” (16 values). On a 16-row box the ID shatters it into 16 single-row children, every one pure, so plain Gain = <b>1.000</b> and ID wins. It is useless on new rows: Gain never notices how many branches it created.</p>" +
          "<p>What C4.5 literally does: (1) compute the gain as usual; (2) compute how evenly the split shards the rows, <code>SplitInfo = −Σ (|S_v|/|S|) log₂(|S_v|/|S|)</code>; (3) divide — <code>GainRatio = Gain / SplitInfo</code>.</p>" +
          "<p>Substitute into that: 16 equal branches give SplitInfo = 16 × (1/16 × log₂16) = 16 × 0.250 = <b>4.000</b>, so GainRatio = 1.000 ÷ 4.000 = <b>0.250</b>. Two equal branches give SplitInfo = 2 × (0.5 × 1.000) = 1.000 and ratio = <b>1.000</b> — same gain, four times the score.</p>" +
          "<p>Drag the slider (k = 2, 4, 8, 16 equal pure children) and watch Gain pinned at 1.000 while the ratio falls.</p>" +
          "<p><em>Hook: gain ratio = gain per branch created.</em> Exam naming: <b>ID3 → gain · C4.5 → gain ratio · CART → Gini</b>.</p>",
        sliders: [ {key:"t", label:"branch count exponent t (k = 2ᵗ)", min:1, max:4, step:1, value:1} ],
        draw: function(v){
          var t = Math.round(v.t);
          if(t < 1){ t = 1; }
          if(t > 4){ t = 4; }
          var k = Math.pow(2, t);
          var size = 16 / k;
          var gain = 1.0, si = t, ratio = gain / si;
          var C = 320 / k;
          var chips = "", i;
          for(i = 0; i < k; i++){
            var cx = 40 + i * C;
            var fill = (i < k / 2) ? "#0f766e" : "#94a3b8";
            chips += '<rect x="' + (cx + 1).toFixed(1) + '" y="32" width="' + (C - 2).toFixed(1) + '" height="22" rx="3" fill="' + fill + '"/>';
            if(C >= 34){
              chips += '<text x="' + (cx + 4).toFixed(1) + '" y="47" font-size="8.5" fill="#ffffff">' + size + (i < k / 2 ? " good" : " bad") + '</text>';
            }
          }
          return '<svg viewBox="0 0 400 240">' +
            '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
            '<text x="40" y="22" font-size="10.5" fill="#334155">“customer ID” on 16 rows → k = ' + k + ' pure children of ' + size + (size === 1 ? ' row' : ' rows') + '</text>' +
            chips +
            '<text x="16" y="82" font-size="10" fill="#334155">Gain</text>' +
            meter(96, 70, 200, 14, gain, "#0f766e") +
            '<text x="302" y="81" font-size="10.5" fill="#0f766e">' + f3(gain) + '</text>' +
            '<text x="16" y="112" font-size="10" fill="#334155">SplitInfo</text>' +
            meter(96, 100, 200, 14, si / 4, "#b45309") +
            '<text x="302" y="111" font-size="10.5" fill="#b45309">' + f3(si) + '</text>' +
            '<text x="16" y="142" font-size="10" fill="#334155">GainRatio</text>' +
            meter(96, 130, 200, 14, ratio, "#7c3aed") +
            '<text x="302" y="141" font-size="10.5" fill="#7c3aed">' + f3(ratio) + '</text>' +
            '<text x="16" y="168" font-size="10" fill="#334155">SplitInfo = ' + k + ' × (1/' + k + ' × ' + si.toFixed(3) + ') = ' + f3(si) + '</text>' +
            '<text x="16" y="188" font-size="10" fill="#334155">GainRatio = 1.000 ÷ ' + f3(si) + ' = ' + f3(ratio) + '</text>' +
            '<text x="16" y="210" font-size="9.5" fill="#64748b">Gain is blind to branch count — it reads 1.000 for all four settings.</text>' +
            '<text x="16" y="228" font-size="9.5" fill="#64748b">ID3 → gain · C4.5 → gain ratio · CART → Gini.</text>' +
            '</svg>';
        },
        note: function(v){
          var t = Math.round(v.t), k = Math.pow(2, t);
          return "k = " + k + " → SplitInfo = " + k + " × (1/" + k + " × " + t.toFixed(3) + ") = " + t.toFixed(3) +
                 " · <b>GainRatio = 1.000 ÷ " + t.toFixed(3) + " = " + f3(1 / t) + "</b>" +
                 " · the same 1.000 gain, divided by the number of branches it needed.";
        },
        q: "On the same 16 rows, “own home?” scores Gain 1.000 with SplitInfo 1.000, and “customer ID” scores Gain 1.000 with SplitInfo 4.000. Which algorithm rejects the ID, and why?",
        options: ["C4.5 — its gain ratio is 0.250 against 1.000",
                 "ID3 — its gain ratio is 0.250 against 1.000",
                 "CART — Gini is 0 for the ID attribute",
                 "All three keep the ID, because its gain is 1.000"],
        answer: 0,
        why: "C4.5 divides the gain by SplitInfo: 1.000/4.000 = 0.250 for ID against 1.000/1.000 = 1.000 for home ownership, so the 2-value attribute wins. ID3 would keep the ID (plain gain ties at 1.000, and it breaks ties towards more values); CART uses Gini, which is 0 for that split on the children but still prefers binary splits."
      }
    ]
  });
})();
