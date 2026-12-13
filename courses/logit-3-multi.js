window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "logit-multi",
  topic: "logit",
  order: 3, prio: 5,
  title: "Softmax, multiclass and regularisation",
  steps: [
    {
      title: "Why three sigmoids break",
      body: "<p><b>Situation:</b> a photo tagger must label one animal as <b>cat, dog or bird</b>, and your linear model returns three raw scores <code>z = (1, 0, −1)</code>. You must hand back three numbers saying how likely each label is.</p><ul><li><b>Try one sigmoid per class.</b> σ(1) = 0.73, σ(0) = 0.50, σ(−1) = 0.27.</li><li><b>Add them: 1.50.</b> You just claimed 150% certainty over three outcomes that can happen only one at a time. Scores (3, 3, 3) are worse — three 0.95s, a 286% claim.</li></ul><p>Each sigmoid asks only “is it this class?” and never sees the other two, so nothing stops the three answers from overflowing the 100% budget. The three numbers must be <b>shares of one fixed pot</b>: exponentiate every score, then divide by their total. That is softmax — step 2 does the arithmetic.</p><p><em>Hook: sigmoid = three separate yes/no votes · softmax = one election that must total 100%.</em></p>",
      sliders: [
        {key:"z1", label:"logit z1", min:-3, max:3, step:0.5, value:1},
        {key:"z2", label:"logit z2", min:-3, max:3, step:0.5, value:0},
        {key:"z3", label:"logit z3", min:-3, max:3, step:0.5, value:-1}
      ],
      draw: function(v){
        var sig = function(z){ return 1/(1+Math.exp(-z)); };
        var z = [v.z1, v.z2, v.z3];
        var s = [sig(z[0]), sig(z[1]), sig(z[2])];
        var ss = s[0]+s[1]+s[2];
        var ex = [Math.exp(z[0]), Math.exp(z[1]), Math.exp(z[2])];
        var tot = ex[0]+ex[1]+ex[2];
        var p = [ex[0]/tot, ex[1]/tot, ex[2]/tot];
        var names = ["cat", "dog", "bird"];
        var out = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="10" y="20" font-size="11" fill="#334155">A: three independent sigmoids, one per class</text>';
        var ys = [32, 56, 80], i, y;
        for (i = 0; i < 3; i++) {
          y = ys[i];
          out += '<text x="10" y="' + (y+12) + '" font-size="10" fill="#64748b">σ(z' + (i+1) + ')=' + s[i].toFixed(2) + '</text>' +
            '<rect x="96" y="' + y + '" width="160" height="16" rx="8" fill="#e2e8f0"/>' +
            '<rect x="96" y="' + y + '" width="' + (s[i]*160).toFixed(1) + '" height="16" rx="8" fill="#64748b"/>' +
            '<text x="262" y="' + (y+12) + '" font-size="10" fill="#334155">' + s[i].toFixed(2) + '</text>';
        }
        out += '<text x="96" y="108" font-size="11" fill="#b91c1c">sum = ' + ss.toFixed(2) + ' → ' + (ss*100).toFixed(0) + '% claimed (over budget)</text>' +
          '<line x1="10" y1="118" x2="390" y2="118" stroke="#cbd5e1" stroke-dasharray="3 3"/>' +
          '<text x="10" y="136" font-size="11" fill="#334155">B: softmax of the same logits z = (' + z[0].toFixed(1) + ', ' + z[1].toFixed(1) + ', ' + z[2].toFixed(1) + ')</text>';
        var ys2 = [148, 172, 196];
        for (i = 0; i < 3; i++) {
          y = ys2[i];
          out += '<text x="10" y="' + (y+12) + '" font-size="10" fill="#0f766e">p(' + names[i] + ')=' + p[i].toFixed(2) + '</text>' +
            '<rect x="96" y="' + y + '" width="160" height="16" rx="8" fill="#e2e8f0"/>' +
            '<rect x="96" y="' + y + '" width="' + (p[i]*160).toFixed(1) + '" height="16" rx="8" fill="#0f766e"/>' +
            '<text x="262" y="' + (y+12) + '" font-size="10" fill="#0f766e">' + p[i].toFixed(2) + '</text>';
        }
        out += '<text x="96" y="232" font-size="11" fill="#0f766e">budget used = 100% — every time</text>';
        return out + '</svg>';
      },
      note: function(v){
        var sig = function(z){ return 1/(1+Math.exp(-z)); };
        var ss = sig(v.z1) + sig(v.z2) + sig(v.z3);
        return "Three sigmoids claim <b>" + (ss*100).toFixed(0) + "%</b> of the probability budget; softmax claims <b>100%</b>. Sigmoids answer “is it this class?” three times; softmax answers “which of the three?” once.";
      },
      q: "Three independent sigmoids return 0.90, 0.80 and 0.70 for 3 classes. What is actually wrong?",
      options: [
        "Nothing — each value is a valid probability between 0 and 1",
        "They add to 2.40, so the model claims 240% over three mutually exclusive classes",
        "They add to 2.40, so each should just be divided by 2.40 to fix it",
        "A sigmoid output can never exceed 1 divided by the number of classes"
      ],
      answer: 1,
      why: "Each number is fine alone; the set is not. Mutually exclusive classes must share one pot of 1, and 0.90+0.80+0.70 = 2.40. Dividing by 2.40 (option 3) is a hack that ignores the other classes, and option 4 is false: a sigmoid tops out at 1."
    },
    {
      title: "Turn three scores into shares",
      body: "<p><b>Situation:</b> your model returns raw scores <code>z = (2, 1, 0)</code> for cat, dog and bird, and you must report three percentages that add to 100%. Three moves:</p><ul><li><b>Exponentiate</b> each score: e² = 7.389, e¹ = 2.718, e⁰ = 1.000. Everything becomes positive, and a <em>gap</em> becomes a <em>ratio</em> — a 2-point lead turns into 7.4× the weight.</li><li><b>Add them:</b> 7.389 + 2.718 + 1.000 = 11.107.</li><li><b>Divide each by the total:</b> 0.665 cat, 0.245 dog, 0.090 bird — 100.0%.</li></ul><p><b>Why not simply z ÷ Σz?</b> Because scores go negative. On z = (3, 1, −1) it returns (1.000, 0.333, −0.333) — a negative probability; on z = (1, 0, −1) it divides by zero. Even when it survives, z = (2, 1, 0) gives (0.667, 0.333, 0.000), pinning the worst class to exactly 0% for ever. Exponentiating first makes every term positive, so the division always yields a real share.</p><p><em>Hook: exponentiate → add → share out.</em></p>",
      sliders: [ {key:"shift", label:"shift z1 by", min:-2, max:2, step:0.5, value:0} ],
      draw: function(v){
        var sh = v.shift;
        var z = [2 + sh, 1, 0];
        var ex = [Math.exp(z[0]), Math.exp(z[1]), Math.exp(z[2])];
        var tot = ex[0] + ex[1] + ex[2];
        var p = [ex[0]/tot, ex[1]/tot, ex[2]/tot];
        var nz = z[0] + z[1] + z[2];
        var naive = [(z[0]/nz).toFixed(3), (z[1]/nz).toFixed(3), (z[2]/nz).toFixed(3)];
        var best = 0, i;
        for (i = 1; i < 3; i++) { if (p[i] > p[best]) best = i; }
        var names = ["A", "B", "C"], ys = [70, 100, 130], y;
        var out = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="12" y="20" font-size="11" fill="#334155">softmax with z = (' + z[0].toFixed(1) + ', ' + z[1].toFixed(1) + ', ' + z[2].toFixed(1) + ')</text>' +
          '<text x="14" y="44" font-size="10" fill="#94a3b8">class</text>' +
          '<text x="88" y="44" font-size="10" fill="#94a3b8">z</text>' +
          '<text x="150" y="44" font-size="10" fill="#94a3b8">e^z</text>' +
          '<text x="236" y="44" font-size="10" fill="#94a3b8">p = e^z / Σ e^z</text>';
        for (i = 0; i < 3; i++) {
          y = ys[i];
          out += '<text x="14" y="' + y + '" font-size="12" fill="#334155">' + names[i] + '</text>' +
            '<text x="88" y="' + y + '" font-size="12" fill="#334155">' + z[i].toFixed(1) + '</text>' +
            '<text x="150" y="' + y + '" font-size="12" fill="#334155">' + ex[i].toFixed(3) + '</text>' +
            '<text x="236" y="' + y + '" font-size="12" fill="#0f766e">' + p[i].toFixed(3) + '</text>' +
            '<rect x="300" y="' + (y-10) + '" width="' + (p[i]*86).toFixed(1) + '" height="12" rx="6" fill="#0f766e"/>';
        }
        out += '<line x1="12" y1="146" x2="388" y2="146" stroke="#cbd5e1"/>' +
          '<text x="14" y="166" font-size="12" fill="#b91c1c">Σ</text>' +
          '<text x="150" y="166" font-size="12" fill="#b91c1c">' + tot.toFixed(3) + '</text>' +
          '<text x="236" y="166" font-size="12" fill="#b91c1c">1.000</text>' +
          '<text x="12" y="192" font-size="10" fill="#b91c1c">naive z / Σz = ' + naive.join(" / ") + ' — lowest class wiped out</text>' +
          '<text x="12" y="208" font-size="10" fill="#475569">e^z is always &gt; 0, so no class is ever pushed to exactly 0%</text>' +
          '<text x="12" y="230" font-size="11" fill="#0f766e">largest logit wins: p(' + names[best] + ') = ' + p[best].toFixed(3) + ' of the pot</text>';
        return out + '</svg>';
      },
      note: function(v){
        var z1 = 2 + v.shift;
        var e = [Math.exp(z1), Math.exp(1), 1], tot = e[0] + e[1] + e[2];
        return "z1 = " + z1.toFixed(1) + " → e^z = (" + e[0].toFixed(3) + ", " + e[1].toFixed(3) + ", " + e[2].toFixed(3) + "), Σ = " + tot.toFixed(3) + ", p = (" + (e[0]/tot).toFixed(3) + ", " + (e[1]/tot).toFixed(3) + ", " + (e[2]/tot).toFixed(3) + ") — always 100%.";
      },
      q: "For z = (2, 1, 0) we have e^z = (7.389, 2.718, 1.000) and Σ = 11.107. What is the probability of the class with z = 2?",
      options: ["0.665", "0.245", "0.667 — just 2 divided by 2+1+0", "7.389 — its exponential"],
      answer: 0,
      why: "7.389 ÷ 11.107 = 0.665. Option 3 is what you get by skipping the exponentials: 0.667 looks almost right here only because these scores are small and positive — on z = (3, 1, −1) the same rule returns −0.333. Option 2 is dog's share, 2.718 ÷ 11.107."
    },
    {
      title: "Regularisation: a tax on weight",
      body: "<p><b>Situation:</b> 10 labelled applicants, 2 features. Logistic regression gets <b>0 training errors</b> — but with w = (0.90, 1.00), a boundary steep enough that a new applicant sitting up on the left falls on the wrong side. Nothing in the loss said “keep the weights small”, so weight was spent freely.</p><ul><li><b>What L2 does:</b> add λ‖w‖² to the loss and refit. Every unit of weight must now earn its place in the likelihood.</li><li><b>What you pay and gain:</b> at λ = 0, ‖w‖² = 1.81 and slope −0.90; at λ = 2, w = (0.18, 1.00), λ‖w‖² = 2.06, slope −0.18. Same 10 points, still 0 training errors — but the flat boundary now judges the new applicant correctly.</li><li><b>Failure mode:</b> push λ too far and the line goes almost flat, ignoring real signal — underfitting.</li></ul><p><em>Hook: λ is a tax on weight. Bigger tax → smaller weights → smoother boundary → more bias, less variance.</em></p>",
      sliders: [ {key:"lam", label:"λ (penalty strength)", min:0, max:2, step:0.1, value:0} ],
      draw: function(v){
        var lam = v.lam;
        var w1 = 0.9/(1 + 2*lam), w2 = 1, b = 0.3;
        var X = function(x){ return 40 + (x + 3)/6*320; };
        var Y = function(y){ return 195 - (y + 3)/6*165; };
        var seg = function(m, c){
          var lo = null, hi = null, t, yy;
          for (t = -3; t <= 3.001; t += 0.02) {
            yy = m*t + c;
            if (yy >= -3 && yy <= 3) { if (lo === null) { lo = t; } hi = t; }
          }
          if (lo === null) { return null; }
          return [X(lo), Y(m*lo + c), X(hi), Y(m*hi + c)];
        };
        var pts = [
          [-2.0, 1.8, 1], [0.0, 0.5, 1], [2.0, 0.9, 1], [-1.0, 2.2, 1], [1.0, 1.2, 1],
          [-2.5, -0.6, -1], [-0.5, -1.2, -1], [1.5, -1.8, -1], [2.2, -2.4, -1], [0.5, -2.2, -1]
        ];
        var out = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<rect x="40" y="30" width="320" height="165" fill="#fff" stroke="#e2e8f0"/>' +
          '<text x="324" y="26" font-size="10" fill="#94a3b8">x1 →</text>' +
          '<text x="20" y="44" font-size="10" fill="#94a3b8">x2</text>';
        var g = seg(-0.9/w2, -b/w2);
        if (g) {
          out += '<line x1="' + g[0].toFixed(1) + '" y1="' + g[1].toFixed(1) + '" x2="' + g[2].toFixed(1) + '" y2="' + g[3].toFixed(1) + '" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>';
        }
        var ln = seg(-w1/w2, -b/w2);
        if (ln) {
          out += '<line x1="' + ln[0].toFixed(1) + '" y1="' + ln[1].toFixed(1) + '" x2="' + ln[2].toFixed(1) + '" y2="' + ln[3].toFixed(1) + '" stroke="#0f766e" stroke-width="3"/>';
        }
        var errs = 0, i, s;
        for (i = 0; i < pts.length; i++) {
          s = w1*pts[i][0] + w2*pts[i][1] + b;
          if ((s > 0 ? 1 : -1) !== pts[i][2]) { errs++; }
          out += '<circle cx="' + X(pts[i][0]).toFixed(1) + '" cy="' + Y(pts[i][1]).toFixed(1) + '" r="' + (pts[i][2] > 0 ? 5 : 4) + '" fill="' + (pts[i][2] > 0 ? '#0f766e' : '#94a3b8') + '"/>';
        }
        var tx = -2.6, ty = 1.0;
        var tok = (w1*tx + w2*ty + b) > 0;
        out += '<circle cx="' + X(tx).toFixed(1) + '" cy="' + Y(ty).toFixed(1) + '" r="7" fill="none" stroke="' + (tok ? '#0f766e' : '#b45309') + '" stroke-width="2" stroke-dasharray="3 2"/>' +
          '<text x="' + (X(tx) + 10).toFixed(1) + '" y="' + (Y(ty) - 6).toFixed(1) + '" font-size="9" fill="' + (tok ? '#0f766e' : '#b45309') + '">new applicant</text>';
        var nrm = w1*w1 + w2*w2;
        out += '<text x="40" y="212" font-size="10" fill="#334155">λ = ' + lam.toFixed(1) + ' · w = (' + w1.toFixed(2) + ', ' + w2.toFixed(2) + ') · ‖w‖² = ' + nrm.toFixed(2) + ' · λ‖w‖² = ' + (lam*nrm).toFixed(2) + '</text>' +
          '<text x="40" y="230" font-size="10" fill="' + (tok ? '#0f766e' : '#b45309') + '">slope ' + (-w1/w2).toFixed(2) + ' · training errors ' + errs + '/10 · new applicant ' + (tok ? 'correct ✓' : 'wrong ✗') + '</text>';
        return out + '</svg>';
      },
      note: function(v){
        var lam = v.lam;
        var w1 = 0.9/(1 + 2*lam), w2 = 1;
        var nrm = w1*w1 + w2*w2;
        var tok = (w1*(-2.6) + w2*1.0 + 0.3) > 0;
        var shape = lam < 0.3 ? "steep — near-unpenalised" : (lam < 1.2 ? "flattening" : "nearly flat — heavily penalised");
        return "λ = <b>" + lam.toFixed(1) + "</b> · ‖w‖² = <b>" + nrm.toFixed(2) + "</b> · penalty λ‖w‖² = <b>" + (lam*nrm).toFixed(2) + "</b> · slope " + (-w1).toFixed(2) + " · boundary " + shape + " · new applicant " + (tok ? "✓ correct" : "✗ wrong") + "." +
          "<br><b>Exam trap:</b> larger λ = <b>less</b> overfitting (weights shrink, model simpler) — but too large a λ underfits instead.";
      },
      q: "Holding everything else fixed, a larger L2 penalty λ means…",
      options: [
        "less overfitting — the weights shrink, so the model is simpler and more biased",
        "more overfitting — the penalty lets the boundary bend to fit the training noise",
        "the same fit — λ only changes how fast gradient descent converges",
        "lower total loss, because the penalty term λ‖w‖² is added to the objective"
      ],
      answer: 0,
      why: "λ‖w‖² is smallest when w is smallest, and small weights give a flat, smooth boundary that ignores noise — so larger λ = less overfitting, more bias. Option 4 is the exam trap: the penalty makes the objective bigger, and λ is a loss weight, not a step size."
    }
  ]
});
