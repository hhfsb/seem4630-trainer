/* trees-2-prune — overfitting, pruning, preprocessing, Weka */
window.COURSES = window.COURSES || [];

/* shared helpers for step 1 (a 10-row toy learning curve) */
function tTrain(d){ return 100 - 55 * Math.exp(-0.55 * (d - 1)); }
function tTest(d){
  if (d <= 4) return 55 + 25 * (d - 1) / 3;
  var e = 80 - 3.2 * Math.pow(d - 4, 1.25);
  return e < 38 ? 38 : e;
}

/* cost-complexity candidates: [leaves, resubstitution error R] */
var T_CAND = [[5, 0.27], [4, 0.30], [3, 0.35], [2, 0.42], [1, 0.55]];

function tBestTree(alpha){
  var best = null, bi = 0, i, c;
  for (i = 0; i < T_CAND.length; i++) {
    c = T_CAND[i][1] + alpha * T_CAND[i][0];
    if (best === null || c < best - 1e-9) { best = c; bi = i; }
  }
  return { i: bi, n: T_CAND[bi][0], R: T_CAND[bi][1], val: best };
}

window.COURSES.push({
  id: "trees-prune",
  topic: "trees",
  order: 2, prio: 6,
  title: "Pruning, preprocessing and Weka",
  steps: [
    {
      title: "The tree that memorised 300 flats",
      body: "<p><b>Situation:</b> 300 past flats, 9 attributes, predict <em>sold within 30 days</em>. J48 grown to depth 12 labels <b>299 of 300</b> training rows right, but on 60 new flats it gets <b>30 right (50%)</b>. Two of those training rows were data-entry typos; the tree learned them anyway.</p><p>Drag <b>max depth</b> and read the two curves: train accuracy climbs to <b>99.6%</b> at depth 10, while test accuracy peaks at <b>80%</b> at depth 4 and then sinks 30 points to <b>50%</b>. Same U-shape as the general overfitting lesson, with depth as the knob.</p><p><em>Hook: past depth 4 every extra split buys one training row and pays for it twice in new towns.</em></p>",
      sliders: [ {key:"depth", label:"max depth", min:1, max:10, step:1, value:4} ],
      draw: function(v){
        var X = function(d){ return 38 + (d - 1) / 9 * 210; };
        var Y = function(a){ return 200 - (a - 40) * 2.6; };
        var i, d, tp = "", vp = "", g = [40, 60, 80, 100];
        for (i = 0; i <= 54; i++) {
          d = 1 + 9 * i / 54;
          tp += (i ? "L" : "M") + X(d).toFixed(1) + " " + Y(tTrain(d)).toFixed(1) + " ";
        }
        for (i = 0; i <= 54; i++) {
          d = 1 + 9 * i / 54;
          vp += (i ? "L" : "M") + X(d).toFixed(1) + " " + Y(tTest(d)).toFixed(1) + " ";
        }
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<line x1="38" y1="200" x2="252" y2="200" stroke="#94a3b8"/>' +
          '<line x1="38" y1="200" x2="38" y2="36" stroke="#94a3b8"/>';
        for (i = 0; i < g.length; i++) {
          s += '<line x1="38" y1="' + Y(g[i]).toFixed(1) + '" x2="252" y2="' + Y(g[i]).toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="3 3"/>' +
            '<text x="10" y="' + (Y(g[i]) + 3).toFixed(1) + '" font-size="9" fill="#94a3b8">' + g[i] + '</text>';
        }
        s += '<path d="' + tp + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>' +
          '<path d="' + vp + '" fill="none" stroke="#b45309" stroke-width="2.5"/>';
        var mx = X(v.depth);
        s += '<line x1="' + mx.toFixed(1) + '" y1="36" x2="' + mx.toFixed(1) + '" y2="200" stroke="#334155" stroke-dasharray="4 3"/>' +
          '<circle cx="' + mx.toFixed(1) + '" cy="' + Y(tTrain(v.depth)).toFixed(1) + '" r="3.5" fill="#0f766e"/>' +
          '<circle cx="' + mx.toFixed(1) + '" cy="' + Y(tTest(v.depth)).toFixed(1) + '" r="3.5" fill="#b45309"/>';
        var xl = [1, 4, 7, 10];
        for (i = 0; i < xl.length; i++)
          s += '<text x="' + (X(xl[i]) - 3).toFixed(1) + '" y="213" font-size="9" fill="#94a3b8">' + xl[i] + '</text>';
        s += '<text x="105" y="232" font-size="9" fill="#64748b">max depth</text>' +
          '<text x="118" y="20" font-size="9" fill="#0f766e">train</text>' +
          '<text x="158" y="20" font-size="9" fill="#b45309">test</text>' +
          '<text x="180" y="20" font-size="9" fill="#94a3b8">% accuracy</text>';

        /* the tree that depth 4 would grow, drawn level by level */
        var lev = v.depth, y0 = 40, y1 = 194, lh = lev > 1 ? (y1 - y0) / (lev - 1) : 0;
        var xs1 = [318], xs2 = [292, 344], xs3 = [274, 318, 362];
        var pos = [], L, j, nShow, xs, edges = "", nodes = "";
        for (L = 0; L < lev; L++) {
          nShow = Math.min(Math.pow(2, L), 3);
          xs = nShow === 1 ? xs1 : (nShow === 2 ? xs2 : xs3);
          pos[L] = [];
          for (j = 0; j < nShow; j++) pos[L].push({ x: xs[j], y: y0 + L * lh });
          if (Math.pow(2, L) > 3) s += '<text x="' + (pos[L][2].x + 12) + '" y="' + (pos[L][2].y + 3).toFixed(1) + '" font-size="9" fill="#94a3b8">+</text>';
        }
        for (L = 1; L < lev; L++) {
          var prev = pos[L - 1].length, cur = pos[L].length;
          for (j = 0; j < cur; j++) {
            var pi = Math.floor(j * prev / cur);
            if (pi > prev - 1) pi = prev - 1;
            edges += '<line x1="' + pos[L - 1][pi].x + '" y1="' + pos[L - 1][pi].y.toFixed(1) + '" x2="' + pos[L][j].x + '" y2="' + pos[L][j].y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1.5"/>';
          }
        }
        var r = Math.max(1.7, Math.min(4.5, lh * 0.24));
        for (L = 0; L < lev; L++) {
          for (j = 0; j < pos[L].length; j++) {
            var isLeaf = (L === lev - 1);
            nodes += '<circle cx="' + pos[L][j].x + '" cy="' + pos[L][j].y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (isLeaf ? "#b45309" : "#0f766e") + '"/>';
          }
        }
        s += edges + nodes +
          '<text x="266" y="24" font-size="9" fill="#64748b">tree @ depth ' + lev + (lev > 1 ? ' · ' + Math.pow(2, lev - 1) + '+ leaves' : '') + '</text>' +
          '</svg>';
        return s;
      },
      note: function(v){
        var tr = tTrain(v.depth), te = tTest(v.depth);
        return "<b>depth " + v.depth + "</b> · train " + tr.toFixed(1) + "% · test " + te.toFixed(1) + "%" +
          (v.depth === 4 ? " — this is the test-accuracy peak, the depth to ship." :
            (v.depth < 4 ? " — underfit: the tree has not found all the real structure yet." :
              " — test accuracy is already " + (80 - te).toFixed(1) + " points below the peak at depth 4."));
      },
      q: "At depth 10 the tree scores 99.6% on the 300 training flats and 50% on 60 new ones, while depth 4 scored 80% on the same 60. What is the honest reading?",
      options: [
        "The extra splits fit quirks of those 300 rows (a typo, a one-off price) that never repeat, so depth 4 generalises better",
        "The 60-flat test set is small, so the 30-point gap is just sampling noise",
        "Deeper trees must lose test accuracy because more leaves always mean more error"
      ],
      answer: 0,
      why: "60 flats at 50% has a standard error of √(0.5×0.5/60) = 6.5%, so ±13% at 95% — the 30-point gap is far outside noise, and it is systematic: it grows as depth grows. Option 3 is wrong in the other direction: extra leaves are harmless only while they track real structure. Train error can always be driven to 0 — that is resubstitution, not learning."
    },
    {
      title: "The repair: cut branches, pre or post",
      body: "<p><b>Where you are:</b> that depth-12 tree got 299/300 training flats but only 50% on new ones. The repair is to delete branches that earn less accuracy than they cost.</p><p><b>Pre-pruning — stop growing.</b> Before fitting you set a limit: max depth 4, or “every leaf keeps at least 20 rows” (J48's <code>-M 20</code>). One fit, cheap; but you must guess the limit, and a split that only pays off two levels down is lost.</p><p><b>Post-pruning — grow then cut.</b> Grow the full 5-leaf tree, then repeatedly replace a subtree by one leaf. Score each candidate subtree by <code>R<sub>α</sub> = R + α·|T|</code>: R = training error, |T| = number of leaves. Keep the smallest score. α = 0 keeps everything; bigger α buys fewer leaves.</p><p><em>Hook: pre-pruning never plants the branch; post-pruning plants it and bills you per leaf.</em></p>",
      sliders: [ {key:"alpha", label:"penalty α", min:0, max:0.12, step:0.005, value:0.04} ],
      draw: function(v){
        var w = tBestTree(v.alpha), n = w.n;
        var internB = n >= 3, internC = n >= 3, internE = n >= 5;
        var visB = n >= 2, visC = n >= 2, visDE = n >= 3, visHI = n >= 3, visFG = n >= 5;
        var N = {
          A: {x:200, y:38, vis:true,  inn:true},
          B: {x:104, y:104, vis:visB, inn:internB},
          C: {x:296, y:104, vis:visC, inn:internC},
          D: {x:46,  y:162, vis:visDE, inn:false},
          E: {x:152, y:162, vis:visDE, inn:internE},
          F: {x:110, y:214, vis:visFG, inn:false},
          G: {x:198, y:214, vis:visFG, inn:false},
          H: {x:250, y:162, vis:visHI, inn:false},
          I: {x:346, y:162, vis:visHI, inn:false}
        };
        var E2 = [["A","B"],["A","C"],["B","D"],["B","E"],["E","F"],["E","G"],["C","H"],["C","I"]];
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="14" y="22" font-size="11" fill="#334155">α = ' + v.alpha.toFixed(3) + '</text>' +
          '<text x="14" y="38" font-size="9" fill="#64748b">kept tree: ' + n + (n === 1 ? ' leaf (stump)' : ' leaves') + '</text>';
        var i, k1, k2;
        for (i = 0; i < E2.length; i++) {
          k1 = N[E2[i][0]]; k2 = N[E2[i][1]];
          if (k1.vis && k2.vis)
            s += '<line x1="' + k1.x + '" y1="' + k1.y + '" x2="' + k2.x + '" y2="' + k2.y + '" stroke="#94a3b8" stroke-width="2"/>';
        }
        var keys = ["A","B","C","D","E","F","G","H","I"], nd, wasInternal = {A:1, B:1, C:1, E:1};
        for (i = 0; i < keys.length; i++) {
          nd = N[keys[i]];
          if (!nd.vis) continue;
          if (nd.inn) {
            s += '<circle cx="' + nd.x + '" cy="' + nd.y + '" r="10" fill="#0f766e"/>' +
              '<text x="' + (nd.x - 3.5) + '" y="' + (nd.y + 4) + '" font-size="10" fill="#fff">' + keys[i] + '</text>';
          } else {
            s += '<rect x="' + (nd.x - 9) + '" y="' + (nd.y - 8) + '" width="18" height="16" rx="3" fill="#b45309"/>' +
              '<text x="' + (nd.x - 3.5) + '" y="' + (nd.y + 4) + '" font-size="10" fill="#fff">' + keys[i] + '</text>';
            if (wasInternal[keys[i]])
              s += '<circle cx="' + nd.x + '" cy="' + nd.y + '" r="14" fill="none" stroke="#0f766e" stroke-dasharray="3 3"/>';
          }
        }
        s += '<circle cx="26" cy="62" r="6" fill="#0f766e"/><text x="36" y="66" font-size="9" fill="#64748b">split</text>' +
          '<rect x="20" y="80" width="12" height="11" rx="2" fill="#b45309"/><text x="36" y="90" font-size="9" fill="#64748b">leaf</text>' +
          '<text x="120" y="228" font-size="10" fill="#334155">|T| = ' + n + ' · R(T) = ' + w.R.toFixed(2) + ' · R<tspan font-size="7" dy="3">α</tspan><tspan dy="-3"> = ' + w.val.toFixed(3) + '</tspan></text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var w = tBestTree(v.alpha), rows = "", i, val;
        for (i = 0; i < T_CAND.length; i++) {
          val = T_CAND[i][1] + v.alpha * T_CAND[i][0];
          rows += "<li>" + (i === w.i ? "<b>" : "") + T_CAND[i][0] + " leaves → " +
            T_CAND[i][1].toFixed(2) + " + " + v.alpha.toFixed(3) + "×" + T_CAND[i][0] + " = <b>" + val.toFixed(3) + "</b>" +
            (i === w.i ? " ← kept" : "") + (i === w.i ? "</b>" : "") + "</li>";
        }
        return "Every candidate subtree scored at α = " + v.alpha.toFixed(3) + " — the cheapest wins:<ul>" + rows + "</ul>" +
          (v.alpha === 0 ? "At α = 0 the full tree always wins: leaves are free." :
            (w.n === 1 ? "Very large α collapses everything to one leaf — the majority-class stump." :
              "Pruning removed " + (5 - w.n) + " of the 5 leaves here; the training error rose from 0.27 to " + w.R.toFixed(2) + "."));
      },
      q: "The full tree has 5 leaves and training error 0.27. Cutting one branch gives 4 leaves and error 0.30. At α = 0.04, which do you keep?",
      options: [
        "4 leaves — 0.30 + 0.04×4 = 0.46 beats 0.27 + 0.04×5 = 0.47",
        "5 leaves — its error 0.27 is lower, so it scores lower",
        "4 leaves for any α, because pruning always lowers the score"
      ],
      answer: 0,
      why: "Plug in both: full tree 0.27 + 0.200 = 0.470, pruned tree 0.30 + 0.160 = 0.460 — the 4-leaf version wins by 0.010. Option 2 forgets the α·|T| term; option 3 is false, since at α = 0 the extra leaf is free and the full tree wins 0.27 to 0.30."
    },
    {
      title: "Four fixes before you fit",
      body: "<p><b>Situation:</b> in the 300-flat table, income has <b>12 blank cells</b>, one penthouse at <b>1,000k</b> while everyone else sits in 20–100k, and two rows typed 34.2 / 34.8 for the same flat. Each fault breaks the tree a different way.</p><p><b>Missing (12 rows)</b> — fill with the column mean <b>60</b> (or the mode of a nominal column), or let J48 send the row down both branches weighted by each side's share, e.g. 3/4 and 1/4.</p><p><b>Noise</b> — bin the value into [30,40) so a typo cannot become its own branch.</p><p><b>Scale</b> — min-max: (80−20)/(100−20) = <b>0.75</b>; z-score: (80−60)/20 = <b>+1.00</b>. Two rulers, one flat; the slider walks it along both.</p><p><b>Discretise</b> — 5 equal bins; 80 falls in bin 4 = [68,84).</p><p><em>Hook: min-max measures from the two extremes, z measures in standard deviations.</em></p>",
      sliders: [ {key:"x", label:"income x (thousand)", min:20, max:100, step:1, value:80} ],
      draw: function(v){
        var min = 20, max = 100, mean = 60, sd = 20;
        var mm = (v.x - min) / (max - min), zz = (v.x - mean) / sd;
        var bin = Math.min(5, Math.floor((v.x - min) / (max - min) * 5) + 1);
        var X = function(x){ return 40 + (x - min) / (max - min) * 300; };
        var Xn = function(t){ return 40 + t * 300; };
        var Xz = function(z){ return 40 + (z + 3) / 6 * 300; };
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="40" y="20" font-size="11" fill="#334155">raw x = ' + v.x + 'k</text>' +
          '<text x="200" y="20" font-size="10" fill="#0f766e">min-max ' + mm.toFixed(2) + ' · z ' + zz.toFixed(2) + '</text>';
        var b, bx, bw = 300 / 5;
        for (b = 0; b < 5; b++) {
          bx = 40 + b * bw;
          s += '<rect x="' + bx.toFixed(1) + '" y="58" width="' + bw.toFixed(1) + '" height="16" fill="' + (b + 1 === bin ? "#b45309" : "#e2e8f0") + '"/>' +
            '<text x="' + (bx + bw / 2 - 2).toFixed(1) + '" y="88" font-size="9" fill="' + (b + 1 === bin ? "#b45309" : "#94a3b8") + '">' + (b + 1) + '</text>';
        }
        s += '<line x1="40" y1="74" x2="340" y2="74" stroke="#cbd5e1"/>' +
          '<line x1="' + X(v.x).toFixed(1) + '" y1="48" x2="' + X(v.x).toFixed(1) + '" y2="100" stroke="#334155" stroke-width="2"/>' +
          '<text x="40" y="106" font-size="8" fill="#94a3b8">20</text>' +
          '<text x="330" y="106" font-size="8" fill="#94a3b8">100</text>' +
          '<text x="40" y="122" font-size="9" fill="#64748b">equal-width bins of 16k · bin ' + bin + ' = [' + (min + (bin - 1) * 16) + ',' + (min + bin * 16) + ')</text>';

        s += '<line x1="40" y1="152" x2="340" y2="152" stroke="#cbd5e1"/>' +
          '<text x="40" y="144" font-size="9" fill="#0f766e">min-max scale 0 … 1</text>' +
          '<line x1="' + Xn(mm).toFixed(1) + '" y1="140" x2="' + Xn(mm).toFixed(1) + '" y2="164" stroke="#0f766e" stroke-width="2"/>' +
          '<circle cx="' + Xn(mm).toFixed(1) + '" cy="152" r="4" fill="#0f766e"/>' +
          '<text x="36" y="176" font-size="8" fill="#94a3b8">0</text>' +
          '<text x="330" y="176" font-size="8" fill="#94a3b8">1</text>' +
          '<text x="' + (Xn(mm) - 10).toFixed(1) + '" y="176" font-size="9" fill="#0f766e">' + mm.toFixed(2) + '</text>';

        s += '<line x1="40" y1="208" x2="340" y2="208" stroke="#cbd5e1"/>' +
          '<text x="40" y="200" font-size="9" fill="#b45309">z-score (mean 60, sd 20)</text>' +
          '<line x1="' + Xz(0).toFixed(1) + '" y1="196" x2="' + Xz(0).toFixed(1) + '" y2="220" stroke="#cbd5e1" stroke-dasharray="3 3"/>' +
          '<circle cx="' + Xz(zz).toFixed(1) + '" cy="208" r="4" fill="#b45309"/>' +
          '<text x="188" y="232" font-size="8" fill="#94a3b8">0 = mean</text>' +
          '<text x="36" y="232" font-size="8" fill="#94a3b8">-3</text>' +
          '<text x="330" y="232" font-size="8" fill="#94a3b8">3</text>' +
          '</svg>';
        return s;
      },
      note: function(v){
        var mm = (v.x - 20) / 80, zz = (v.x - 60) / 20;
        var bin = Math.min(5, Math.floor(mm * 5) + 1);
        return "min-max = (" + v.x + "−20)/(100−20) = <b>" + mm.toFixed(3) + "</b> · z = (" + v.x + "−60)/20 = <b>" + zz.toFixed(2) + "</b> · bin <b>" + bin + "</b> of 5 = [" + (20 + (bin - 1) * 16) + "," + (20 + bin * 16) + ")";
      },
      q: "One penthouse sells for 1,000k; the other 299 flats are 20–100k. An ordinary 80k flat is scaled. What does each ruler give it?",
      options: [
        "min-max (80−20)/(1000−20) = 0.06 — squashed, because only the two extremes set the scale; z-score ≈ +0.3, because the mean and sd use all 300 rows",
        "both ≈ 0.75, since scaling always maps 80k to the same relative position whatever the outlier",
        "min-max 0.75 and z-score 3.0 — the outlier only inflates the z-score"
      ],
      answer: 0,
      why: "With max = 1,000 instead of 100, the denominator of min-max grows tenfold, so every normal flat collapses towards 0: (80−20)/980 = 0.06. z-score divides by the sd (≈58 with that outlier), leaving (80−63)/58 ≈ +0.29. Neither is safe — robust scaling (median/IQR) or clipping the top 1% is — but min-max is the one determined entirely by two rows."
    },
    {
      title: "Weka: what you click, what you read",
      body: "<p><b>Situation:</b> 300 flats in <code>flats.arff</code>; you need one number an examiner will accept.</p><p><b>1. Open.</b> Explorer → Open file → <code>flats.arff</code>. The header is <code>@relation flats</code>, then <code>@attribute income numeric</code> and <code>@attribute sold {yes,no}</code>; after <code>@data</code>, 300 comma-separated rows.</p><p><b>2. Preprocess.</b> Choose → <code>unsupervised.attribute.Normalize</code> → Apply. Unsupervised = reads values only. Supervised filters (<code>SMOTE</code>, <code>AddClassification</code>) also read the class column, so they can leak the answer.</p><p><b>3. Classify.</b> Choose → <code>trees.J48</code>. Test options: <em>Percentage split 66%</em> (198 train / 102 test) or <em>Cross-validation, 10 folds</em>. Start.</p><p><b>4. Read off.</b> “Correctly Classified Instances 71 (69.6%)” plus the confusion matrix (41/19 and 12/30). The 10-fold CV line then reads 68.4% — quote that one, because every row was tested exactly once.</p><p><em>Hook: filters clean the table, the classifier predicts, test options decide who is graded.</em></p>",
      sliders: [ {key:"split", label:"test set %", min:10, max:50, step:5, value:30} ],
      draw: function(v){
        var pct = v.split, te = Math.round(pct), tr = 100 - te;
        var p = 0.7, se = Math.sqrt(p * (1 - p) / te), hw = 1.96 * se;
        var bw = 300, cut = 40 + bw * tr / 100;
        var AX = function(a){ return 40 + (a - 40) / 60 * 300; };
        var lo = Math.max(0.4, p - hw), hi = Math.min(1, p + hw);
        var s = '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="40" y="30" font-size="10" fill="#334155">100 instances</text>' +
          '<rect x="40" y="40" width="' + (cut - 40).toFixed(1) + '" height="26" fill="#0f766e"/>' +
          '<rect x="' + cut.toFixed(1) + '" y="40" width="' + (340 - cut).toFixed(1) + '" height="26" fill="#b45309"/>' +
          '<text x="' + (40 + 6) + '" y="58" font-size="10" fill="#fff">train ' + tr + '</text>' +
          '<text x="' + (cut + 6).toFixed(1) + '" y="58" font-size="10" fill="#fff">test ' + te + '</text>' +
          '<text x="40" y="98" font-size="10" fill="#334155">estimate of accuracy from the test part:</text>' +
          '<line x1="40" y1="150" x2="340" y2="150" stroke="#cbd5e1"/>';
        var t, tl = [40, 60, 80, 100];
        for (t = 0; t < tl.length; t++)
          s += '<line x1="' + AX(tl[t]).toFixed(1) + '" y1="146" x2="' + AX(tl[t]).toFixed(1) + '" y2="154" stroke="#cbd5e1"/>' +
            '<text x="' + (AX(tl[t]) - 6).toFixed(1) + '" y="168" font-size="8" fill="#94a3b8">' + tl[t] + '</text>';
        s += '<line x1="' + AX(lo).toFixed(1) + '" y1="130" x2="' + AX(hi).toFixed(1) + '" y2="130" stroke="#b45309" stroke-width="2"/>' +
          '<line x1="' + AX(lo).toFixed(1) + '" y1="124" x2="' + AX(lo).toFixed(1) + '" y2="136" stroke="#b45309" stroke-width="2"/>' +
          '<line x1="' + AX(hi).toFixed(1) + '" y1="124" x2="' + AX(hi).toFixed(1) + '" y2="136" stroke="#b45309" stroke-width="2"/>' +
          '<circle cx="' + AX(p).toFixed(1) + '" cy="150" r="5" fill="#0f766e"/>' +
          '<text x="40" y="196" font-size="10" fill="#0f766e">p̂ = 70%  ±  ' + (hw * 100).toFixed(1) + '%  (95%)</text>' +
          '<text x="40" y="214" font-size="9" fill="#64748b">se = √(0.7×0.3/' + te + ') = ' + se.toFixed(3) + ', 1.96·se = ' + hw.toFixed(3) + '</text>' +
          '<text x="40" y="230" font-size="9" fill="#94a3b8">a small test part gives a wide, unreliable estimate → prefer 10-fold CV</text>' +
          '</svg>';
        return s;
      },
      note: function(v){
        var te = Math.round(v.split), se = Math.sqrt(0.7 * 0.3 / te), hw = 1.96 * se;
        return "test n = <b>" + te + "</b> · se = √(0.21/" + te + ") = " + se.toFixed(3) + " · 95% interval = 70% ± <b>" + (hw * 100).toFixed(1) + "%</b>" +
          (te < 20 ? " — a 102-row holdout would be needed to claim ±9%; this is too wide to trust." : ".");
      },
      q: "You run J48 on income (0–1,000,000) and age (18–90) after min-maxing both. The test accuracy changes from 69.6% to 69.6%. Why?",
      options: [
        "A split is one threshold on one attribute — income ≤ 543,210 becomes income ≤ 0.543 and the same 71/102 rows fall each way",
        "It overfits less now that both attributes share the range 0–1, so the equal score is a coincidence",
        "It should have needed fewer splits, since income's larger range no longer dominates the split choice"
      ],
      answer: 0,
      why: "J48 picks a threshold within a single attribute and never compares attribute magnitudes, and min-max is strictly increasing, so the ordering — and therefore every candidate split — is preserved. The tree is identical, hence the identical 69.6%. Scaling is for distance- or weight-based learners (kNN, SVM, neural nets, k-means); range never 'dominates' a split. This is the standard trap: marks are lost for claiming trees need normalisation."
    }
  ]
});
