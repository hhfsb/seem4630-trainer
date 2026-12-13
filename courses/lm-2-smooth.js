/* Course file — LM smoothing & perplexity. */
window.COURSES = window.COURSES || [];

var lmNum = function (x) {
  return (Math.round(x) === x) ? String(Math.round(x)) : x.toFixed(1);
};

window.COURSES.push({
  id: "lm-smooth",
  topic: "lm",
  order: 2, prio: 6,
  title: "Smoothing and perplexity",
  steps: [
    /* ---------- 1. the zero-count failure ---------- */
    {
      title: "One unseen bigram scores the sentence 0",
      body: "<p><b>Situation:</b> you trained a bigram model on 1M words and must now score the test sentence <em>the quick brown fox</em>. You multiply four lookups: <code>P(the) = 0.30</code>, <code>P(quick|the) = 0.20</code>, <code>P(brown|quick) = 0.15</code>, <code>P(fox|brown) = 0/20 = 0</code> \u2014 the word <b>brown</b> occurred 20 times, but <b>brown fox</b> never did.</p><p>So P(sentence) = 0.30 \u00d7 0.20 \u00d7 0.15 \u00d7 0 = <b>0</b>, log P = \u2212\u221e, perplexity = \u221e. A sentence a child would accept is graded impossible.</p><p><b>Why it is fatal, not unlucky:</b> a product has no partial credit. If 1% of your test bigrams are unseen, almost every sentence of 100 words contains one, so almost every sentence scores 0 and your test perplexity is infinite. Drag the count to 0 and watch the last bar vanish.</p>",
      sliders: [ {key: "c", label: "count of \u201cbrown fox\u201d in training", min: 0, max: 5, step: 1, value: 0} ],
      draw: function (v) {
        var p = [0.30, 0.20, 0.15, v.c / 20];
        var word = ["the", "quick", "brown", "fox"];
        var cx = [52, 132, 212, 292];
        var prod = p[0] * p[1] * p[2] * p[3];
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="16" y="22" font-size="10" fill="#334155">P(the) \u00d7 P(quick|the) \u00d7 P(brown|quick) \u00d7 P(fox|brown)</text>' +
          '<text x="16" y="42" font-size="11" fill="' + (prod === 0 ? '#dc2626' : '#0f766e') + '">' +
          '= 0.30 \u00d7 0.20 \u00d7 0.15 \u00d7 ' + p[3].toFixed(2) + ' = ' + (prod === 0 ? '0' : prod.toFixed(5)) + '</text>' +
          (prod === 0 ? '<text x="16" y="62" font-size="10" fill="#dc2626">log P = \u2212\u221e \u2192 perplexity = \u221e \u2192 the whole test set fails</text>'
            : '<text x="16" y="62" font-size="10" fill="#0f766e">a small but non-zero product \u2014 the sentence survives</text>') +
          '<line x1="30" y1="190" x2="380" y2="190" stroke="#94a3b8"/>';
        for (var i = 0; i < 4; i++) {
          var h = p[i] * 380, x = cx[i], y = 190 - h;
          if (p[i] === 0) {
            s += '<rect x="' + x + '" y="187" width="44" height="3" fill="#dc2626"/>' +
              '<text x="' + (x + 2) + '" y="178" font-size="10" fill="#dc2626">0 (unseen)</text>';
          } else {
            s += '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="44" height="' + h.toFixed(1) + '" fill="#0f766e"/>' +
              '<text x="' + (x + 6) + '" y="' + (y - 7).toFixed(1) + '" font-size="10" fill="#334155">' + p[i].toFixed(2) + '</text>';
          }
          s += '<text x="' + (x + 8) + '" y="208" font-size="11" fill="#334155">' + word[i] + '</text>';
        }
        s += '<text x="30" y="228" font-size="9" fill="#94a3b8">one bar = one factor; count ' + v.c + '/20 sets the last bar</text>';
        return s + '</svg>';
      },
      note: function (v) {
        if (v.c === 0) return "<b>count = 0 \u2192 P(fox|brown) = 0/20 = 0</b> \u00b7 the other three factors are worth 0.30\u00d70.20\u00d70.15 = 0.009, and 0.009 \u00d7 0 = <b>0</b> \u00b7 hook: <em>a product cannot survive a zero \u2014 no partial credit</em>.";
        return "<b>count = " + v.c + "</b> \u00b7 P(fox|brown) = " + v.c + "/20 = " + (v.c / 20).toFixed(2) + " \u00b7 P(sentence) = " + (0.009 * v.c / 20).toFixed(5) + " \u00b7 the sentence is safe only because this one count happened to be non-zero.";
      },
      q: "The model gives P(to|want) = 0 because \u201cwant to\u201d never occurred in the 1M-word training set. What does a 6-word test sentence containing that bigram score?",
      options: [
        "Exactly 0 \u2014 one zero factor takes the whole product to 0",
        "A tiny positive number, because the other five factors are non-zero",
        "The average of the six factors, so only 1/6 of the score is lost"
      ],
      answer: 0,
      why: "Sentence probability is a product: 0 \u00d7 anything = 0, and log P = \u2212\u221e. The other five factors cannot rescue it \u2014 that is why raw MLE bigram models blow up on any held-out text."
    },

    /* ---------- 2. add-k smoothing ---------- */
    {
      title: "Add-k smoothing: give every bigram k fake counts",
      body: "<p><b>The fix, step by step.</b> Take the row for the context <b>brown</b>: 20 tokens, V = 10 words, k = 1.</p><ul><li>Pretend every one of the 10 words was seen k = 1 extra time, so the row totals 20 + 1\u00b710 = <b>30</b>.</li><li>Word seen 10 times: (10+1)/30 = <b>0.3667</b> \u2014 it was 0.5000, so it pays a 0.1333 tax.</li><li>Word never seen: (0+1)/30 = <b>0.0333</b> \u2014 it was 0, now it can be scored.</li></ul><p>That <code>k\u00b7V</code> in the denominator is the mass you invented \u2014 the tax that keeps the row summing to 1. At k = 0 nothing is smoothed; push k to 2 and the row flattens toward 1/10 = 0.1000 for everyone.</p>",
      sliders: [ {key: "k", label: "k (the fake counts)", min: 0, max: 2, step: 0.1, value: 1} ],
      draw: function (v) {
        var k = v.k, D = 20 + 10 * k;
        var rows = [{n: "w\u2081", c: 10}, {n: "w\u2082", c: 5}, {n: "w\u2083", c: 3}, {n: "w\u2084", c: 2}, {n: "w\u2085", c: 0}];
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="14" y="22" font-size="10" fill="#334155">P(w) = (c + ' + lmNum(k) + ') / (20 + 10\u00b7' + lmNum(k) + ') = (c + ' + lmNum(k) + ') / ' + lmNum(D) + '</text>';
        for (var i = 0; i < 5; i++) {
          var y = 38 + i * 38;
          var p = (rows[i].c + k) / D;
          var w = p * 520;
          var col = rows[i].c === 0 ? "#b45309" : "#0f766e";
          s += '<text x="14" y="' + (y + 16) + '" font-size="10" fill="#334155">' + rows[i].n + ' c=' + rows[i].c + '</text>';
          s += '<rect x="70" y="' + y + '" width="260" height="22" rx="4" fill="#eef2f7"/>';
          if (w > 1) {
            s += '<rect x="70" y="' + y + '" width="' + w.toFixed(1) + '" height="22" rx="4" fill="' + col + '"/>';
          } else {
            s += '<rect x="70" y="' + (y + 9) + '" width="3" height="4" fill="#dc2626"/>';
          }
          s += '<text x="338" y="' + (y + 16) + '" font-size="10" fill="' + col + '">' + p.toFixed(4) + '</text>';
        }
        s += '<text x="14" y="230" font-size="9" fill="#94a3b8">w\u2086\u2026w\u2081\u2080 are not drawn \u2014 each also gets k/D, which is why the row still sums to 1</text>';
        return s + '</svg>';
      },
      note: function (v) {
        var k = v.k, D = 20 + 10 * k;
        return "<b>k = " + lmNum(k) + "</b> \u00b7 unseen: (0+" + lmNum(k) + ")/" + lmNum(D) + " = <b>" + (k / D).toFixed(4) +
          "</b> \u00b7 seen c=10: (10+" + lmNum(k) + ")/" + lmNum(D) + " = <b>" + ((10 + k) / D).toFixed(4) + "</b> (MLE: 0.5000 and 0.0000) \u00b7 hook: <em>k is how many times you lie about every bigram</em>.";
      },
      q: "With k = 1, a context count of 20 and V = 10, what probability does add-k smoothing give a word with c = 0?",
      options: ["0 \u2014 it was never seen", "1/30 \u2248 0.0333", "1/20 = 0.05", "1/10 = 0.1"],
      answer: 1,
      why: "(0 + 1)/(20 + 1\u00d710) = 1/30 \u2248 0.0333. Distractors: the unsmoothed 0, forgetting the k\u00b7V tax (1/20), and forgetting the real counts too (1/10)."
    },

    /* ---------- 3. perplexity ---------- */
    {
      title: "Perplexity: how many words the model is choosing between",
      body: "<p><b>Situation:</b> two models score the same 4-word test sentence. Model A gives p = 0.5, 0.25, 0.125, 0.125. Model B gives 0.25 to each word. Averaging the probabilities ties them at 0.25, so instead invert the <b>geometric mean</b>:</p><p>PP(A) = (0.5\u00b70.25\u00b70.125\u00b70.125)<sup>\u22121/4</sup> = (1/512)<sup>\u22121/4</sup> = <b>4.76</b>; PP(B) = (0.25\u2074)<sup>\u22121/4</sup> = <b>4.00</b>.</p><p><b>How to read the number:</b> A behaves as if it were choosing uniformly among <b>4.76 words</b>, B among <b>4.00</b>. A uniform model over V words scores exactly PP = V, so 4.00 is the ceiling here and B wins. Same as <code>exp(\u2212(1/N)\u03a3 ln p\u1d62)</code>. Drag f and watch PP move linearly in 1/f.</p>",
      sliders: [ {key: "f", label: "scale every p by f", min: 0.4, max: 1.6, step: 0.05, value: 1} ],
      draw: function (v) {
        var b = [0.5, 0.25, 0.125, 0.125];
        var p = [b[0] * v.f, b[1] * v.f, b[2] * v.f, b[3] * v.f];
        var prod = p[0] * p[1] * p[2] * p[3];
        var pp = Math.pow(prod, -0.25);
        var who = ["w\u2081", "w\u2082", "w\u2083", "w\u2084"];
        var cx = [56, 136, 216, 296];
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<line x1="34" y1="168" x2="372" y2="168" stroke="#94a3b8"/>';
        for (var i = 0; i < 4; i++) {
          var h = p[i] * 160, y = 168 - h;
          s += '<rect x="' + cx[i] + '" y="' + y.toFixed(1) + '" width="44" height="' + h.toFixed(1) + '" fill="#0f766e"/>' +
            '<text x="' + (cx[i] + 4) + '" y="' + (y - 6).toFixed(1) + '" font-size="10" fill="#334155">' + p[i].toFixed(3) + '</text>' +
            '<text x="' + (cx[i] + 8) + '" y="184" font-size="10" fill="#334155">' + who[i] + '</text>';
        }
        var trackX = 40, trackW = 320, span = 12;
        var w2 = Math.min(trackW, pp / span * trackW);
        s += '<text x="16" y="204" font-size="11" fill="#334155">PP = (p\u2081p\u2082p\u2083p\u2084)^\u22121/4 = ' +
          '<tspan fill="#b45309" font-weight="bold">' + pp.toFixed(2) + '</tspan></text>' +
          '<rect x="' + trackX + '" y="212" width="' + trackW + '" height="14" rx="7" fill="#e2e8f0"/>' +
          '<rect x="' + trackX + '" y="212" width="' + w2.toFixed(1) + '" height="14" rx="7" fill="#b45309"/>' +
          '<line x1="' + (trackX + 4 / span * trackW).toFixed(1) + '" y1="206" x2="' + (trackX + 4 / span * trackW).toFixed(1) + '" y2="232" stroke="#0f766e" stroke-width="2" stroke-dasharray="3 3"/>' +
          '<text x="' + (trackX + 4 / span * trackW + 4).toFixed(1) + '" y="234" font-size="9" fill="#0f766e">uniform over 4 = 4.00</text>';
        return s + '</svg>';
      },
      note: function (v) {
        var pp = Math.pow(0.5 * v.f * 0.25 * v.f * 0.125 * v.f * 0.125 * v.f, -0.25);
        return "<b>f = " + v.f.toFixed(2) + "</b> \u00b7 PP = 4.76/f = <b>" + pp.toFixed(2) + "</b> \u2014 the model is acting like a uniform guess among <b>" + pp.toFixed(2) + " words</b> instead of the 4 on the shelf \u00b7 hook: <em>PP is a vocabulary size, not a probability</em>.";
      },
      q: "A 3-word test set is scored p = (0.8, 0.1, 0.1). Its perplexity is\u2026",
      options: [
        "0.33 \u2014 the average of the three probabilities",
        "5.00",
        "125 \u2014 the inverse of the product, without the root",
        "0.008 \u2014 the probability of the whole test set"
      ],
      answer: 1,
      why: "(0.8\u00d70.1\u00d70.1)<sup>\u22121/3</sup> = (0.008)<sup>\u22121/3</sup> = 1/0.2 = 5.00 \u2014 read it as \u201cchoosing among 5 words\u201d. Option 2 forgets the cube root, option 0 forgets the inversion."
    },

    /* ---------- 4. the comparability trap ---------- */
    {
      title: "Compare perplexity only at the same vocabulary",
      body: "<p><b>Situation:</b> a paper reports PP = 95 and your model gets PP = 120. Did you lose? You cannot tell from those two numbers.</p><p>Their vocabulary is V = 5,000 words; yours is V = 50,000. A uniform model over V words scores exactly PP = V, so their baseline is 5,000 and yours is 50,000 \u2014 the numbers were measured on rulers of different length. Drag V below: the model never changes, only the word list, and PP follows V.</p><p><b>What to do:</b> re-score both models on one shared vocabulary and report V beside PP. Once V is fixed, <b>lower PP is unambiguously better</b>: it means the model put more probability on the words that really occurred.</p>",
      sliders: [ {key: "V", label: "vocabulary size V (uniform model)", min: 1000, max: 50000, step: 1000, value: 1000} ],
      draw: function (v) {
        var V = v.V;
        var X = function (pp) { return 40 + Math.min(1, pp / 50000) * 320; };
        var mx = X(V), ref = X(120);
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="16" y="26" font-size="11" fill="#334155">same model, only the vocabulary size changes: PP = V</text>' +
          '<text x="16" y="52" font-size="13" fill="#0f766e">V = ' + V + '  \u2192  PP = ' + V + '</text>' +
          '<line x1="40" y1="150" x2="360" y2="150" stroke="#94a3b8"/>' +
          '<line x1="' + ref.toFixed(1) + '" y1="150" x2="' + ref.toFixed(1) + '" y2="126" stroke="#b45309" stroke-width="3"/>' +
          '<text x="' + (ref + 6).toFixed(1) + '" y="120" font-size="9" fill="#b45309">the other paper: PP = 120</text>' +
          '<line x1="' + mx.toFixed(1) + '" y1="150" x2="' + mx.toFixed(1) + '" y2="92" stroke="#0f766e" stroke-width="3"/>' +
          '<circle cx="' + mx.toFixed(1) + '" cy="92" r="4" fill="#0f766e"/>' +
          '<text x="' + Math.min(mx + 6, 296).toFixed(1) + '" y="86" font-size="10" fill="#0f766e">this model</text>' +
          '<text x="34" y="168" font-size="9" fill="#64748b">0</text>' +
          '<text x="170" y="168" font-size="9" fill="#64748b">25k</text>' +
          '<text x="340" y="168" font-size="9" fill="#64748b">50k</text>' +
          '<text x="16" y="202" font-size="10" fill="#334155">PP = 120 on a 5,000-word task is not the same prize as</text>' +
          '<text x="16" y="220" font-size="10" fill="#334155">PP = 120 on a 50,000-word task \u2014 same number, two rulers.</text>' +
          '</svg>';
      },
      note: function (v) {
        return "<b>V = " + v.V + " \u2192 PP = " + v.V + "</b> with an unchanged model \u00b7 always print PP next to V (\u201cPP 120, V 50k\u201d) \u00b7 at fixed V, lower is better \u00b7 hook: <em>PP without V is a score with the ruler hidden</em>.";
      },
      q: "System A has V = 50,000 and PP = 120. System B has V = 5,000 and PP = 95. Which is better?",
      options: [
        "B, because 95 is smaller than 120",
        "A, because 120 is small for such a large vocabulary",
        "Cannot decide \u2014 PP is only comparable at the same vocabulary"
      ],
      answer: 2,
      why: "Perplexity scales with the size of the prediction task, so 95/5,000 and 120/50,000 sit on different rulers. Re-score both on one shared vocabulary (or at least report V); at a fixed V, lower PP always wins."
    }
  ]
});
