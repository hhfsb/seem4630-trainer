/* SEEM4630 · practical 2 — bagging, boosting and AdaBoost */
window.COURSES = window.COURSES || [];

/* deterministic pseudo-noise helpers (no Math.random, so draws are stable) */
function peNoise(seed){
  var s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function peA(i){
  var s = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
function pePts(){
  return [
    {x:0.12, y:1}, {x:0.28, y:1}, {x:0.42, y:-1},
    {x:0.58, y:1}, {x:0.72, y:-1}, {x:0.88, y:-1}
  ];
}
/* the best depth-1 stump on the weighted 1-D data (min over thresholds and both flips) */
function peBest(w){
  var P = pePts();
  var TH = [-0.5, 0.12, 0.28, 0.42, 0.58, 0.72, 0.88, 1.5];
  var dirs = [[1, -1], [-1, 1]];
  var best = null, a, b, i, L, R, e, pr, p;
  for (a = 0; a < TH.length; a++){
    for (b = 0; b < 2; b++){
      L = dirs[b][0]; R = dirs[b][1]; e = 0; pr = [];
      for (i = 0; i < 6; i++){
        p = (P[i].x <= TH[a]) ? L : R;
        pr.push(p);
        if (p !== P[i].y) e += w[i];
      }
      if (best === null || e < best.err - 1e-12){
        best = {t:TH[a], left:L, right:R, err:e, preds:pr};
      }
    }
  }
  return best;
}
/* AdaBoost weight update, exactly the four lines the exam wants */
function peAdaUpdate(w, preds, ys, eps){
  var alpha = 0.5 * Math.log((1 - eps) / eps);
  var shrink = Math.exp(-alpha);   /* factor for points the stump got RIGHT  */
  var grow = Math.exp(alpha);      /* factor for points the stump got WRONG  */
  var w2 = [], i, tot = 0;
  for (i = 0; i < 6; i++){
    w2[i] = w[i] * ((preds[i] === ys[i]) ? shrink : grow);
    tot += w2[i];
  }
  for (i = 0; i < 6; i++) w2[i] = w2[i] / tot;
  return {w: w2, alpha: alpha, shrink: shrink, grow: grow};
}

window.COURSES.push({
  id: "practical-ensemble",
  topic: "practical",
  order: 2, prio: 8,
  title: "Bagging, boosting and AdaBoost",
  steps: [
    {
      title: "Bias vs variance in one picture",
      body: "<p><b>The situation:</b> nine noisy points, one target curve. Whatever model you choose can be wrong in only two ways.</p><ul><li><b>Too stiff</b> — the grey straight line. It cannot bend, so more data will never help: that is <b>bias</b>. Drag the noise slider and it does not move at all.</li><li><b>Too flexible</b> — the red curve. It passes near all nine points; at noise = 0.60 it adds a wobble of amplitude 0.84 on top of the 0.90 shape, so nudge two points and the whole curve jumps. That is <b>variance</b>.</li><li><b>Right size</b> — the green curve: keeps the shape, drops the wobble.</li></ul><p><b>Hook:</b> bias = cannot bend · variance = changes when the data changes. The grey fit is fixed by <b>boosting</b>, the red one by <b>bagging</b> — the next two steps.</p>",
      sliders: [ {key:"noise", label:"noise in the data", min:0.05, max:0.6, step:0.05, value:0.2} ],
      draw: function(v){
        var X = function(x){ return 40 + (x + 2.2) / 4.4 * 320; };
        var Y = function(y){ return 105 - y * 44; };
        var f = function(x){ return 0.9 * Math.sin(x * 1.05); };
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="40" y1="105" x2="360" y2="105" stroke="#e2e8f0"/>';
        s += '<line x1="40" y1="30" x2="40" y2="180" stroke="#e2e8f0"/>';
        var dSim = '', dGood = '', dWig = '', i, x, y;
        for (i = 0; i <= 48; i++){
          x = -2.2 + 4.4 * i / 48;
          dSim  += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(0.42 * x + 0.1).toFixed(1) + ' ';
          dGood += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1) + ' ';
          dWig  += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x) + v.noise * 1.4 * Math.sin(6.4 * x)).toFixed(1) + ' ';
        }
        s += '<path d="' + dSim + '" fill="none" stroke="#64748b" stroke-width="2.5"/>';
        s += '<path d="' + dGood + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>';
        s += '<path d="' + dWig + '" fill="none" stroke="#dc2626" stroke-width="2.5"/>';
        for (i = 0; i < 9; i++){
          x = -2 + 0.5 * i;
          y = f(x) + v.noise * 0.95 * (peNoise(i + 1) * 2 - 1);
          s += '<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(y).toFixed(1) + '" r="3.6" fill="#334155"/>';
        }
        s += '<text x="46" y="200" font-size="10" fill="#64748b">— too stiff: bias, fixed by BOOSTING</text>';
        s += '<text x="46" y="215" font-size="10" fill="#0f766e">— right size: bias and variance both low</text>';
        s += '<text x="46" y="230" font-size="10" fill="#dc2626">— too flexible: variance, fixed by BAGGING</text>';
        return s + '</svg>';
      },
      note: function(v){
        return "noise = " + v.noise.toFixed(2) + " · the red curve's extra wobble has amplitude " + (v.noise * 1.4).toFixed(2) + " against a 0.90 signal — it moves with the sample, the grey line cannot move at all. That movement is what averaging many fits away.";
      },
      q: "The very flexible fit has low bias and high variance. Which repair actually targets it?",
      options: [
        "Boost the same small model for more rounds",
        "Average many fits, each trained on a bootstrap sample of the rows",
        "Add more features so the fit can bend even more"
      ],
      answer: 1,
      why: "Variance is the error that changes when the training sample changes. Resampling the rows many times and averaging decorrelates those changes, so the average is stable. Boosting adds capacity (lower bias); more features adds variance."
    },
    {
      title: "Bagging: sample, grow in parallel, average",
      body: "<p><b>The problem:</b> one deep tree memorises its 200 rows, then wobbles on new ones. You cannot get more data — so you make <i>versions</i> of it.</p><p><b>A version</b> = draw n rows with replacement. Each row misses all n draws with probability (1−1/n)ⁿ ≈ 1/e, so <b>37% never appear</b> and 63% appear at least once.</p><p><b>Grow B trees in parallel</b> (they never see each other), then average or majority-vote.</p><p><b>Why it works:</b> each tree memorises <i>different</i> noise, so the noise cancels while the signal — present in all of them — survives. Variance 0.40 → 0.40/B if the trees were independent, so the wobble falls by √B. Real trees share rows, so the honest form is ρ·0.40 + (1−ρ)·0.40/B — which is exactly why a random forest also randomises features.</p><p><em>Trap: bias passes straight through. Average 200 stumps and you still have a stump.</em></p>",
      sliders: [ {key:"trees", label:"number of trees B", min:1, max:40, step:1, value:5} ],
      draw: function(v){
        var B = Math.round(v.trees);
        var X = function(x){ return 45 + (x + 2) / 4 * 190; };
        var Y = function(y){ return 112 - y * 54; };
        var f = function(x){ return 0.9 * Math.sin(x * 1.15); };
        var sdOne = 0.58, sdVote = sdOne / Math.sqrt(B);
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="45" y1="' + Y(0).toFixed(1) + '" x2="240" y2="' + Y(0).toFixed(1) + '" stroke="#e2e8f0"/>';
        var d = '', i, x, dd, yy, t, a;
        for (i = 0; i <= 40; i++){
          x = -2 + 4 * i / 40;
          d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1) + ' ';
        }
        s += '<path d="' + d + '" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>';
        var shown = Math.min(B, 12);
        for (t = 1; t <= shown; t++){
          a = peA(t);
          dd = '';
          for (i = 0; i <= 40; i++){
            x = -2 + 4 * i / 40;
            yy = f(x) * (1 + 0.10 * a) + 0.22 * a + 0.10 * a * x;
            dd += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(yy).toFixed(1) + ' ';
          }
          s += '<path d="' + dd + '" fill="none" stroke="#5eead4" stroke-width="1"/>';
        }
        var sumA = 0, k;
        for (k = 1; k <= B; k++) sumA += peA(k);
        var mA = sumA / B, de = '';
        for (i = 0; i <= 40; i++){
          x = -2 + 4 * i / 40;
          yy = f(x) * (1 + 0.10 * mA) + 0.22 * mA + 0.10 * mA * x;
          de += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(yy).toFixed(1) + ' ';
        }
        s += '<path d="' + de + '" fill="none" stroke="#0f766e" stroke-width="3"/>';
        s += '<text x="45" y="212" font-size="10" fill="#64748b">faint = single trees · bold = their average</text>';
        s += '<text x="45" y="228" font-size="10" fill="#94a3b8">dashed = the truth the average is aiming at</text>';
        var x0 = 258, bw = 118;
        var w1 = bw * Math.min(1, sdOne / 0.75), w2 = bw * Math.min(1, sdVote / 0.75);
        s += '<text x="' + x0 + '" y="38" font-size="12" fill="#334155">B = ' + B + ' trees</text>';
        s += '<text x="' + x0 + '" y="56" font-size="10" fill="#0f766e">one tree: σ ≈ ' + sdOne.toFixed(2) + '</text>';
        s += '<rect x="' + x0 + '" y="62" width="' + bw + '" height="9" rx="4" fill="#e2e8f0"/>';
        s += '<rect x="' + x0 + '" y="62" width="' + w1.toFixed(1) + '" height="9" rx="4" fill="#14b8a6"/>';
        s += '<text x="' + x0 + '" y="92" font-size="10" fill="#b45309">the vote: σ ≈ ' + sdVote.toFixed(2) + '</text>';
        s += '<rect x="' + x0 + '" y="98" width="' + bw + '" height="9" rx="4" fill="#e2e8f0"/>';
        s += '<rect x="' + x0 + '" y="98" width="' + w2.toFixed(1) + '" height="9" rx="4" fill="#f59e0b"/>';
        s += '<text x="' + x0 + '" y="126" font-size="10" fill="#64748b">σ ÷ √B</text>';
        s += '<text x="' + x0 + '" y="152" font-size="10" fill="#64748b">bootstrap: 63% of rows</text>';
        s += '<text x="' + x0 + '" y="168" font-size="10" fill="#64748b">grow all B in parallel</text>';
        s += '<text x="' + x0 + '" y="184" font-size="10" fill="#64748b">average / majority vote</text>';
        return s + '</svg>';
      },
      note: function(v){
        var B = Math.round(v.trees);
        return "<b>B = " + B + "</b> · one tree σ ≈ 0.58, so the average σ ≈ 0.58/√" + B + " = <b>" + (0.58 / Math.sqrt(B)).toFixed(2) + "</b>. Variance fell by B; the bias did not move. Ten trees of variance 0.40 → 0.04.";
      },
      q: "Ten trees each have prediction variance 0.40 and are roughly independent. What is the variance of their average?",
      options: ["0.40", "0.04", "0.20", "0.004"],
      answer: 1,
      why: "Averaging independent fits divides variance by B: 0.40/10 = 0.04. (Standard deviation, not variance, divides by √B — the classic trap is answering 0.40/√10 ≈ 0.13.)"
    },
    {
      title: "AdaBoost, one round at a time",
      body: "<p><b>The idea:</b> weak learners, one at a time. After each one, turn up the volume on the points it got wrong so the next one is forced onto them. Then everyone votes, the accurate learners having more say.</p><div style='background:#f8fafc;border:1px solid #e8eef6;border-radius:8px;padding:8px 10px;margin:7px 0;font-size:11.5px;line-height:1.75'><b>Worked round</b> — 4 points, labels + − + −, every weight 0.25.<br>Stump at 1.5 misses only point 3 → <b>ε = 0.25</b> → <b>α = ½ ln(0.75/0.25) = 0.549</b><br>correct ×e<sup>−0.549</sup> = ×0.577 → <b>0.167</b> · missed ×e<sup>+0.549</sup> = ×1.732 → <b>0.500</b><br><i>Point 3 now holds half the total weight — the next stump is dragged there.</i></div><p><b>Vote:</b> F(x) = Σ α·h(x), then take the sign. α is just <b>how much that learner's opinion is worth</b> — a stump that is almost always right speaks loudly, a coin-flip stump gets α = 0 and is ignored completely.</p><p><em>Trap: ε ≥ 0.5 means worse than guessing — flip the stump, or abort the round.</em></p><p><em>The panel beside you runs a six-point version: press Next round and read the ε, α and weights it reports.</em></p>",
      init: function(){
        return {
          w: [1/6, 1/6, 1/6, 1/6, 1/6, 1/6],
          round: 0, err: null, alpha: null, shrink: null, grow: null,
          t: null, left: 1, right: -1, preds: [], msg: ""
        };
      },
      actions: [
        {
          label: "Next round",
          run: function(st){
            if (!st.w) { st.w = [1/6, 1/6, 1/6, 1/6, 1/6, 1/6]; st.round = 0; }
            var P = pePts(), ys = [], i;
            for (i = 0; i < 6; i++) ys.push(P[i].y);
            var b = peBest(st.w);
            st.t = b.t; st.left = b.left; st.right = b.right; st.preds = b.preds;
            if (b.err > 0.5){
              st.err = b.err; st.alpha = null; st.shrink = null; st.grow = null;
              st.msg = "ε = " + b.err.toFixed(3) + " > 0.5 — ABORT: worse than a coin flip";
              return;
            }
            if (b.err < 1e-9){
              st.err = 0; st.alpha = null; st.shrink = null; st.grow = null;
              st.msg = "ε = 0 — a perfect stump, α would be infinite: stop";
              return;
            }
            var u = peAdaUpdate(st.w, b.preds, ys, b.err);
            st.w = u.w; st.round = (st.round || 0) + 1;
            st.err = b.err; st.alpha = u.alpha; st.shrink = u.shrink; st.grow = u.grow;
            st.msg = "";
          }
        },
        {
          label: "Reset weights",
          run: function(st){
            st.w = [1/6, 1/6, 1/6, 1/6, 1/6, 1/6];
            st.round = 0; st.err = null; st.alpha = null; st.shrink = null; st.grow = null;
            st.t = null; st.left = 1; st.right = -1; st.preds = []; st.msg = "";
          }
        }
      ],
      draw: function(v, st){
        var P = pePts();
        var w = (st && st.w) ? st.w : [1/6, 1/6, 1/6, 1/6, 1/6, 1/6];
        var rnd = (st && st.round) ? st.round : 0;
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="16" y="20" font-size="11" fill="#334155">round ' + rnd + ' · circle area ∝ weight · stump = one threshold</text>';
        s += '<line x1="20" y1="146" x2="380" y2="146" stroke="#cbd5e1"/>';
        if (st && st.t !== null && st.t !== undefined && st.t > 0 && st.t < 1){
          var tx = 30 + st.t * 370;
          s += '<line x1="' + tx.toFixed(1) + '" y1="72" x2="' + tx.toFixed(1) + '" y2="146" stroke="#b45309" stroke-width="2" stroke-dasharray="5 4"/>';
          s += '<text x="' + (tx + 3).toFixed(1) + '" y="68" font-size="9" fill="#b45309">x ' + (st.t < 0.5 ? '≤' : '&gt;') + ' ' + st.t.toFixed(2) + '</text>';
        }
        var i, cx, r, col, ring;
        for (i = 0; i < 6; i++){
          cx = 30 + P[i].x * 370;
          r = 4 + 34 * w[i];
          col = (P[i].y > 0) ? '#0f766e' : '#b45309';
          ring = (st && st.preds && st.preds.length === 6 && st.preds[i] !== P[i].y);
          s += '<circle cx="' + cx.toFixed(1) + '" cy="112" r="' + r.toFixed(1) + '" fill="' + col + '" opacity="0.92"';
          if (ring) s += ' stroke="#dc2626" stroke-width="3"';
          s += '/>';
          s += '<text x="' + (cx - 7).toFixed(1) + '" y="116" font-size="9" fill="#ffffff">' + (P[i].y > 0 ? '+1' : '−1') + '</text>';
          s += '<text x="' + (cx - 13).toFixed(1) + '" y="160" font-size="9" fill="#64748b">' + w[i].toFixed(3) + '</text>';
        }
        if (st && st.err !== null && st.err !== undefined && st.alpha !== null && st.alpha !== undefined){
          s += '<text x="14" y="182" font-size="11" fill="#0f766e">ε = ' + st.err.toFixed(3) + ' → α = ½ ln((1−ε)/ε) = ' + st.alpha.toFixed(3) + '</text>';
          s += '<text x="14" y="199" font-size="10" fill="#b45309">right × e⁻α = ' + st.shrink.toFixed(3) + ' · missed × e⁺α = ' + st.grow.toFixed(3) + '</text>';
          s += '<text x="14" y="214" font-size="10" fill="#64748b">then divide by the new total → weights sum to 1</text>';
        } else if (st && st.msg){
          s += '<text x="14" y="182" font-size="10" fill="#dc2626">' + st.msg + '</text>';
          s += '<text x="14" y="199" font-size="10" fill="#64748b">flip the stump instead: 1 − ε becomes its error</text>';
        } else {
          s += '<text x="14" y="182" font-size="11" fill="#64748b">all weights equal 1/6 = 0.167 — press “Next round”.</text>';
        }
        s += '<text x="14" y="232" font-size="10" fill="#dc2626">red ring = this stump got the point wrong</text>';
        return s + '</svg>';
      },
      note: function(v, st){
        var w = (st && st.w) ? st.w : [1/6, 1/6, 1/6, 1/6, 1/6, 1/6];
        var out = "<b>round " + ((st && st.round) ? st.round : 0) + "</b> · weights ";
        var i, parts = [];
        for (i = 0; i < 6; i++) parts.push(w[i].toFixed(3));
        out += parts.join(" · ") + "<br>";
        if (st && st.err !== null && st.err !== undefined && st.alpha !== null && st.alpha !== undefined){
          out += "ε = " + st.err.toFixed(3) + " → α = 0.5 × ln(" + (1 - st.err).toFixed(3) + "/" + st.err.toFixed(3) + ") = " + st.alpha.toFixed(3) + " · correct × " + st.shrink.toFixed(3) + " · missed × " + st.grow.toFixed(3) + ".<br>";
        }
        out += "Worked line: ε = 0.2 → α = ½ ln(0.8/0.2) = ½ ln 4 = <b>0.693</b>, so a missed point ends up (1−ε)/ε = "
             + "4× as heavy as a correct one.";
        return out;
      },
      q: "A stump achieves ε = 0.2. Its vote α is…",
      options: ["0.693", "1.386", "0.347", "0.223"],
      answer: 0,
      why: "α = ½ ln((1−ε)/ε) = ½ ln(0.8/0.2) = ½ ln 4 = ½ × 1.386 = 0.693. Option 2 forgets the ½, option 3 halves it twice, option 4 is ½ × 0.2/0.8."
    },
        {
      title: "2024 Q2: the pseudo-code they actually asked for",
      body: String.raw`<p><b>What the exam gave</b> (AdaBoost, labels Y/N, d tuples): initialise weights to 1/d; for i = 1 to k, resample Dᵢ, train Mᵢ, compute <span class="tex" data-tex="error(M_i)=\sum_j w_j\,err(X_j)"></span>, abort if error &gt; 0.5, and for each correctly classified tuple multiply its weight by <span class="tex" data-tex="\dfrac{error(M_i)}{1-error(M_i)}"></span>, then normalise.</p>
        <p><b>What it asked for</b> — and this is the whole question — was <i>only the classification phase</i>: after training, how do you use the ensemble to classify a new tuple X? Not the training loop, not the derivation.</p>
        <p><b>The answer</b> (given in the panel, same abstraction level as the paper): loop over the k models, give each a vote weighted by how accurate it was, add votes per class, return the class with the most votes.</p>
        <p><b>The trap.</b> The paper's training phase never computes α, and its update factor is <span class="tex" data-tex="\varepsilon/(1-\varepsilon)"></span> — the <i>inverse</i> of the usual <span class="tex" data-tex="e^{-\alpha}"></span>. For voting you need <span class="tex" data-tex="\log\dfrac{1-\varepsilon}{\varepsilon}"></span> (that is 2α), <b>not</b> the update factor. Writing ε/(1−ε) as the vote weight is the mark-losing slip.</p>`,
      draw: function () {
        return "<pre style='margin:0;font-family:Consolas,monospace;font-size:10.5px;line-height:1.65;background:#0b1b33;color:#d7e3f4;padding:12px;border-radius:8px;overflow-x:auto'>" +
          "<b style='color:#7ee0c0'>// Classification phase — classify a tuple X</b>\n" +
          "vote = {}                                  <span style='color:#8fa6c4'>// running total per class</span>\n" +
          "For i = 1 to k do\n" +
          "    w<sub>i</sub> = log( (1 - error(M<sub>i</sub>)) / error(M<sub>i</sub>) )   <span style='color:#8fa6c4'>// vote weight</span>\n" +
          "    c = M<sub>i</sub>(X)                             <span style='color:#8fa6c4'>// predicted class of X</span>\n" +
          "    vote[c] = vote[c] + w<sub>i</sub>\n" +
          "Endfor\n" +
          "Return the class c with the largest vote[c]\n\n" +
          "<span style='color:#f0b37e'>error = 0    -> w is very large (perfect model dominates)</span>\n" +
          "<span style='color:#f0b37e'>error = 0.5  -> w = 0 (a coin flip gets no say)</span>\n" +
          "<span style='color:#f0b37e'>1/2 log(...) is also accepted — same ranking by error</span>" +
          "</pre>";
      },
      q: "Given the 2024 Q2 training phase, what vote weight should model M_i carry when classifying a new tuple?",
      options: [
        "log( (1 − error(M_i)) / error(M_i) )",
        "error(M_i) / (1 − error(M_i))",
        "1 / k, so every model votes equally",
        "error(M_i) / 0.5"
      ],
      answer: 0,
      why: "The vote weight is log((1−ε)/ε) — equivalently 2α. Option 2 is the weight-update factor used during training, which is its inverse; reusing it as the vote weight is the standard error. Option 3 ignores that a stump that was right 95% of the time must outweigh one that was right 55% of the time."
    },
{
      title: "Optional deep dive: where α = ½ ln((1−ε)/ε) comes from",
      body: String.raw`<p>The formula looks arbitrary until you see it is simply the weight that does the most damage to the loss. Here is the whole derivation — three lines of calculus that turn a memorised rule into something you can defend.</p>
        <div class="proof">
          <div class="pf-step"><span class="pf-n">1</span><div>
            <div class="pf-t">Score points, then exponentiate the loss</div>
            <span class="tex" data-tex="L=\sum_i \exp\!\left(-y_i F(x_i)\right),\qquad F=\sum_t \alpha_t h_t(x)"></span>
            <div class="pf-why"><b>Why this loss:</b> a correctly classified point has a large <span class="tex" data-tex="y_iF(x_i)"></span>, so its loss collapses toward 0; a wrong one is punished exponentially.</div></div></div>

          <div class="pf-step"><span class="pf-n">2</span><div>
            <div class="pf-t">Add one new learner with weight α</div>
            <span class="tex" data-tex="\exp\!\left(-y_i(F+\alpha h(x_i))\right)=\exp(-y_iF)\cdot\exp\!\left(-\alpha\,y_ih(x_i)\right)"></span>
            <div class="pf-why"><b>Why it factors:</b> the old score is untouched — the new learner only multiplies each point's loss by a term depending on whether that point is right.</div></div></div>

          <div class="pf-step"><span class="pf-n">3</span><div>
            <div class="pf-t">Only two cases exist</div>
            <span class="tex" data-tex="y_ih(x_i)=+1\Rightarrow\times e^{-\alpha}\qquad y_ih(x_i)=-1\Rightarrow\times e^{+\alpha}"></span>
            <div class="pf-why"><b>Why:</b> that product is either +1 or −1, so the population splits into the correct fraction <span class="tex" data-tex="(1-\varepsilon)"></span> and the wrong fraction <span class="tex" data-tex="\varepsilon"></span>.</div></div></div>

          <div class="pf-step"><span class="pf-n">4</span><div>
            <div class="pf-t">The reweighted total, up to a constant</div>
            <span class="tex" data-tex="\propto(1-\varepsilon)\,e^{-\alpha}+\varepsilon\,e^{+\alpha}"></span>
            <div class="pf-why"><b>Why this matters:</b> "shrink the correct, grow the wrong" is no longer a recipe someone told you — it <i>is</i> the loss, reorganised.</div></div></div>

          <div class="pf-step"><span class="pf-n">5</span><div>
            <div class="pf-t">Minimise over α</div>
            <span class="tex" data-tex="-(1-\varepsilon)e^{-\alpha}+\varepsilon e^{\alpha}=0\;\Rightarrow\;e^{2\alpha}=\dfrac{1-\varepsilon}{\varepsilon}"></span>
            <div class="pf-why"><b>Why a minimum:</b> the second derivative is positive, so this stationary point is the bottom of the bowl, not the top.</div></div></div>

          <div class="pf-step key"><span class="pf-n">6</span><div>
            <div class="pf-t">Log both sides and halve</div>
            <span class="tex" data-tex="\alpha=\tfrac{1}{2}\ln\dfrac{1-\varepsilon}{\varepsilon}"></span>
            <div class="pf-why"><b>This is the answer to "why that formula".</b> Not a heuristic — the α that minimises exponential loss for this particular learner.</div></div></div>

          <div class="pf-step"><span class="pf-n">7</span><div>
            <div class="pf-t">Check the limits, including the abort rule</div>
            <span class="tex" data-tex="\varepsilon=0.2\Rightarrow\alpha=0.693\qquad\varepsilon=0.5\Rightarrow\alpha=0\qquad\varepsilon=0.6\Rightarrow\alpha=-0.203"></span>
            <div class="pf-why"><b>Why stop when ε &gt; 0.5:</b> at a coin flip the learner gets no say at all; beyond it α turns negative, meaning the learner is reliably <i>wrong</i>, so you flip it rather than trust it.</div></div></div>
        </div>
        <p><em>One consequence worth quoting: at the optimal α the two terms become equal, <span class="tex" data-tex="(1-\varepsilon)e^{-\alpha}=\varepsilon e^{\alpha}=\sqrt{\varepsilon(1-\varepsilon)}"></span>, so each round scales the total weight by about <span class="tex" data-tex="2\sqrt{\varepsilon(1-\varepsilon)}"></span> — which is the quantity that bounds AdaBoost's training error.</em></p>`,
      q: "At the optimal α, which two quantities become equal?",
      options: [
        "The weight given to correct points and to wrong points",
        "The loss contributed by correct points and by wrong points",
        "α and ε",
        "This learner's vote and the previous learner's vote"
      ],
      answer: 1,
      why: "Setting the derivative to zero forces (1−ε)e^(−α) = εe^(+α): the loss contributed by correct points equals the loss contributed by wrong ones, which is precisely what α is chosen to achieve. It is not equal weights — the weights differ by design, and that ratio is the point of the method."
    },
{
      title: "The exam trap: who fixes what",
      body: "<p><b>The situation:</b> a two-mark question — which ensemble fixes variance, which fixes bias. Swap the pair and both marks go.</p><ul><li><b>Bagging fixes variance.</b> Resample the rows, grow in parallel, average: it deletes the part of the error that moves when the sample moves. It cannot fix bias — bagging 200 stumps still draws a stump-shaped boundary.</li><li><b>Boosting fixes bias.</b> Reweight the rows, grow in sequence: each new stump works on what the last one missed, so the sum can bend where no single stump could.</li></ul><p><b>The abort number.</b> α = ½ ln((1−ε)/ε) needs <b>ε &lt; 0.5</b>. At ε = 0.5 exactly, α = 0, a vote worth nothing. At ε = 0.60, α = ½ ln(0.4/0.6) = <b>−0.203</b>: the learner is worse than a coin flip, so <b>abort — flip its predictions</b> and the error becomes 1 − 0.60 = 0.40. Never submit a negative α.</p><p><b>Hook:</b> bagging = ask 100 people once · boosting = keep re-asking the ones you failed.</p>",
      draw: function(){
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<rect x="16" y="12" width="176" height="28" rx="6" fill="#0f766e"/>';
        s += '<text x="52" y="31" font-size="13" fill="#ffffff">BAGGING</text>';
        s += '<rect x="208" y="12" width="176" height="28" rx="6" fill="#b45309"/>';
        s += '<text x="232" y="31" font-size="13" fill="#ffffff">BOOSTING / AdaBoost</text>';
        s += '<text x="16" y="60" font-size="10" fill="#334155">bootstrap: 63% of rows</text>';
        s += '<text x="208" y="60" font-size="10" fill="#334155">reweight the mistakes</text>';
        s += '<text x="16" y="78" font-size="10" fill="#334155">trees grown in parallel</text>';
        s += '<text x="208" y="78" font-size="10" fill="#334155">stumps grown in sequence</text>';
        s += '<text x="16" y="96" font-size="10" fill="#334155">average / majority vote</text>';
        s += '<text x="208" y="96" font-size="10" fill="#334155">weighted vote by α</text>';
        s += '<rect x="16" y="108" width="176" height="30" rx="6" fill="#ccfbf1"/>';
        s += '<text x="40" y="128" font-size="12" fill="#0f766e">fixes VARIANCE</text>';
        s += '<rect x="208" y="108" width="176" height="30" rx="6" fill="#fef3c7"/>';
        s += '<text x="232" y="128" font-size="12" fill="#b45309">fixes BIAS</text>';
        s += '<text x="16" y="160" font-size="10" fill="#64748b">200 bagged stumps = still a stump</text>';
        s += '<text x="208" y="160" font-size="10" fill="#64748b">stumps in sequence can bend</text>';
        s += '<text x="16" y="186" font-size="11" fill="#dc2626">swap the two words and the mark is gone.</text>';
        s += '<text x="16" y="206" font-size="10" fill="#334155">ε = 0.50 → α = 0 · ε = 0.60 → α = −0.203 → ABORT</text>';
        s += '<text x="16" y="222" font-size="10" fill="#64748b">flip that stump and its error is 1 − 0.60 = 0.40, α = +0.203</text>';
        s += '<text x="16" y="236" font-size="10" fill="#64748b">ε = 0.20 → α = 0.693: the missed point counts (1−ε)/ε = 4×</text>';
        return s + '</svg>';
      },
      q: "Which sentence earns the mark?",
      options: [
        "Bagging reduces bias; boosting reduces variance.",
        "Bagging reduces variance; boosting reduces bias.",
        "Both reduce variance, but only bagging reduces bias.",
        "Both reduce bias, but only boosting reduces variance."
      ],
      answer: 1,
      why: "Bagging averages models fitted on resampled data, so it cancels the sampling noise (variance) but keeps each model's bias. Boosting reweights the failures, so the additive model can fit what one weak learner cannot (bias)."
    }
  ]
});
