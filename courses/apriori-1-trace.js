/* apriori-1-trace — association rules: support, the Apriori principle, the C_k/L_k trace */
window.COURSES = window.COURSES || [];

/* ---- toy market-basket database: 5 receipts ---- */
var AP_T = [
  ["bread", "milk", "diaper"],
  ["bread", "diaper", "beer"],
  ["milk", "diaper", "beer", "cola"],
  ["bread", "milk", "diaper", "beer"],
  ["bread", "milk", "diaper", "cola"]
];
var AP_ITEMS = ["bread", "milk", "diaper", "beer", "cola"];
var AP_N = AP_T.length;

function apCount(set) {
  var n = 0;
  for (var i = 0; i < AP_T.length; i++) {
    var ok = true;
    for (var j = 0; j < set.length; j++) {
      if (AP_T[i].indexOf(set[j]) < 0) { ok = false; break; }
    }
    if (ok) n++;
  }
  return n;
}

/* all k-subsets of the frequent (k-1)-sets, joined then deduped */
function apCandidates(freq, k) {
  var out = [], seen = {};
  for (var i = 0; i < freq.length; i++) {
    for (var j = i + 1; j < freq.length; j++) {
      var union = freq[i].concat(freq[j]);
      var uniq = [];
      for (var u = 0; u < union.length; u++) {
        if (uniq.indexOf(union[u]) < 0) uniq.push(union[u]);
      }
      if (uniq.length !== k) continue;
      var key = uniq.slice().sort().join("+");
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(uniq);
    }
  }
  return out;
}

/* run the algorithm up to maxLevel, return the level tables */
function apRun(minsup) {
  var levels = [], cur = AP_ITEMS.map(function (x) { return [x]; });
  for (var k = 1; k <= 3 && cur.length; k++) {
    var cand = cur.map(function (s) { return { set: s, cnt: apCount(s) }; });
    var freq = cand.filter(function (c) { return c.cnt >= minsup; }).map(function (c) { return c.set; });
    levels.push({ k: k, cand: cand, freq: freq });
    if (!freq.length) break;
    cur = apCandidates(freq, k + 1);
  }
  return levels;
}

function apLabel(s) { return "{" + s.join(", ") + "}"; }

