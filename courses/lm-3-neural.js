/* SEEM4630 — LM step 3: neural language models and decoding.
   One file, no libraries, no imports. Helpers are local to this course. */
window.COURSES = window.COURSES || [];

function lmSoft(z, tau) {
  var i, m = -Infinity, s = 0, e = [];
  for (i = 0; i < z.length; i++) { if (z[i] / tau > m) m = z[i] / tau; }
  for (i = 0; i < z.length; i++) { e[i] = Math.exp(z[i] / tau - m); s += e[i]; }
  for (i = 0; i < z.length; i++) { e[i] = e[i] / s; }
  return e;
}
function lmArrow(x1, x2, y, col) {
  return '<line x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - 6) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"/>' +
    '<polygon points="' + (x2 - 7) + ',' + (y - 4) + ' ' + x2 + ',' + y + ' ' + (x2 - 7) + ',' + (y + 4) + '" fill="' + col + '"/>';
}
function lmOrder(p) {
  return [0, 1, 2, 3, 4].sort(function (a, b) { return p[b] - p[a]; });
}
function lmClamp(n, lo, hi) { return n < lo ? lo : (n > hi ? hi : n); }

var lmNext = ["mat", "floor", "sofa", "bed", "moon"];
var lmZ = [2.4, 1.2, 0.6, 0.1, -0.9];
var lmTok = ["The", "cat", "sat", "on", "the", "mat"];
var lmWts = [
  [0.9, 0.6, 0.2, 0.1, 0.2, 0.1],
  [0.3, 0.9, 0.7, 0.2, 0.1, 0.4],
  [0.2, 1.1, 0.6, 0.4, 0.1, 0.9],
  [0.1, 0.2, 0.9, 0.5, 0.3, 0.6],
  [0.1, 0.2, 0.3, 0.4, 0.8, 0.9],
  [0.1, 0.4, 0.9, 0.7, 0.6, 0.6]
];

