/* Course: real-world cases — Deloitte credit scoring, Expedia CLV, loan assessment. */
window.COURSES = window.COURSES || [];

/* ---------- shared numeric helpers (unique names: all course files share the page) ---------- */
var _cfCreditPf = function (x) { return 0.22 / (1 + Math.exp((x - 58) / 7)); };
var _cfCreditWf = function (x) { return 0.30 + Math.sin(Math.PI * x / 100); };

/* approval cut T on a 0..100 score; returns approval rate and default rate of the approved pool */
var _cfCredit = function (T) {
  var i, x, w, tw = 0, aw = 0, dw = 0;
  for (i = 0; i < 200; i++) {
    x = (i + 0.5) * 0.5;
    w = _cfCreditWf(x);
    tw += w;
    if (x >= T) { aw += w; dw += w * _cfCreditPf(x); }
  }
  return { appr: tw > 0 ? aw / tw : 0, defs: aw > 0 ? dw / aw : 0 };
};

var _cfMoney = function (x) {
  if (x >= 1000000) { var m = x / 1000000; return "$" + (m >= 10 ? m.toFixed(0) : String(Math.round(m * 10) / 10)) + "M"; }
  if (x >= 1000) { return "$" + (x / 1000).toFixed(0) + "k"; }
  return "$" + x.toFixed(0);
};

/* fixed $20,000 retention budget, spend m per contacted customer, 10 deciles of 2,000 customers */
var _cfClv = function (m) {
  var budget = 20000;
  var dec = [900, 720, 580, 470, 380, 305, 245, 195, 155, 120];
  var size = 2000, total = 20000;
  var n = Math.min(total, Math.round(budget / m));
  var save = Math.round((0.15 + 0.30 * (1 - Math.exp(-m / 10))) * 100) / 100;  /* clean 2 dp so the shown arithmetic works out */
  var left = n, val = 0, k, take;
  for (k = 0; k < dec.length; k++) {
    take = Math.min(size, left);
    val += take * dec[k];
    left -= take;
    if (left <= 0) { break; }
  }
  var avgT = n > 0 ? val / n : 0;   /* mean CLV actually reached by ranking */
  var avgB = 407;                   /* mean CLV of a random block of customers */
  var vT = n * save * avgT, vB = n * save * avgB;
  return { n: n, save: save, vT: vT, vB: vB, ratio: vB > 0 ? vT / vB : 0 };
};

var _cfP = function (x) { return x >= 0.1 ? x.toFixed(2) : x.toFixed(3); };

/* 1,000 applications in 13 risk bands: [applicants, defaulters] — p = d/n is the model's calibrated score */
var _cfBands = [
  [12, 6], [16, 5], [25, 6], [35, 6], [45, 5], [60, 5], [70, 4],
  [85, 3], [100, 3], [120, 2], [140, 2], [145, 1], [147, 1]
];

/* refuse the k riskiest bands; false positive = lost interest, false negative = lost principal */
var _cfLoan = function (cfn) {
  var cfp = 1000, B = _cfBands.length, i, n, d, k, fn, fp, c;
  var P = [];
  for (i = 0; i < B; i++) { P.push(_cfBands[i][1] / _cfBands[i][0]); }
  var rows = [], best = null, bi = 0;
  for (k = 0; k <= B; k++) {
    fn = 0; fp = 0;
    for (i = 0; i < B; i++) {
      n = _cfBands[i][0]; d = _cfBands[i][1];
      if (i < k) { fp += n - d; } else { fn += d; }
    }
    c = fn * cfn + fp * cfp;
    rows.push({ fn: fn, fp: fp, c: c, cut: k === 0 ? 1 : P[k - 1] });
    if (best === null || c < best.c) { best = rows[k]; bi = k; }
  }
  var minC = rows[0].c, maxC = rows[0].c;
  for (k = 0; k < rows.length; k++) {
    if (rows[k].c < minC) { minC = rows[k].c; }
    if (rows[k].c > maxC) { maxC = rows[k].c; }
  }
  return { rows: rows, best: best, bi: bi, minC: minC, maxC: maxC, span: (maxC - minC) || 1, nbands: B, breakEven: cfp / (cfn + cfp) };
};