window.COURSES.push({
  id: "apriori-trace",
  topic: "apriori",
  order: 1, prio: 10,
  title: "Apriori: frequent itemsets step by step",
  steps: [
    {
      title: "What Apriori is for",
      body: "<p><b>Market basket.</b> You have receipts. Which items get bought <i>together</i>? That drives shelf layout, bundles and recommendations.</p>"
        + "<p>Two numbers do everything:</p>"
        + "<ul style='margin:4px 0 0 16px;padding:0;font-size:11.5px;line-height:1.6'>"
        + "<li><b>Support of a set</b> = receipts containing it ÷ N. How common it is.</li>"
        + "<li><b>Confidence of X → Y</b> = support(X ∪ Y) ÷ support(X). How often Y follows X.</li></ul>"
        + "<p style='margin-top:6px'>Support is filtered first (<b>min_sup</b>). Only then are rules generated from the surviving sets, and kept if <b>confidence ≥ min_conf</b>.</p>"
        + "<p><em>Apriori is the search engine that finds those frequent sets without trying all 2^items combinations.</em></p>",
      q: "Receipts are 5 in total. {bread} appears in 4, {bread, milk} in 3. The confidence of bread → milk is:",
      options: ["3/4 = 0.75", "3/5 = 0.60", "4/5 = 0.80", "4/3 — not defined"],
      answer: 0,
      why: "Confidence divides by the support of the antecedent, not by N: support(bread∪milk)/support(bread) = (3/5)/(4/5) = 3/4. Option 2 is plain support of the pair; option 3 is support of the antecedent alone."
    },
    {
      title: "The Apriori principle: why pruning is legal",
      body: "<p><b>Support</b> of a set = (receipts containing <i>every</i> item in it) ÷ N. Sets with support ≥ min_sup are <b>frequent</b>.</p>"
        + "<p style='font-size:14px;margin:7px 0;background:#f0fdfa;border:1px solid #99e6d8;border-radius:8px;padding:8px 10px'>"
        + "<b>The Apriori principle:</b> if a set is frequent, every subset of it is frequent. Equivalently — and this is the useful half — "
        + "if a set is <b>infrequent</b>, every <b>superset</b> is infrequent.</p>"
        + "<p>That is the whole algorithm. Adding items can only remove receipts, so support can never rise. You therefore never generate a candidate whose subset already failed — which is what makes 2^items search unnecessary.</p>"
        + "<p><em>Check the direction: {beer, cola} has support 2/5 = 0.40. Then {beer, cola, eggs} can never exceed 0.40 — it can only be smaller.</em></p>",
      q: "Which follows from the Apriori principle?",
      options: [
        "If {A, B} is infrequent, then {A, B, C} is infrequent",
        "If {A, B} is infrequent, then {A, C} is infrequent",
        "If {A, B, C} is frequent, then {A} may be infrequent",
        "The support of a superset is always larger"
      ],
      answer: 0,
      why: "Pruning works downward: a failing set kills every superset, because a superset can only appear in fewer receipts. {A,C} shares no relationship with {A,B}'s support, and option 3 reverses the principle — a frequent set forces all its subsets to be frequent."
    },
    {
      title: "The trace: C1 → L1 → C2 → L2 → C3 → L3",
      body: "<p>Five receipts, and <b>min_sup</b> is the slider. At each level:</p>"
        + "<p><b>C<sub>k</sub></b> = the k-item candidates. Count each one. <b>L<sub>k</sub></b> = those with count ≥ min_sup. "
        + "Build C<sub>k+1</sub> only from L<sub>k</sub>, and stop when L<sub>k</sub> is empty.</p>"
        + "<p>Read the panel top to bottom: grey rows are the candidates that died — those are the ones Apriori saves you from expanding.</p>"
        + "<p><em>Exam tip: show every level as a table with counts and a struck-through column for the failures. That is where the marks are, not just the final answer.</em></p>",
      sliders: [{ key: "minsup", label: "min_sup (count)", min: 2, max: 4, step: 1, value: 3 }],
      draw: function (vals, st) {
        var ms = (vals && vals.minsup) || 3;
        var lv = apRun(ms);
        var h = "<div style='font-size:10.5px;line-height:1.5'>";
        h += "<div style='color:#64748b;margin-bottom:5px'>5 receipts · min_sup = <b>" + ms + "</b> counts ("
          + (ms / AP_N * 100).toFixed(0) + "%)</div>";
        lv.forEach(function (L) {
          h += "<div style='margin-bottom:6px'>";
          h += "<b style='color:#0f766e'>C" + L.k + "</b> → ";
          L.cand.forEach(function (c) {
            var dead = c.cnt < ms;
            h += "<span style='display:inline-block;margin:1px 3px;padding:1px 5px;border-radius:5px;"
              + (dead ? "color:#9aa5b1;text-decoration:line-through;background:#f1f5f9"
                      : "color:#0f5d57;background:#e6f7f2;font-weight:700") + "'>"
              + apLabel(c.set) + " " + c.cnt + "</span>";
          });
          h += "<br><b style='color:#b42318'>L" + L.k + "</b> = ";
          if (!L.freq.length) {
            h += "<span style='color:#b42318'>∅ — stop</span>";
          } else {
            h += L.freq.map(function (s) { return apLabel(s); }).join(", ");
          }
          h += "</div>";
        });
        var last = lv[lv.length - 1];
        if (last && last.freq.length) {
          h += "<div style='margin-top:4px;padding:5px 7px;background:#f0fdfa;border:1px solid #99e6d8;border-radius:6px'>"
            + "<b>Largest frequent sets:</b> " + last.freq.map(function (s) { return apLabel(s); }).join(", ")
            + " — no C" + (last.k + 1) + " survives, so the algorithm ends.</div>";
        }
        h += "</div>";
        return h;
      },
      note: function (vals) {
        var ms = (vals && vals.minsup) || 3;
        var lv = apRun(ms);
        var kept = 0, total = 0;
        lv.forEach(function (L) { total += L.cand.length; kept += L.freq.length; });
        return "<b>min_sup = " + ms + "</b> → " + kept + " of " + total
          + " candidates survived, across " + lv.length + " level(s). Raising min_sup kills more candidates earlier — that is the whole speed/quality trade-off.";
      },
      q: "With min_sup = 3 (of 5 receipts), how many 2-itemsets are frequent?",
      options: ["4", "6", "3", "5"],
      answer: 0,
      why: "L1 = {bread 4, milk 4, diaper 5, beer 3} — cola (2) dies. Of the six pairs, {bread,beer} and {milk,beer} have count 2 and fail, leaving {bread,milk} 3, {bread,diaper} 4, {milk,diaper} 4, {diaper,beer} 3. Option 2 counts all candidates, ignoring pruning."
    },
    {
      title: "From frequent sets to rules",
      body: "<p>Every frequent set generates rules. For {bread, milk, diaper} with support 3/5:</p>"
        + "<ul style='margin:4px 0 0 16px;padding:0;font-size:11.5px;line-height:1.65'>"
        + "<li>bread, milk → diaper: 3 ÷ support(bread, milk) 3 = <b>1.00</b></li>"
        + "<li>bread, diaper → milk: 3 ÷ 4 = <b>0.75</b></li>"
        + "<li>diaper → bread, milk: 3 ÷ 5 = <b>0.60</b></li></ul>"
        + "<p style='margin-top:5px'><b>Lift</b> = confidence ÷ support(Y) = support(X∪Y) ÷ (support(X)·support(Y)). "
        + "Lift 1 means independent; above 1 means the items genuinely attract each other.</p>"
        + "<p><em>Trap: confidence can be high for a useless rule when Y is simply common — support(Y) is in the denominator of lift for exactly that reason.</em></p>",
      q: "support(bread) = 0.8, support(beer) = 0.6, support(bread, beer) = 0.4. The lift of bread → beer is:",
      options: ["0.833 — below 1, so beer is slightly less likely given bread", "1.5 — a strong positive rule", "0.4 — just the joint support", "0.667 — the confidence"],
      answer: 0,
      why: "Lift = 0.4 / (0.8 × 0.6) = 0.4/0.48 = 0.833. Below 1 means the pair co-occurs less than independence predicts, so the rule is misleading despite confidence 0.4/0.8 = 0.5. Option 4 is the confidence, which is a different question."
    }
  ]
});