window.COURSES.push({
  id: "lm-neural",
  topic: "lm",
  order: 3, prio: 4,
  title: "Neural language models and decoding",
  steps: [
    {
      title: "Embed → hidden → softmax",
      body: "<p><b>Situation:</b> you type <code>the small blue ___</code>, and the model has to put a probability on each of 30 000 words so you can pick one.</p><p>What a neural LM literally does, in order:</p><ul><li><b>Look up</b> the last k words as vectors — the <em>embedding</em> table.</li><li><b>Mix</b> them in one <b>hidden</b> layer (tanh).</li><li><b>Score</b> every vocabulary word, then <b>softmax</b> the scores into probabilities that sum to 1.</li></ul><p>A count-based 5-gram does the same job by lookup: it stores one row per context. With a 30 000-word vocabulary there are 8×10<sup>17</sup> possible 4-word prefixes, and a 1M-word corpus fills only about 210 000 of them — the rest have count 0, so the count model returns 0 or backs off to a shorter history.</p><p><b>Hook:</b> an n-gram memorises, a neural net interpolates — one shared weight matrix means what it learned from <code>small blue cat</code> also scores <code>small red cat</code>.</p>",
      sliders: [ {key:"k", label:"how many previous words (k)", min:1, max:4, step:1, value:2} ],
      draw: function (v) {
        var k = lmClamp(Math.round(v.k), 1, 4), i, j;
        var words = ["the", "small", "blue", "cat"], ctx = [];
        for (i = 4 - k; i < 4; i++) { ctx.push(words[i]); }
        var p = lmSoft([2.4, 1.2, 0.6, 0.1, -0.9], 1 / (1 + 0.3 * (k - 1)));
        var LW = ["sat", "slept", "purred", "ran", "mat"];
        var s = '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        var th = 22, gap = 6, tot = ctx.length * th + (ctx.length - 1) * gap, top = 120 - tot / 2;
        s += '<text x="8" y="' + (top - 8) + '" font-size="8" fill="#64748b">last ' + k + ' word' + (k > 1 ? "s" : "") + '</text>';
        for (j = 0; j < ctx.length; j++) {
          var ty = top + j * (th + gap);
          s += '<rect x="8" y="' + ty + '" width="64" height="' + th + '" rx="5" fill="#e6fffb" stroke="#0f766e"/>';
          s += '<text x="40" y="' + (ty + 15) + '" font-size="11" fill="#0f766e" text-anchor="middle">' + ctx[j] + '</text>';
        }
        s += lmArrow(74, 88, 120, "#94a3b8");
        s += '<rect x="90" y="86" width="74" height="68" rx="8" fill="#f1f5f9" stroke="#94a3b8"/>';
        s += '<text x="127" y="101" font-size="10" fill="#334155" text-anchor="middle">embed</text>';
        s += '<text x="127" y="119" font-size="9" fill="#475569" text-anchor="middle">0.2 −0.5</text>';
        s += '<text x="127" y="132" font-size="9" fill="#475569" text-anchor="middle">−0.1 0.8</text>';
        s += '<text x="127" y="145" font-size="9" fill="#475569" text-anchor="middle">0.4 0.1</text>';
        s += lmArrow(166, 180, 120, "#94a3b8");
        s += '<rect x="180" y="86" width="72" height="68" rx="8" fill="#f1f5f9" stroke="#94a3b8"/>';
        s += '<text x="216" y="101" font-size="10" fill="#334155" text-anchor="middle">hidden</text>';
        s += '<circle cx="198" cy="122" r="7" fill="#ccfbf1" stroke="#0f766e"/>';
        s += '<circle cx="216" cy="122" r="7" fill="#ccfbf1" stroke="#0f766e"/>';
        s += '<circle cx="234" cy="122" r="7" fill="#ccfbf1" stroke="#0f766e"/>';
        s += '<text x="216" y="145" font-size="8" fill="#475569" text-anchor="middle">tanh</text>';
        s += lmArrow(254, 268, 120, "#94a3b8");
        s += '<text x="268" y="48" font-size="9" fill="#0f766e">softmax → p(next)</text>';
        for (j = 0; j < 5; j++) {
          var ry = 66 + j * 24;
          s += '<text x="270" y="' + (ry + 9) + '" font-size="8" fill="#475569">' + LW[j] + '</text>';
          s += '<rect x="304" y="' + ry + '" width="70" height="12" rx="3" fill="#e2e8f0"/>';
          s += '<rect x="304" y="' + ry + '" width="' + Math.max(p[j] * 70, 0.5).toFixed(1) + '" height="12" rx="3" fill="#0f766e"/>';
          s += '<text x="378" y="' + (ry + 9) + '" font-size="7" fill="#334155">' + (p[j] * 100).toFixed(0) + '%</text>';
        }
        s += '<text x="8" y="216" font-size="8" fill="#94a3b8">one shared weight matrix serves every context</text>';
        return '<svg viewBox="0 0 400 240">' + s + '</svg>';
      },
      note: function (v) {
        var k = lmClamp(Math.round(v.k), 1, 4), i = k - 1;
        var rows = ["30 000", "9×10⁸", "2.7×10¹³", "8×10¹⁷"];
        var seen = ["about 40", "about 1 900", "about 24 000", "about 210 000"];
        var p1 = lmSoft([2.4, 1.2, 0.6, 0.1, -0.9], 1 / (1 + 0.3 * (k - 1)))[0];
        return "<b>k = " + k + "</b> · a count table needs one row per possible " + k + "-word prefix: " + rows[i] +
          ", and a 1M-word corpus fills only " + seen[i] + " of them — the other rows are 0, so it must back off. " +
          "The neural net stores no rows: it gives “sat” p = " + (p1 * 100).toFixed(0) + "% here" +
          (k < 4 ? ", rising to 87% at k = 4 as the context pins the answer down." : " — the most that 4 words of context can tell it.");
      },
      q: "A count-based 5-gram has never seen the prefix “the small blue cat”: its count is 0. Why does the neural LM still score that prefix?",
      options: [
        "It maps words to vectors and reuses one shared weight matrix, so “small red cat” already taught it almost the same thing",
        "It falls back to the unigram counts of the vocabulary, which are always non-zero",
        "It does not — both models return probability 0 on an unseen prefix"
      ],
      answer: 0,
      why: "Counting is sparse by construction: 8×10¹⁷ possible 4-word prefixes, ~210 000 filled by a 1M-word corpus, so an unseen prefix has count 0 and needs back-off. The neural net has no per-prefix rows — its parameters are shared, so similar words and similar contexts support each other. Option 2 describes back-off, which is the count model's fix, not the neural one's."
    },
    {
      title: "Temperature: the courage dial",
      body: "<p><b>Situation:</b> the model must finish <code>The cat sat on the ___</code>. Its five best words score 2.4, 1.2, 0.6, 0.1, −0.9 — raw scores, not probabilities.</p><p>What you literally do: divide every score by the temperature τ, then softmax. Dividing by a small τ stretches the gaps; a large τ shrinks them.</p><p>The dial you would actually turn, with what each setting does on these five scores:</p><ul><li><b>τ = 0.2</b> — gaps ×5, so “mat” takes <b>99.7%</b>: it always picks the favourite, the same sentence every run.</li><li><b>τ = 0.7</b> — “mat” <b>76.8%</b>, “floor” <b>13.8%</b>: confident, still able to vary.</li><li><b>τ = 3.0</b> — “mat” only <b>33.2%</b> against 20% for five equal words: it babbles.</li></ul><p><b>Hook:</b> τ is a courage dial — turned down it is timid and repetitive, turned up it is drunk.</p>",
      sliders: [ {key:"tau", label:"temperature τ (dial)", min:0.1, max:3, step:0.05, value:1} ],
      actions: [
        { label: "τ = 0.2 — always the favourite", run: function (st, v) { v.tau = 0.2; } },
        { label: "τ = 0.7 — confident", run: function (st, v) { v.tau = 0.7; } },
        { label: "τ = 1.0 — balanced", run: function (st, v) { v.tau = 1; } },
        { label: "τ = 3.0 — babble", run: function (st, v) { v.tau = 3; } }
      ],
      draw: function (v) {
        var tau = v.tau, j, X = function (t) { return 45 + (t - 0.1) / 2.9 * 333; };
        var p = lmSoft(lmZ, tau), mx = -1, mi = 0;
        for (j = 0; j < 5; j++) { if (p[j] > mx) { mx = p[j]; mi = j; } }
        var base = 178, maxH = 116, s = '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="45" y="34" font-size="8" fill="#64748b">p = softmax(z / τ) · z = (2.4, 1.2, 0.6, 0.1, −0.9)</text>';
        s += '<line x1="45" y1="54" x2="45" y2="' + base + '" stroke="#94a3b8"/>';
        s += '<line x1="45" y1="' + base + '" x2="378" y2="' + base + '" stroke="#94a3b8"/>';
        var uy = base - 0.2 * maxH;
        s += '<line x1="45" y1="' + uy.toFixed(1) + '" x2="378" y2="' + uy.toFixed(1) + '" stroke="#b45309" stroke-dasharray="4 4"/>';
        s += '<text x="378" y="' + (uy - 4).toFixed(1) + '" font-size="8" fill="#b45309" text-anchor="end">uniform 0.20</text>';
        for (j = 0; j < 5; j++) {
          var bx = 45 + j * 65 + 13.5, h = Math.max(p[j] * maxH, 0.8), by = base - h;
          s += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="38" height="' + h.toFixed(1) + '" rx="3" fill="' + (j === mi ? "#0f766e" : "#7dd3c0") + '"/>';
          s += '<text x="' + (bx + 19).toFixed(1) + '" y="' + (by - 5).toFixed(1) + '" font-size="8" fill="#334155" text-anchor="middle">' + (p[j] * 100).toFixed(1) + '%</text>';
          s += '<text x="' + (bx + 19).toFixed(1) + '" y="' + (base + 14) + '" font-size="9" fill="#475569" text-anchor="middle">' + lmNext[j] + '</text>';
        }
        s += '<text x="45" y="204" font-size="7.5" fill="#0f766e">the τ dial ↓ always the favourite · ↑ babble</text>';
        s += '<line x1="45" y1="216" x2="378" y2="216" stroke="#e2e8f0" stroke-width="3"/>';
        s += '<line x1="45" y1="216" x2="' + X(tau).toFixed(1) + '" y2="216" stroke="#0f766e" stroke-width="3"/>';
        var marks = [0.2, 1, 3], labs = ["0.2", "1.0", "3.0"];
        for (j = 0; j < 3; j++) {
          s += '<line x1="' + X(marks[j]).toFixed(1) + '" y1="211" x2="' + X(marks[j]).toFixed(1) + '" y2="221" stroke="#94a3b8"/>';
          s += '<text x="' + X(marks[j]).toFixed(1) + '" y="232" font-size="7.5" fill="#64748b" text-anchor="middle">' + labs[j] + '</text>';
        }
        s += '<circle cx="' + X(tau).toFixed(1) + '" cy="216" r="4.5" fill="#b45309" stroke="#ffffff"/>';
        return '<svg viewBox="0 0 400 240">' + s + '</svg>';
      },
      note: function (v) {
        var tau = v.tau, p = lmSoft(lmZ, tau), msg;
        if (tau <= 0.35) { msg = "at this setting it always picks the favourite (“mat” " + (p[0] * 100).toFixed(1) + "%), so every run gives the same sentence — greedy."; }
        else if (tau >= 2.2) { msg = "“mat” is only " + (p[0] * 100).toFixed(1) + "% against 20% uniform, so a third of the time you draw a word nobody would say — babble."; }
        else { msg = "“mat” " + (p[0] * 100).toFixed(1) + "%, “floor” " + (p[1] * 100).toFixed(1) + "%, “moon” " + (p[4] * 100).toFixed(1) + "% — sensible, with room to vary."; }
        return "<b>τ = " + tau.toFixed(2) + "</b> · z/τ = (" + (2.4 / tau).toFixed(1) + ", " + (1.2 / tau).toFixed(1) + ", …) · " + msg +
          " Presets on these same five scores: τ = 0.2 → 99.7% · τ = 0.7 → 76.8% · τ = 1.0 → 62.4% · τ = 3.0 → 33.2%.";
      },
      q: "p₁ is 0.88 at τ = 1. What happens to p₁ at τ = 2, with the logits z = (2, 0) unchanged?",
      options: [
        "It falls to about 0.73 — dividing by 2 halves the gap between the scores",
        "It falls to 0.50 — a doubled temperature always gives two equal words",
        "It stays 0.88 — temperature only rescales the scores, not the probabilities",
        "It rises to about 0.96 — a bigger τ makes the model more confident"
      ],
      answer: 0,
      why: "Divide first: z/τ = (1, 0), so p₁ = e¹/(e¹+e⁰) = 0.731. τ = 1 gave 0.881 and τ → ∞ would give exactly 0.50 — bigger τ flattens, smaller τ sharpens, and 0.50 is only reached in the limit (option 2), while option 3 has the direction backwards."
    },
    {
      title: "Greedy, top-k and top-p",
      body: "<p><b>Situation:</b> softmax has given all 50 000 words a probability, and you must output exactly one token. Take the argmax and the same prompt always gives the same text; draw from all 50 000 and the 0.001% tail walks in.</p><p>Three fixes, and what you literally do:</p><ul><li><b>Greedy</b> — output the argmax. Free, but the same prompt repeats forever.</li><li><b>Top-k</b> — keep the k best words, rescale them to sum to 1, draw one. A fixed-width cut: k = 1 is greedy, k = 50 000 is back to junk.</li><li><b>Top-p (nucleus)</b> — sort best to worst, then keep adding words while the running total is still <em>below</em> p: the <b>smallest set of words that covers p</b> of the probability. Only that set survives; rescale and draw.</li></ul><p>On these five words the running totals are 0.62, 0.81, 0.91 — so top-p = 0.90 stops at <b>3 words</b>, while top-k = 2 stops at 2. A confident step stops after 1 word; a vague one needs about 20.</p><p><b>Hook:</b> top-k keeps a fixed count; top-p keeps enough words to cover p of the belief.</p>",
      sliders: [
        {key:"kk", label:"top-k", min:1, max:5, step:1, value:2},
        {key:"pp", label:"top-p (nucleus)", min:0.1, max:1, step:0.05, value:0.9}
      ],
      draw: function (v) {
        var p = lmSoft(lmZ, 1), i, j;
        var kk = lmClamp(Math.round(v.kk), 1, 5), pp = v.pp, order = lmOrder(p);
        var inK = [0, 0, 0, 0, 0], inP = [0, 0, 0, 0, 0], cum = 0, kept = 0;
        for (i = 0; i < kk; i++) { inK[order[i]] = 1; }
        for (i = 0; i < 5; i++) { inP[order[i]] = 1; kept++; cum += p[order[i]]; if (cum >= pp - 0.0000001) { break; } }
        var s = '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="45" y="16" font-size="9" fill="#64748b">sorted best → worst: keep words until the total covers p</text>';
        var cx = 45, wTot = 333;
        for (i = 0; i < 5; i++) {
          var w = Math.max(p[order[i]] * wTot, 0.6);
          s += '<rect x="' + cx.toFixed(1) + '" y="26" width="' + w.toFixed(1) + '" height="18" fill="' + (i < kept ? "#0f766e" : "#cbd5e1") + '"/>';
          if (w > 30) { s += '<text x="' + (cx + w / 2).toFixed(1) + '" y="39" font-size="6.5" fill="#ffffff" text-anchor="middle">' + lmNext[order[i]] + ' ' + (p[order[i]] * 100).toFixed(0) + '%</text>'; }
          cx += w;
        }
        var xCut = 45 + pp * wTot;
        s += '<line x1="' + xCut.toFixed(1) + '" y1="20" x2="' + xCut.toFixed(1) + '" y2="50" stroke="#b45309" stroke-width="2" stroke-dasharray="3 3"/>';
        var lx = lmClamp(xCut, 108, 330);
        s += '<text x="' + lx.toFixed(1) + '" y="62" font-size="8" fill="#b45309" text-anchor="middle">p = ' + pp.toFixed(2) + ' → ' + kept + ' word' + (kept > 1 ? "s" : "") + ' (' + cum.toFixed(2) + ')</text>';
        var base = 182, maxH = 90;
        s += '<line x1="45" y1="94" x2="45" y2="' + base + '" stroke="#94a3b8"/>';
        s += '<line x1="45" y1="' + base + '" x2="378" y2="' + base + '" stroke="#94a3b8"/>';
        for (j = 0; j < 5; j++) {
          var bx = 45 + j * 65 + 13.5, h = Math.max(p[j] * maxH, 0.8), by = base - h;
          s += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="38" height="' + h.toFixed(1) + '" rx="3" fill="' + (inK[j] ? "#0f766e" : "#cbd5e1") + '"/>';
          s += '<text x="' + (bx + 19).toFixed(1) + '" y="' + (by - 5).toFixed(1) + '" font-size="8" fill="#334155" text-anchor="middle">' + (p[j] * 100).toFixed(0) + '%</text>';
          s += '<text x="' + (bx + 19).toFixed(1) + '" y="196" font-size="9" fill="#475569" text-anchor="middle">' + lmNext[j] + '</text>';
          if (inK[j]) { s += '<text x="' + (bx + 8).toFixed(1) + '" y="210" font-size="9" fill="#0f766e" text-anchor="middle">k</text>'; }
          if (inP[j]) { s += '<text x="' + (bx + 30).toFixed(1) + '" y="210" font-size="9" fill="#b45309" text-anchor="middle">p</text>'; }
        }
        s += '<text x="8" y="228" font-size="7.5" fill="#94a3b8">teal bar = kept by top-k · p badge = kept by nucleus · k badge = in both</text>';
        return '<svg viewBox="0 0 400 240">' + s + '</svg>';
      },
      note: function (v) {
        var p = lmSoft(lmZ, 1), i, order = lmOrder(p);
        var kk = lmClamp(Math.round(v.kk), 1, 5), pp = v.pp;
        var setK = [], setP = [], sk = 0, cum = 0, sp = 0, run = 0, kTxt = [], pTxt = [], cumTxt = [];
        for (i = 0; i < 5; i++) { run += p[order[i]]; cumTxt.push(run.toFixed(2)); }
        for (i = 0; i < kk; i++) { setK.push(order[i]); sk += p[order[i]]; }
        for (i = 0; i < 5; i++) { setP.push(order[i]); cum += p[order[i]]; if (cum >= pp - 0.0000001) { break; } }
        for (i = 0; i < setP.length; i++) { sp += p[setP[i]]; }
        for (i = 0; i < setK.length; i++) { kTxt.push(lmNext[setK[i]] + " " + (p[setK[i]] / sk * 100).toFixed(0) + "%"); }
        for (i = 0; i < setP.length; i++) { pTxt.push(lmNext[setP[i]] + " " + (p[setP[i]] / sp * 100).toFixed(0) + "%"); }
        return "<b>Sorted:</b> mat 0.62 · floor 0.19 · sofa 0.10 · bed 0.06 · moon 0.02. <b>Cumulative:</b> " + cumTxt.join(", ") + ". " +
          "<b>top-p = " + pp.toFixed(2) + "</b> keeps the smallest set covering " + pp.toFixed(2) + " → <b>" + setP.length + " word" + (setP.length > 1 ? "s" : "") +
          "</b> (" + cum.toFixed(2) + " ≥ " + pp.toFixed(2) + "), rescaled to " + pTxt.join(" / ") + ". " +
          "<b>top-k = " + kk + "</b> keeps the top " + setK.length + " instead → " + kTxt.join(" / ") + ". " +
          "Greedy is top-1: always “" + lmNext[order[0]] + "”, so the prompt repeats forever.";
      },
      q: "Four words have probabilities 0.50, 0.30, 0.15, 0.05. With top-p = 0.8, which set is the nucleus and how is it rescaled?",
      options: [
        "The smallest set covering 0.8 — the top two (0.50 then 0.80), rescaled to 0.625 and 0.375",
        "Only the top word, rescaled to 1.0",
        "The top three (cumulative 0.95), rescaled to 0.53, 0.32, 0.16",
        "All four, because nucleus sampling only rescales and never drops words"
      ],
      answer: 0,
      why: "Add words best-first until the running total reaches p: 0.50 < 0.80, then 0.80 ≥ 0.80 → stop, so the nucleus is two words. Rescale by their mass: 0.50/0.80 = 0.625, 0.30/0.80 = 0.375. Option 3 is the trap: it keeps adding until the total strictly exceeds p instead of stopping at ≥ p."
    },
    {
      title: "Attention — background only, not examined",
      body: "<p><b>Situation:</b> in <code>The cat sat on the mat</code>, why does <b>sat</b> take its meaning from <b>cat</b> and not from <b>mat</b>?</p><p>What attention literally does at each position:</p><ul><li>Compare that position's <b>query</b> with a <b>key</b> for every visible token — one dot product each, so 6 scores for 6 tokens.</li><li><b>Softmax</b> those 6 scores into weights — the same softmax as step 2, but over tokens instead of over the vocabulary.</li><li>Output a weighted mix of the tokens' <b>values</b>. “sat” ends up mostly “cat”.</li></ul><p>Stack that with a feed-forward layer, residuals and layer norm, repeat for dozens of layers, and the last one feeds the vocabulary softmax from step 1. Three limits to quote:</p><ul><li><b>Context window</b> — a hard cap: in a 4 000-token window the 4 001st token is invisible, not “forgotten”.</li><li><b>Hallucination</b> — training rewards likely text, not true text, so it invents a citation with perfect confidence.</li><li><b>Cost</b> — the score table is L×L: 6 tokens = 36 cells, 4 000 tokens = 16 000 000 cells.</li></ul>",
      sliders: [ {key:"q", label:"which token is the query", min:0, max:5, step:1, value:2} ],
      draw: function (v) {
        var qi = lmClamp(Math.round(v.q), 0, 5), j;
        var w = lmSoft(lmWts[qi], 1);
        var s = '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="8" y="26" font-size="10" fill="#0f766e">query “' + lmTok[qi] + '” → weight on each of the 6 tokens</text>';
        for (j = 0; j < 6; j++) {
          var y = 46 + j * 26;
          if (j === qi) { s += '<rect x="4" y="' + (y - 4) + '" width="382" height="22" rx="4" fill="#ccfbf1"/>'; }
          s += '<text x="10" y="' + (y + 10) + '" font-size="9" fill="#475569">' + lmTok[j] + '</text>';
          s += '<rect x="52" y="' + y + '" width="250" height="13" rx="3" fill="#e2e8f0"/>';
          s += '<rect x="52" y="' + y + '" width="' + Math.max(w[j] * 250, 0.5).toFixed(1) + '" height="13" rx="3" fill="#0f766e"/>';
          s += '<text x="310" y="' + (y + 10) + '" font-size="8" fill="#334155">' + (w[j] * 100).toFixed(0) + '%</text>';
        }
        s += '<text x="8" y="216" font-size="8" fill="#64748b">each row sums to 1 · a 6×6 table is 36 cells, L = 4 000 is 16M</text>';
        return '<svg viewBox="0 0 400 240">' + s + '</svg>';
      },
      note: function (v) {
        var qi = lmClamp(Math.round(v.q), 0, 5), w = lmSoft(lmWts[qi], 1), i, bi = 0;
        for (i = 1; i < 6; i++) { if (w[i] > w[bi]) { bi = i; } }
        var head = (bi === qi)
          ? "<b>“" + lmTok[qi] + "”</b> leans most on <b>itself</b> (" + (w[bi] * 100).toFixed(0) + "%), spreading the other " + (100 - Math.round(w[bi] * 100)) + "% over the remaining 5 tokens."
          : "<b>“" + lmTok[qi] + "”</b> gives " + (w[bi] * 100).toFixed(0) + "% to “" + lmTok[bi] + "”, " + (w[qi] * 100).toFixed(0) + "% to itself, and the remaining " + (100 - Math.round(w[bi] * 100) - Math.round(w[qi] * 100)) + "% to the rest.";
        return head + " All 6 weights come from one softmax over 6 scores — the step-2 operation, one scale down. Doubling L doubles each row and doubles the number of rows, so the table grows 4×: 6 tokens = 36 cells, 4 000 tokens = 16 000 000.";
      },
      q: "6 tokens need a 6×6 attention table = 36 scores. If the context doubles to 12 tokens, and then to 4 000, what does the table size become?",
      options: [
        "144 and 16 000 000 — the table is L×L, so doubling L quadruples it",
        "72 and 24 000 — each token needs one more score",
        "36 and 36 — every position is scored independently, so the table is fixed"
      ],
      answer: 0,
      why: "L → 2L gives (2L)² = 4L²: 12 tokens → 144 cells, four times 36. At 4 000 tokens it is 4 000² = 16 000 000 cells, which is why long-context inference is slow and expensive — plus one full pass per generated token, and why text outside the window is simply invisible."
    }
  ]
});