window.COURSES.push({
  id: "cases-finance",
  topic: "cases",
  order: 3, prio: 5,
  title: "Deloitte, Expedia and loan assessment",
  steps: [
    {
      title: "Credit scoring: inclusion vs risk",
      body: "<p><b>Situation.</b> A 23-year-old with no credit file asks for $5,000. Refuse her and you exclude someone who would have repaid; approve her and you may lose the principal. That is the problem: <b>inclusion vs credit risk</b>.</p><p><b>What it does.</b> Score her from traditional data (repayment history, income, existing debt) plus alternative data (utility bills, phone top-ups) so a thin file can be scored → <b>P(default)</b> → approve if the score clears a cut.</p><ul><li>Cut 40 → <b>~640</b> of 1,000 approved, <b>~54</b> defaults expected.</li><li>Cut 60 → <b>~360</b> approved, <b>~10</b> defaults, but <b>~280</b> more people refused.</li></ul><p>The cut is not in the data: <b>explainability</b> (a refused applicant is legally owed the reasons), <b>fairness</b> (no group excluded by a proxy) and <b>governance</b> (audit the cut, log the codes) cap how low it may go — so a slightly weaker interpretable model can win.</p><p><b>Exam answer:</b> “The model gives P(default); the cost of a bad loan fixes the cut; explainability, fairness and governance cap how low it may go.”</p>",
      sliders: [ { key: "thr", label: "approval cut (score)", min: 0, max: 92, step: 2, value: 40 } ],
      draw: function (v) {
        var T = v.thr, r = _cfCredit(T);
        var X = function (s) { return 40 + s * 3.3; };
        var bars = "", i, xc, h, col;
        for (i = 0; i < 20; i++) {
          xc = i * 5 + 2.5;
          h = _cfCreditWf(xc) / 1.3 * 100;
          col = xc >= T ? "#0f766e" : "#cbd5e1";
          bars += '<rect x="' + (40 + i * 16.5 + 1).toFixed(1) + '" y="' + (150 - h).toFixed(1) + '" width="14.5" height="' + h.toFixed(1) + '" fill="' + col + '"/>';
        }
        var cx = X(T);
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="40" y="24" font-size="11" fill="#334155">1,000 applicants by score (teal = approved)</text>' +
          bars +
          '<line x1="40" y1="150" x2="372" y2="150" stroke="#94a3b8"/>' +
          '<line x1="40" y1="150" x2="40" y2="42" stroke="#94a3b8"/>' +
          '<line x1="' + cx.toFixed(1) + '" y1="42" x2="' + cx.toFixed(1) + '" y2="150" stroke="#b45309" stroke-width="2" stroke-dasharray="5 3"/>' +
          '<text x="' + Math.min(312, cx + 4).toFixed(1) + '" y="38" font-size="10" fill="#b45309">cut = ' + T.toFixed(0) + '</text>' +
          '<text x="40" y="164" font-size="9" fill="#94a3b8">low score</text>' +
          '<text x="330" y="164" font-size="9" fill="#94a3b8">high score</text>' +
          '<text x="40" y="190" font-size="10" fill="#334155">approval rate</text>' +
          '<text x="130" y="176" font-size="10" fill="#0f766e">' + (r.appr * 100).toFixed(0) + '%</text>' +
          '<rect x="130" y="180" width="240" height="13" rx="6" fill="#e2e8f0"/>' +
          '<rect x="130" y="180" width="' + (r.appr * 240).toFixed(1) + '" height="13" rx="6" fill="#0f766e"/>' +
          '<text x="40" y="218" font-size="10" fill="#334155">default rate</text>' +
          '<text x="130" y="204" font-size="10" fill="#b45309">' + (r.defs * 100).toFixed(1) + '% of the approved pool</text>' +
          '<rect x="130" y="208" width="240" height="13" rx="6" fill="#e2e8f0"/>' +
          '<rect x="130" y="208" width="' + (r.defs * 240).toFixed(1) + '" height="13" rx="6" fill="#b45309"/>' +
          '<text x="40" y="234" font-size="9" fill="#94a3b8">same applicants — only the cut moves</text>' +
          '</svg>';
      },
      note: function (v) {
        var r = _cfCredit(v.thr);
        var hi = Math.min(95, v.thr + 20), r2 = _cfCredit(hi);
        var ap = Math.round(r.appr * 1000), ap2 = Math.round(r2.appr * 1000);
        return "Cut <b>" + v.thr.toFixed(0) + "</b>: " + ap + " of 1,000 approved, ~<b>" + Math.round(ap * r.defs) +
          "</b> expected defaults. Raise the cut to " + hi.toFixed(0) + ": " + ap2 + " approved, ~" + Math.round(ap2 * r2.defs) +
          " defaults — you buy safety with <b>" + (ap - ap2) + "</b> loans refused. Hook: <em>the model ranks, the cut decides, the regulator signs off.</em>";
      },
      q: "The cut moves from 60 (36% approved, 2.8% default) to 40 (64% approved, 8.5% default). What happens per 1,000 applications?",
      options: [
        "Approvals rise from ~360 to ~640 and expected defaults from ~10 to ~54",
        "Approvals rise from ~360 to ~640 but expected defaults fall, since more good files get in",
        "Approvals fall from ~640 to ~360 while expected defaults rise",
        "Approvals and total defaults both stay put — only the mix inside the pool changes"
      ],
      answer: 0,
      why: "360 × 2.8% ≈ 10 defaults; 640 × 8.5% ≈ 54. Volume nearly doubles and the loss nearly quintuples, so the cut is a capital decision, not a modelling one — and each of the ~280 extra refusals needs a written reason."
    },
    {
      title: "Expedia: CLV is regression",
      body: "<p><b>Situation.</b> Expedia holds <b>$20,000</b> for retention offers across <b>20,000</b> customers. Give everyone $1 and the offer is meaningless; give each contact $50 and only <b>400</b> people are reached. Someone has to decide <em>who</em> gets the money.</p><p><b>What the model does.</b> Regress <b>future spend in dollars</b> — customer lifetime value — on booking and behavioural data (days since last trip, trips per year, average order value, app sessions), then sort customers by predicted CLV and spend from the top down.</p><p>The ordering is the product. A churn classifier labels a <b>$40</b> customer and a <b>$900</b> customer identically (“P(churn) = 0.30”), so both get the same $20 offer; regression separates them.</p><ul><li>Top decile CLV <b>$900</b>, bottom decile <b>$120</b>, typical customer <b>$407</b>.</li><li>Same $20,000, ranking keeps <b>1.5–2.2×</b> the value of blanket spending.</li></ul><p><b>Exam answer:</b> “CLV is a regression — the target is dollars, so the output is an ordering; a 0/1 label cannot be ranked or multiplied by margin.”</p>",
      sliders: [ { key: "spend", label: "retention spend per customer ($)", min: 2, max: 50, step: 1, value: 10 } ],
      draw: function (v) {
        var r = _cfClv(v.spend);
        var maxV = Math.max(r.vT, r.vB, 1);
        var b1 = (r.vT / maxV) * 235, b2 = (r.vB / maxV) * 235;
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<text x="20" y="22" font-size="11" fill="#334155">lifetime value kept from the same $20k budget</text>' +
          '<text x="20" y="76" font-size="11" fill="#0f766e">CLV-ranked</text>' +
          '<rect x="125" y="60" width="235" height="20" rx="10" fill="#e2e8f0"/>' +
          '<rect x="125" y="60" width="' + b1.toFixed(1) + '" height="20" rx="10" fill="#0f766e"/>' +
          '<text x="125" y="54" font-size="10" fill="#0f766e">' + _cfMoney(r.vT) + '</text>' +
          '<text x="20" y="146" font-size="11" fill="#b45309">everyone equally</text>' +
          '<rect x="125" y="130" width="235" height="20" rx="10" fill="#e2e8f0"/>' +
          '<rect x="125" y="130" width="' + b2.toFixed(1) + '" height="20" rx="10" fill="#b45309"/>' +
          '<text x="125" y="124" font-size="10" fill="#b45309">' + _cfMoney(r.vB) + '</text>' +
          '<text x="20" y="180" font-size="10" fill="#64748b">' + r.n + ' customers reached · save rate ' + (r.save * 100).toFixed(0) + '% · $' + v.spend.toFixed(0) + ' each</text>' +
          '<text x="20" y="200" font-size="10" fill="#0f766e">CLV ranking keeps ' + r.ratio.toFixed(2) + '× the value of blanket targeting</text>' +
          '<text x="20" y="220" font-size="9" fill="#94a3b8">regression target: predicted CLV — not churn yes/no</text>' +
          '</svg>';
      },
      note: function (v) {
        var r = _cfClv(v.spend);
        var avgT = r.n > 0 ? r.vT / (r.n * r.save) : 0;
        var pc = (r.save * 100).toFixed(0);
        return "$" + v.spend.toFixed(0) + " per contact buys 20,000 ÷ " + v.spend.toFixed(0) + " = <b>" + r.n +
          "</b> contacts; save rate <b>" + pc + "%</b>. Ranked: " + r.n + " × " + pc + "% × $" + avgT.toFixed(0) +
          " = <b>" + _cfMoney(r.vT) + "</b>. Blanket: " + r.n + " × " + pc + "% × $407 = <b>" + _cfMoney(r.vB) +
          "</b>. Ratio <b>" + r.ratio.toFixed(2) + "×</b> — the $120 customers simply never see an offer.";
      },
      q: "Two customers both score P(churn) = 0.30, but one is worth $40 and the other $900. Why does CLV change the decision?",
      options: [
        "It splits them: predicted future spend ranks the $900 customer first, so the same $20,000 keeps more value",
        "It does not — both still deserve the same retention offer, so the ranking is cosmetic",
        "Because regression is always more accurate than classification on the same features",
        "Because CLV is unsupervised, so it needs no churn labels to rank customers"
      ],
      answer: 0,
      why: "A label cannot be ranked or multiplied by margin: identical P(churn) means an identical $20 offer for a $40 and a $900 customer. CLV regresses dollars, so sorting by it puts the $900 customer first — 900/407 ≈ 2.2× the value per contact at the deep end of the budget."
    },
    {
      title: "Loan assessment: cost-sensitive",
      body: "<p><b>Situation.</b> 1,000 applications, <b>50</b> will default (<b>5%</b>). “Approve everyone” is <b>95% accurate</b> and still loses <b>50 principals</b>. A future defaulter costs the principal (<b>$20,000</b>); a refused good payer costs only the interest (<b>$1,000</b>).</p><p><b>What you do.</b> Predict P(default) per risk band, then refuse a band when p ≥ cut. The cut comes from the cost matrix, never from 0.5: refuse when p·20,000 &gt; (1−p)·1,000, i.e. <b>p &gt; 1,000/21,000 = 4.8%</b>.</p><ul><li>At the $20,000 setting: refuse bands with p ≥ <b>5.7%</b> → recall <b>76%</b>, <b>12</b> defaults missed, <b>226</b> good applicants refused, cost <b>$466k</b>.</li><li>Approve everyone → 50 × $20,000 = <b>$1M</b>; the refusals pay for themselves twice over.</li></ul><p>Report <b>recall on defaulters</b>, the cost, and the reason code behind each refusal.</p><p><b>Exam answer:</b> “Default data is imbalanced: quote recall and expected cost, not accuracy; the cut is C<sub>FP</sub>/(C<sub>FN</sub>+C<sub>FP</sub>), and interpretability supplies the adverse-action reason.”</p>",
      sliders: [ { key: "cost", label: "cost of one missed default ($)", min: 5000, max: 60000, step: 2500, value: 20000 } ],
      draw: function (v) {
        var r = _cfLoan(v.cost), B = r.nbands, k;
        var LX = function (kk) { return 45 + kk / B * 320; };
        var CY = function (c) { return 165 - (c - r.minC) / r.span * 112; };
        var d = "";
        for (k = 0; k < r.rows.length; k++) {
          d += (k ? "L" : "M") + LX(k).toFixed(1) + " " + CY(r.rows[k].c).toFixed(1) + " ";
        }
        var bx = LX(r.bi), by = CY(r.best.c);
        var recall = (50 - r.best.fn) / 50;
        return '<svg viewBox="0 0 400 240">' +
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>' +
          '<line x1="45" y1="165" x2="372" y2="165" stroke="#94a3b8"/>' +
          '<line x1="45" y1="165" x2="45" y2="38" stroke="#94a3b8"/>' +
          '<text x="8" y="42" font-size="9" fill="#64748b">cost</text>' +
          '<path d="' + d + '" fill="none" stroke="#0f766e" stroke-width="2.5"/>' +
          '<line x1="' + bx.toFixed(1) + '" y1="' + by.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="165" stroke="#b45309" stroke-dasharray="4 3"/>' +
          '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="4" fill="#b45309"/>' +
          '<text x="' + Math.min(228, bx + 7).toFixed(1) + '" y="' + Math.max(34, by - 8).toFixed(1) + '" font-size="10" fill="#b45309">cheapest: refuse p ≥ ' + _cfP(r.best.cut) + '</text>' +
          '<text x="42" y="180" font-size="9" fill="#64748b">0</text>' +
          '<text x="140" y="180" font-size="9" fill="#64748b">4</text>' +
          '<text x="235" y="180" font-size="9" fill="#64748b">8</text>' +
          '<text x="345" y="180" font-size="9" fill="#64748b">13</text>' +
          '<text x="250" y="194" font-size="9" fill="#64748b">riskiest bands refused →</text>' +
          '<text x="20" y="212" font-size="10" fill="#0f766e">defaulter recall ' + (recall * 100).toFixed(0) + '% · ' + r.best.fn + ' defaults missed</text>' +
          '<text x="20" y="229" font-size="10" fill="#b45309">' + r.best.fp + ' good applicants refused · total cost ' + _cfMoney(r.best.c) + '</text>' +
          '</svg>';
      },
      note: function (v) {
        var r = _cfLoan(v.cost);
        var recall = (50 - r.best.fn) / 50;
        var strict = r.bi === 0;
        return "Break-even: refuse when p·" + _cfMoney(v.cost) + " &gt; (1−p)·$1,000 → p &gt; 1000/" + (v.cost + 1000) +
          " = <b>" + (r.breakEven * 100).toFixed(1) + "%</b>. Cheapest row: " +
          (strict ? "refuse nobody at all" : "refuse every band with p ≥ <b>" + _cfP(r.best.cut) + "</b>") +
          " → recall <b>" + (recall * 100).toFixed(0) + "%</b> (" + r.best.fn + " defaults missed), " + r.best.fp +
          " good applications refused, cost <b>" + _cfMoney(r.best.c) + "</b> — against " + _cfMoney(50 * v.cost) +
          " for approving everyone. Hook: <em>a missed defaulter costs the principal, a refused payer costs the interest.</em>";
      },
      q: "cost<sub>FN</sub> = $30,000 and cost<sub>FP</sub> = $1,000. Refusing a band at p ≥ 0.10 saves money only if…",
      options: [
        "the false negative is at least 9× the false positive — here 30×, so the cut belongs near 3.2%",
        "the false negative is under 9× the false positive, so 0.10 is already too low",
        "the two costs are roughly equal, in which case 0.10 is the break-even",
        "accuracy is above 95%, since only then can a 0.10 cut be justified"
      ],
      answer: 0,
      why: "Cost of refusing a band = (1−p)·cost<sub>FP</sub> = 0.90 × 1,000 = $900. Cost of approving it = p·cost<sub>FN</sub> = 0.10 × 30,000 = $3,000. Refusing is right here, and the break-even is p = 1,000/31,000 ≈ 3.2%; the general rule is refuse when p ≥ C<sub>FP</sub>/(C<sub>FN</sub>+C<sub>FP</sub>)."
    }
  ]
});
