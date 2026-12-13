window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nlp-embed",
  topic: "nlp",
  order: 3, prio: 5,
  title: "Word2Vec, GloVe and evaluation",
  steps: [
    {
      title: "One-hot vs dense",
      body: "<p><b>Situation:</b> V = 50,000 words, and you encode each one as a one-hot vector: 50,000 numbers, a single 1 and 49,999 zeros.</p><p>Now the killer: <code>cos(cat, dog) = 0</code> and <code>cos(cat, democracy) = 0</code> — <b>“cat” and “dog” are exactly as different as “cat” and “democracy”</b>. The encoding names a word and knows nothing about it.</p><p><b>The dense fix:</b> learn a short vector instead — 300 numbers, every entry a weight — so cat and dog can point the same way (cos ≈ 0.7). Drag V and watch the one-hot row grow while the dense row never changes size.</p>",
      init: function(){ return { idx: 3 }; },
      actions: [ {label:"Show one-hot('dog')", run:function(st){ st.idx = (st.idx === 7) ? 3 : 7; }} ],
      sliders: [ {key:"V", label:"vocabulary size V (a real one is 50,000)", min:10, max:60, step:2, value:20} ],
      draw: function(v, st){
        var V = Math.round(v.V);
        var idx = (st && st.idx) || 3;
        if (idx >= V) idx = 0;
        var word = idx === 3 ? "cat" : (idx === 7 ? "dog" : "w" + idx);
        var x0 = 30, cw = 340 / V;
        var row = "";
        for (var i = 0; i < V; i++) {
          row += '<rect x="' + (x0 + i * cw).toFixed(1) + '" y="62" width="' + Math.max(1, cw - 1).toFixed(1) +
            '" height="28" fill="' + (i === idx ? "#0f766e" : "#e2e8f0") + '"/>';
        }
        var vals = [0.21, -0.68, 0.44, 0.09, -0.31, 0.77];
        var dense = "";
        for (var j = 0; j < vals.length; j++) {
          var dx = 30 + j * 58;
          dense += '<rect x="' + dx + '" y="140" width="52" height="38" rx="4" fill="' +
            (vals[j] >= 0 ? "#ccfbf1" : "#fee2e2") + '" stroke="#cbd5e1"/>' +
            '<text x="' + (dx + 26) + '" y="164" font-size="11" text-anchor="middle" fill="#334155">' +
            vals[j].toFixed(2) + '</text>';
        }
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="30" y="26" font-size="12" fill="#0f766e">one-hot(&#39;' + word + '&#39;) — V = ' + V + ' dims</text>' +
          row +
          '<text x="30" y="108" font-size="11" fill="#64748b">' + (V - 1) + ' zeros, 1 one → ' + V + ' numbers per word</text>' +
          '<text x="30" y="130" font-size="12" fill="#b45309">dense(&#39;' + word + '&#39;) — d = 6, every entry learned</text>' +
          dense +
          '<text x="30" y="200" font-size="11" fill="#0f766e">cos(cat, dog) = 0.00 → 90°, same as cat–democracy</text>' +
          '<text x="30" y="220" font-size="11" fill="#b45309">dense: cos(cat, dog) = 0.71 → they point one way</text>' +
          '</svg>';
      },
      note: function(v){
        var V = Math.round(v.V);
        return "<b>Real numbers:</b> V = 50,000 means 50,000 floats per word, 49,999 of them zero (≈200 KB at 4 bytes each). A 300-d dense vector is 300 floats — <b>167× smaller</b> — and it is the only one able to say cat ≈ dog. Your slider shows V = " + V + ": the row grows with the vocabulary, the dense row does not.";
      },
      q: "You compute cos(one-hot(cat), one-hot(dog)) and cos(one-hot(cat), one-hot(democracy)). What comes back?",
      options: [
        "0.82 for cat–dog and 0.11 for cat–democracy, since cat and dog share more zeros",
        "Exactly 0 for both — one-hot cannot rank similarity at all",
        "0 for cat–dog and 1 for cat–democracy, because democracy has more non-zeros in common"
      ],
      answer: 1,
      why: "A one-hot has one 1, and two different words never share that position, so the dot product is 0 and every pair sits at 90°. Sharing zeros adds nothing (0×0 = 0) — that is why the geometry is blind."
    },
    {
      title: "Skip-gram vs CBOW",
      body: "<p><b>Situation:</b> the sentence <em>the cat sat on the mat</em>. Every word gets a vector, trained by predicting its neighbours — but which way round?</p><ul><li><b>Skip-gram</b> — feed in <b>1</b> word (<em>sat</em>), predict each neighbour (<em>cat</em>, <em>on</em>, …). One example per (centre, neighbour) pair: m = 2 → 4 pairs.</li><li><b>CBOW</b> — feed in the <b>many</b> neighbours, predict the <b>1</b> centre word (<em>sat</em>). One example per position: m = 2 → 4 inputs, 1 target.</li></ul><p><b>Exam trap:</b> people swap these under pressure. Read the arrow — tail = IN, arrowhead = what we predict. Many→1 is CBOW, 1→many is skip-gram.</p>",
      init: function(){ return { mode: 0 }; },
      sliders: [ {key:"m", label:"context window m (each side)", min:1, max:3, step:1, value:1} ],
      actions: [
        {label:"Skip-gram: 1 in → many out", run:function(st){ st.mode = 0; }},
        {label:"CBOW: many in → 1 out", run:function(st){ st.mode = 1; }}
      ],
      draw: function(v, st){
        var m = Math.round(v.m);
        var sg = !(st && st.mode);
        var words = ["the", "cat", "sat", "on", "the", "mat"];
        var C = 2, bw = 52, pitch = 58, x0 = 29, yTop = 150, bh = 30;
        var cxc = x0 + C * pitch + bw / 2;
        var ctx = [], n = 0, i, j;
        for (i = 0; i < words.length; i++) {
          if (i !== C && Math.abs(i - C) <= m) { ctx.push(words[i]); n++; }
        }
        var head = function(tx, ty, fx, fy, col){
          var dx = tx - fx, dy = ty - fy, L = Math.sqrt(dx * dx + dy * dy) || 1;
          var ux = dx / L, uy = dy / L, bx = tx - 8 * ux, by = ty - 8 * uy;
          return '<polygon points="' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' ' +
            (bx - 4 * uy).toFixed(1) + ',' + (by + 4 * ux).toFixed(1) + ' ' +
            (bx + 4 * uy).toFixed(1) + ',' + (by - 4 * ux).toFixed(1) + '" fill="' + col + '"/>';
        };
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="20" y="22" font-size="12" fill="' + (sg ? "#0f766e" : "#b45309") + '">' +
          (sg ? "SKIP-GRAM — 1 word in, context out" : "CBOW — context in, 1 word out") + '</text>' +
          '<text x="20" y="44" font-size="11" fill="#334155">IN  : ' + (sg ? "sat (1 word)" : ctx.join(", ") + " (" + n + " words)") + '</text>' +
          '<text x="20" y="62" font-size="11" fill="#334155">OUT : ' + (sg ? ctx.join(", ") + " (" + n + " words)" : "sat (1 word)") + '</text>';
        for (i = 0; i < words.length; i++) {
          if (i === C || Math.abs(i - C) > m) continue;
          var xn = x0 + i * pitch + bw / 2;
          var lvl = 128 - Math.abs(i - C) * 18;
          var sx = sg ? cxc : xn, tx = sg ? xn : cxc;
          s += '<path d="M ' + sx.toFixed(1) + ' ' + yTop + ' L ' + sx.toFixed(1) + ' ' + lvl +
            ' L ' + tx.toFixed(1) + ' ' + lvl + ' L ' + tx.toFixed(1) + ' ' + yTop +
            '" fill="none" stroke="#94a3b8" stroke-width="2"/>' + head(tx, yTop - 1, sx, lvl, "#94a3b8");
        }
        for (j = 0; j < words.length; j++) {
          var xj = x0 + j * pitch;
          var inWin = j === C || Math.abs(j - C) <= m;
          s += '<rect x="' + xj + '" y="' + yTop + '" width="' + bw + '" height="' + bh + '" rx="5" fill="' +
            (j === C ? "#0f766e" : (inWin ? "#fde68a" : "#e2e8f0")) + '" stroke="' + (j === C ? "#0f766e" : "#cbd5e1") + '"/>' +
            '<text x="' + (xj + bw / 2) + '" y="' + (yTop + 20) + '" font-size="11" text-anchor="middle" fill="' +
            (j === C ? "#ffffff" : (inWin ? "#78350f" : "#94a3b8")) + '">' + words[j] + '</text>';
        }
        s += '<text x="20" y="206" font-size="11" fill="#334155">m = ' + m + ' → ' + n + ' pairs per word (' + m + ' each side)</text>' +
          '<text x="20" y="224" font-size="11" fill="#64748b">tail = IN, arrowhead = predicted · 1→many SG, many→1 CBOW</text>' +
          '</svg>';
        return s;
      },
      note: function(v, st){
        var m = Math.round(v.m);
        return "m = 1 → 2 pairs per word, m = 2 → 4, m = 3 → 6. A 1M-word corpus at m = 2 gives ≈4M training pairs per pass. " +
          (st && st.mode
            ? "Here <b>CBOW</b> averages the " + (2 * m) + " neighbours into one input and asks for the centre — many→1, cheap, but it blurs rare words."
            : "Here <b>skip-gram</b> takes 1 word and predicts " + (2 * m) + " targets — 1→many, more pairs per word, better on rare words.");
      },
      q: "A slide says: “given the surrounding words, predict the centre word.” Which architecture is it, and how many inputs per example at m = 2?",
      options: [
        "Skip-gram — 4 inputs (the neighbours)",
        "CBOW — 4 inputs (the neighbours)",
        "CBOW — 1 input (the centre word)"
      ],
      answer: 1,
      why: "Context → centre is CBOW, so the 4 neighbours are the inputs and <em>sat</em> is the single target. Option 0 is the classic name swap; option 2 has the right name but the input count backwards (m = 2 means 2 words each side)."
    },
    {
      title: "Softmax cost and negative sampling",
      body: "<p><b>Situation:</b> a 1M-word corpus, V = 10,000. For each (centre, context) pair the model wants <code>p(o|c) = exp(u<sub>o</sub>·v<sub>c</sub>) / Σ<sub>w∈V</sub> exp(u<sub>w</sub>·v<sub>c</sub>)</code>.</p><p><b>The cost:</b> that denominator sums over <b>every</b> word, so one pair needs 10,000 dot products — a single pass over 1M words costs 10<sup>10</sup> (ten billion) of them.</p><p><b>The fix:</b> negative sampling keeps the true pair plus k random wrong pairs and trains k+1 yes/no questions. At k = 5 that is <b>6 dot products instead of 10,000</b> — about 1,667× cheaper, ten billion down to six million.</p>",
      sliders: [ {key:"k", label:"negative samples k", min:1, max:20, step:1, value:5} ],
      draw: function(v){
        var k = Math.round(v.k), V = 10000, neg = k + 1;
        var lg = function(n){ return Math.log(1 + n) / Math.log(1 + V); };
        var maxW = 300, X = 30;
        var wSoft = maxW * lg(V), wNeg = maxW * lg(neg);
        var com = function(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="30" y="26" font-size="12" fill="#334155">one (centre, context) pair · V = 10,000 · k = ' + k + '</text>' +
          '<text x="30" y="62" font-size="11" fill="#991b1b">full softmax — sum over every word</text>' +
          '<rect x="' + X + '" y="70" width="' + wSoft.toFixed(1) + '" height="24" rx="4" fill="#fca5a5"/>' +
          '<text x="' + (X + wSoft + 6) + '" y="87" font-size="11" fill="#991b1b">' + com(V) + ' dots</text>' +
          '<text x="30" y="126" font-size="11" fill="#0f766e">negative sampling — 1 true + k fakes</text>' +
          '<rect x="' + X + '" y="134" width="' + wNeg.toFixed(1) + '" height="24" rx="4" fill="#0f766e"/>' +
          '<text x="' + (X + wNeg + 6) + '" y="151" font-size="11" fill="#0f766e">1 + k = ' + neg + ' dots</text>' +
          '<text x="30" y="190" font-size="12" fill="#334155">≈ ' + com(Math.round(V / neg)) + '× fewer dots for this pair</text>' +
          '<text x="30" y="210" font-size="11" fill="#64748b">one 1M-word pass: ' + com(V * 1000000) + ' → ' + com(neg * 1000000) + '</text>' +
          '<text x="30" y="228" font-size="10" fill="#94a3b8">bar length ∝ log(1 + dots); true ratio ' + com(V) + ' : ' + neg + '</text>' +
          '</svg>';
      },
      note: function(v){
        var k = Math.round(v.k);
        return "<b>Arithmetic on a toy V = 4:</b> scores 2.0, 0.5, 0.1, −1.0 → p = 7.389/(7.389+1.649+1.105+0.368) = <b>0.703</b>. With k = " + k + " you run " + (k + 1) + " sigmoid updates instead of 10,000 softmax terms — each one a dot product plus a sigmoid, no normalisation over the vocabulary.";
      },
      q: "V = 10,000, k = 5. How many dot products does one (centre, context) pair cost under negative sampling, and how does that compare?",
      options: [
        "10,000 — one per vocabulary word, so the same as softmax",
        "6 — the true pair plus 5 negatives, about 0.06% of the softmax cost",
        "5 — one per sampled negative, skipping the true pair"
      ],
      answer: 1,
      why: "1 true pair + k = 5 negatives gives 6 dot products, each feeding a sigmoid: 6/10,000 = 0.06%, i.e. ≈1,667× cheaper. Option 2 forgets the positive pair; option 0 is the cost you were trying to remove."
    },
    {
      title: "GloVe, evaluation, and the queen",
      body: "<p><b>Situation:</b> you now hold 300-d vectors. How do you know they are any good?</p><p><b>Where GloVe fits:</b> instead of predicting, count how often each word pair co-occurs in a window (X<sub>ij</sub>) and factorise those counts — <code>log X<sub>ij</sub> ≈ u<sub>i</sub>·v<sub>j</sub> + b<sub>i</sub> + b<sub>j</sub></code>.</p><ul><li><b>Intrinsic</b> — test the vectors alone: similarity correlation, analogy accuracy. Cost: minutes, no downstream model. Catch: a proxy, good analogies need not help any task.</li><li><b>Extrinsic</b> — plug them into sentiment/NER/parsing and read that task's score. Cost: a full training run. Wins: it answers the real question.</li></ul><p><b>The probe:</b> v<sub>king</sub> − v<sub>man</sub> + v<sub>woman</sub> lands nearest to <b>queen</b>.</p>",
      draw: function(){
        var head = function(tx, ty, fx, fy, col){
          var dx = tx - fx, dy = ty - fy, L = Math.sqrt(dx * dx + dy * dy) || 1;
          var ux = dx / L, uy = dy / L, bx = tx - 9 * ux, by = ty - 9 * uy;
          return '<polygon points="' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' ' +
            (bx - 4 * uy).toFixed(1) + ',' + (by + 4 * ux).toFixed(1) + ' ' +
            (bx + 4 * uy).toFixed(1) + ',' + (by - 4 * ux).toFixed(1) + '" fill="' + col + '"/>';
        };
        var pt = function(x, y, label){
          return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#0f766e"/>' +
            '<text x="' + (x + 10) + '" y="' + (y + 4) + '" font-size="11" fill="#334155">' + label + '</text>';
        };
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="20" y="22" font-size="12" fill="#0f766e">king − man + woman → nearest vector: queen</text>' +
          '<line x1="95" y1="190" x2="95" y2="88" stroke="#0f766e" stroke-width="2.5"/>' + head(95, 82, 95, 190, "#0f766e") +
          '<line x1="235" y1="158" x2="235" y2="56" stroke="#0f766e" stroke-width="2.5"/>' + head(235, 50, 235, 158, "#0f766e") +
          '<line x1="103" y1="176" x2="227" y2="148" stroke="#b45309" stroke-width="2" stroke-dasharray="5 4"/>' + head(233, 146, 103, 176, "#b45309") +
          '<line x1="103" y1="76" x2="227" y2="48" stroke="#b45309" stroke-width="2" stroke-dasharray="5 4"/>' + head(233, 46, 103, 76, "#b45309") +
          pt(95, 190, "man") + pt(95, 76, "king") + pt(235, 158, "woman") + pt(235, 46, "queen") +
          '<text x="30" y="150" font-size="10" fill="#0f766e">−man / +woman</text>' +
          '<text x="120" y="176" font-size="10" fill="#b45309">the same offset</text>' +
          '<text x="30" y="204" font-size="11" fill="#334155">cos(result, queen) ≈ 0.72 · runner-up ≈ 0.55</text>' +
          '<text x="30" y="224" font-size="11" fill="#64748b">the “gender” arrow is identical twice → parallelogram</text>' +
          '</svg>';
      },
      note: function(){
        return "<b>Cost of each route:</b> building GloVe's co-occurrence table is one pass and V² = 10<sup>8</sup> cells for V = 10,000, then a weighted least-squares fit — no sampling at all. Intrinsic scoring of the 19,000 analogy questions takes minutes; an extrinsic run costs a full model training.";
      },
      q: "Your vectors score well on the analogy set. Does that prove they will improve a sentiment classifier?",
      options: [
        "Yes — analogy accuracy is the number that matters",
        "No — that is intrinsic evidence; only extrinsic evaluation on the downstream metric can show it helps",
        "No — analogies only work for GloVe, not for word2vec"
      ],
      answer: 1,
      why: "Analogy and similarity scores are intrinsic: cheap (minutes, no downstream model) but only a proxy. The exam phrasing for “does it actually help?” is extrinsic — plug the vectors into the task and read its own metric."
    }
  ]
});
