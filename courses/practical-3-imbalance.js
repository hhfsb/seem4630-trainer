/* SEEM4630 · practical 3 — imbalanced classes and the cost of mistakes. */
window.COURSES = window.COURSES || [];

/* ---- shared little model: 10,000 applications, 110 real defaulters ----
   Score X ~ Logistic(0,1); the model's probability is calibrated:
   P(default | X) = sig(-14 + 3X), so the printed probability IS the
   true posterior and a cut-off on it means what it says.            */
function imSig(z){ return 1/(1+Math.exp(-z)); }
function imLogit(p){ return Math.log(p/(1-p)); }
function imPdf(x){ var s=imSig(x); return s*(1-s); }
function imInt(f, a, b, n){
  var h=(b-a)/n, s=0, i, w;
  for(i=0;i<=n;i++){ w=(i===0||i===n)?1:(i%2?4:2); s += w*f(a+i*h); }
  return s*h/3;
}
var IM_A=-14, IM_B=3, IM_NPOS=110, IM_NNEG=9890, IM_PREV=110/10000;
function imNum(n){
  var s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function imTail(pos, t){
  var f = pos
    ? function(x){ return imPdf(x)*imSig(IM_A+IM_B*x); }
    : function(x){ return imPdf(x)*imSig(-IM_A-IM_B*x); };
  return imInt(f, t, t+70, 600) / (pos ? IM_PREV : (1-IM_PREV));
}
function imAt(p0){
  var p = Math.min(0.999, Math.max(0.002, p0));
  var t = (imLogit(p)-IM_A)/IM_B;
  var tp = IM_NPOS*imTail(1,t);
  var fp = IM_NNEG*imTail(0,t);
  var fn = IM_NPOS-tp;
  var prec = (tp+fp)>0 ? tp/(tp+fp) : 0;
  var rec  = tp/IM_NPOS;
  var f1   = (prec+rec)>0 ? 2*prec*rec/(prec+rec) : 0;
  return {tp:tp, fp:fp, fn:fn, prec:prec, rec:rec, f1:f1};
}

window.COURSES.push({
  id: "practical-imbalance",
  topic: "practical",
  order: 3, prio: 6,
  title: "Imbalanced classes and the cost of mistakes",
  steps: [

    /* ---------------- 1. the accuracy paradox ---------------- */
    {
      title: "99% accurate, catches nobody",
      body: "<p><b>Situation.</b> You are the credit analyst. 10,000 applications, 110 of them (1.1%) will default. A vendor offers a model whose entire rule is: <em>approve everybody</em>.</p><p><b>Score it.</b> It is right 9,890 times and wrong 110 times, so accuracy = 9,890/10,000 = <b>98.9%</b>. The confusion matrix is TP 0, FP 0, FN 110, TN 9,890 — it never flags anyone. Recall = 0/(0+110) = <b>0%</b>, and precision is 0/0, undefined, because no alarm was ever raised.</p><p><b>Name it.</b> That is the <b>accuracy paradox</b>: accuracy is dominated by whichever class is common, so a model can look excellent while being blind to the class it exists to catch. Drag the default rate — accuracy only cracks once defaults stop being rare.</p><p><i>Hook: a smoke alarm that never rings is “right” on every quiet night.</i></p>",
      sliders: [ {key:"prev", label:"default rate (%)", min:0.3, max:20, step:0.1, value:1.1} ],
      draw: function(v){
        var prev = v.prev/100;
        var fn = Math.round(prev*10000), tn = 10000-fn;
        var acc = tn/10000;
        var cellTxt = function(x, y, t, col){
          return '<text x="'+x+'" y="'+y+'" font-size="10" fill="'+col+'" text-anchor="middle">'+t+'</text>';
        };
        var metric = function(y, label, frac, col, val){
          var w = Math.max(1.5, Math.min(1,frac)*170);
          return '<text x="216" y="'+y+'" font-size="10" fill="#334155">'+label+'</text>'+
            '<text x="386" y="'+y+'" font-size="10" fill="'+col+'" text-anchor="end">'+val+'</text>'+
            '<rect x="216" y="'+(y+5)+'" width="170" height="13" rx="3" fill="#eef2f7"/>'+
            '<rect x="216" y="'+(y+5)+'" width="'+w.toFixed(1)+'" height="13" rx="3" fill="'+col+'"/>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="16" y="18" font-size="11" fill="#475569">the model says “approve” to all 10,000</text>'+
          '<text x="93" y="38" font-size="9" fill="#64748b" text-anchor="middle">flag</text>'+
          '<text x="167" y="38" font-size="9" fill="#64748b" text-anchor="middle">approve</text>'+
          '<text x="52" y="64" font-size="9" fill="#64748b" text-anchor="end">defaults</text>'+
          '<text x="52" y="98" font-size="9" fill="#64748b" text-anchor="end">payers</text>'+
          '<rect x="56" y="44" width="74" height="34" fill="#0f766e" opacity="0.16"/>'+
          '<rect x="130" y="44" width="74" height="34" fill="#b91c1c" opacity="0.16"/>'+
          '<rect x="56" y="78" width="74" height="34" fill="#b45309" opacity="0.16"/>'+
          '<rect x="130" y="78" width="74" height="34" fill="#0f766e" opacity="0.16"/>'+
          cellTxt(93, 64, "TP 0", "#0f766e")+
          cellTxt(167, 64, "FN "+imNum(fn), "#b91c1c")+
          cellTxt(93, 98, "FP 0", "#b45309")+
          cellTxt(167, 98, "TN "+imNum(tn), "#0f766e")+
          metric(52, "accuracy", acc, "#0f766e", (acc*100).toFixed(1)+"%")+
          metric(98, "recall", 0, "#b91c1c", "0.0%")+
          '<line x1="16" y1="136" x2="384" y2="136" stroke="#e2e8f0"/>'+
          '<text x="16" y="156" font-size="11" fill="#334155">accuracy = ('+imNum(tn)+' + 0) / 10,000 = '+(acc*100).toFixed(1)+'%</text>'+
          '<text x="16" y="174" font-size="11" fill="#334155">recall = 0 / (0 + '+imNum(fn)+') = 0%   ← the number that matters</text>'+
          '<text x="16" y="198" font-size="11" fill="#b45309">'+(acc*100).toFixed(1)+'% right, and all '+imNum(fn)+' defaulters still get the money.</text>'+
          '<text x="16" y="218" font-size="10" fill="#64748b">A smoke alarm that never rings is “right” every quiet night.</text>'+
          '<text x="16" y="234" font-size="10" fill="#64748b">Drag the rate up: accuracy only cracks once defaults stop being rare.</text>'+
          '</svg>';
      },
      note: function(v){
        var fn = Math.round(v.prev/100*10000), tn = 10000-fn;
        return "<b>TP 0 · FP 0 · FN " + imNum(fn) + " · TN " + imNum(tn) + "</b> · accuracy " + (tn/100).toFixed(1) + "% · recall 0% · precision undefined (0/0).";
      },
      q: "Same bank: 10,000 applications, 1% defaults, the model answers “approve” to everyone. TN, FN and recall are…",
      options: [
        "TN 9,900 · FN 100 · recall 0%",
        "TN 9,900 · FN 100 · recall 99%",
        "TN 10,000 · FN 0 · recall 100%",
        "TN 0 · FN 100 · recall 0%"
      ],
      answer: 0,
      why: "Nothing is ever flagged, so TP = FP = 0 and every real default lands in FN (100 of them); the other 9,900 are TN. Recall = TP/(TP+FN) = 0/100 = 0% while accuracy = 9,900/10,000 = 99%. The majority class did all the work."
    },

    /* ---------------- 2. precision vs recall ---------------- */
    {
      title: "One dial, two curves",
      body: "<p><b>Situation.</b> 10,000 applications are scored 0–1 and 110 of them really default. Collections wants a yes/no list today, so you pick one number — the <b>cut-off c</b> — and flag everyone scored c or above.</p><p><b>What you do.</b> Set c, then recount four cells: TP defaulters flagged, FP payers rejected, FN defaulters approved. At c = 0.50 that is 78 / 15 / 32; at c = 0.10 it is 102 / 90 / 8.</p><p><b>The trap.</b> You cannot raise both. Going 0.50 → 0.10 catches 24 more defaulters but rejects 75 more good customers: precision 84% → 53% while recall 71% → 93%. Lowering c always buys recall with false alarms.</p><p><i>Hook: precision = of my alarms, how many were real; recall = of the real fires, how many I rang for.</i></p>",
      sliders: [ {key:"p0", label:"cut-off on the predicted probability", min:0.01, max:0.99, step:0.01, value:0.5} ],
      draw: function(v){
        var m = imAt(v.p0), m0 = imAt(0.5);
        var tp = Math.round(m.tp), fp = Math.round(m.fp), fn = Math.round(m.fn);
        var bar = function(y, frac, col, txt){
          var w = Math.max(1.5, Math.min(1,frac)*150);
          return '<rect x="86" y="'+y+'" width="150" height="16" rx="4" fill="#eef2f7"/>'+
            '<rect x="86" y="'+y+'" width="'+w.toFixed(1)+'" height="16" rx="4" fill="'+col+'"/>'+
            '<text x="244" y="'+(y+12)+'" font-size="10" fill="#334155">'+txt+'</text>';
        };
        var mbar = function(y, frac, txt, ghost){
          var w = Math.max(1.5, Math.min(1,frac)*150);
          var gx = (86 + Math.min(1,ghost)*150).toFixed(1);
          return '<rect x="86" y="'+y+'" width="150" height="16" rx="4" fill="#eef2f7"/>'+
            '<rect x="86" y="'+y+'" width="'+w.toFixed(1)+'" height="16" rx="4" fill="#4338ca"/>'+
            '<line x1="'+gx+'" y1="'+(y-2)+'" x2="'+gx+'" y2="'+(y+18)+'" stroke="#94a3b8" stroke-dasharray="3 2"/>'+
            '<text x="244" y="'+(y+12)+'" font-size="10" fill="#334155">'+txt+'</text>';
        };
        var lab = function(y, t){
          return '<text x="80" y="'+(y+12)+'" font-size="10" fill="#334155" text-anchor="end">'+t+'</text>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="16" y="16" font-size="11" fill="#475569">flag if predicted risk ≥ '+v.p0.toFixed(2)+'</text>'+
          lab(26,"TP")+bar(26, tp/240, "#0f766e", "caught: "+tp+" defaulters")+
          lab(48,"FP")+bar(48, fp/240, "#b45309", "rejected: "+fp+" good")+
          lab(70,"FN")+bar(70, fn/240, "#b91c1c", "missed: "+fn+" defaulters")+
          '<line x1="16" y1="96" x2="384" y2="96" stroke="#e2e8f0"/>'+
          lab(104,"precision")+mbar(104, m.prec, (m.prec*100).toFixed(0)+"%  TP/(TP+FP)", m0.prec)+
          lab(126,"recall")+mbar(126, m.rec, (m.rec*100).toFixed(0)+"%  TP/(TP+FN)", m0.rec)+
          lab(148,"F1")+mbar(148, m.f1, (m.f1*100).toFixed(0)+"%", m0.f1)+
          '<line x1="16" y1="176" x2="384" y2="176" stroke="#e2e8f0"/>'+
          '<text x="16" y="196" font-size="11" fill="#334155">flagged '+Math.round(m.tp+m.fp)+' of 10,000 · '+tp+' of '+IM_NPOS+' defaulters caught</text>'+
          '<text x="16" y="214" font-size="10" fill="#64748b">Dashed tick = where the bar sat at 0.50: precision 84%, recall 71%.</text>'+
          '<text x="16" y="230" font-size="10" fill="#64748b">F1 = 2·P·R/(P+R) is the one-number compromise between them.</text>'+
          '</svg>';
      },
      note: function(v){
        var m = imAt(v.p0), m0 = imAt(0.5);
        var dP = (m.prec-m0.prec)*100, dR = (m.rec-m0.rec)*100;
        return "<b>P " + (m.prec*100).toFixed(0) + "% (" + (dP>=0?"+":"") + dP.toFixed(0) + " pts) · R " + (m.rec*100).toFixed(0) + "% (" + (dR>=0?"+":"") + dR.toFixed(0) + " pts) · F1 " + (m.f1*100).toFixed(0) + "%</b> versus 0.50 · TP " + Math.round(m.tp) + ", FP " + Math.round(m.fp) + ", FN " + Math.round(m.fn) + ".";
      },
      q: "You drop the cut-off to 0.10 and get TP ≈ 102, FP ≈ 90 (110 real defaulters). Precision is…",
      options: [
        "≈53% — TP/(TP+FP) = 102/192",
        "≈93% — TP/(TP+FN) = 102/110",
        "≈47% — FP/(TP+FP) = 90/192",
        "≈1% — roughly the default rate"
      ],
      answer: 0,
      why: "Precision asks “of the alarms I raised, how many were real?” = 102/192 ≈ 0.53. 102/110 is the recall — the classic swap. 90/192 is the false-alarm share, and it is exactly 1 − precision."
    },

    /* ---------------- 3. cost-sensitive thinking ---------------- */
    {
      title: "The threshold is a price",
      body: "<p><b>Situation.</b> Two errors, two prices. Reject a good customer: you lose the interest, <b>1 unit</b>. Approve a defaulter: you lose the principal, <b>10 units</b>. So “flag when p ≥ 0.5” cannot be right — 0.5 is only optimal when both mistakes cost the same.</p><p><b>The rule.</b> Flagging wrongly costs (1−p)·c<sub>FP</sub>, approving wrongly costs p·c<sub>FN</sub>. Flag when p·c<sub>FN</sub> &gt; (1−p)·c<sub>FP</sub>, i.e. <b>p &gt; c<sub>FP</sub>/(c<sub>FP</sub>+c<sub>FN</sub>)</b>.</p><p><b>One ratio, spelled out.</b> With C = 10: 10p &gt; 1−p → 11p &gt; 1 → p &gt; <b>0.091</b>. Recount the 10,000-book there: TP 103, FP 96, FN 7 → 10×7 + 96 = <b>166 units</b>. At 0.5 it was 10×32 + 15 = <b>335 units</b>.</p><p><b>Failure mode.</b> Ignore the asymmetry and you over-pay by 169 units — half the bill — with the same model, the same scores and no new data. Slide C to 1 and the best cut-off returns to 0.5.</p>",
      sliders: [ {key:"C", label:"cost of a missed defaulter ÷ cost of a false alarm", min:1, max:50, step:1, value:10} ],
      draw: function(v){
        var C = v.C;
        var L0 = imLogit(0.01), L1 = imLogit(0.99);
        var X = function(p){ return 44 + (imLogit(p)-L0)/(L1-L0)*312; };
        var pts = [], i, p, m, c, maxc = 0, bi = 0;
        for(i=0;i<=64;i++){
          p = imSig(L0 + (L1-L0)*i/64);
          m = imAt(p);
          c = C*m.fn + m.fp;
          pts.push({p:p, c:c});
          if(c>maxc) maxc = c;
          if(c<=pts[bi].c) bi = i;
        }
        var Y = function(c){ return 200 - c/maxc*146; };
        var d = "", j;
        for(j=0;j<pts.length;j++){ d += (j?"L":"M") + X(pts[j].p).toFixed(1) + " " + Y(pts[j].c).toFixed(1) + " "; }
        var m05 = imAt(0.5);
        var c05 = C*m05.fn + m05.fp;
        var best = pts[bi].p, atBest = pts[bi].c;
        var xb = X(best), x05 = X(0.5), yb = Y(atBest), y05 = Y(c05);
        var apart = Math.abs(xb-x05) > 46;
        var lbl = function(x, y, txt, col){
          return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="10" fill="'+col+'" text-anchor="'+(x>300?"end":"start")+'">'+txt+'</text>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="16" y="16" font-size="11" fill="#475569">loan-book cost vs cut-off · a miss costs '+C+'× a false alarm</text>'+
          '<line x1="44" y1="200" x2="360" y2="200" stroke="#94a3b8"/>'+
          '<line x1="44" y1="200" x2="44" y2="34" stroke="#94a3b8"/>'+
          '<path d="'+d+'" fill="none" stroke="#0f766e" stroke-width="2.5"/>'+
          '<line x1="'+x05.toFixed(1)+'" y1="'+y05.toFixed(1)+'" x2="'+x05.toFixed(1)+'" y2="200" stroke="#94a3b8" stroke-dasharray="4 3"/>'+
          '<circle cx="'+x05.toFixed(1)+'" cy="'+y05.toFixed(1)+'" r="3.5" fill="none" stroke="#64748b" stroke-width="2"/>'+
          lbl(x05+7, y05-6, "at 0.5: "+Math.round(c05), "#64748b")+
          '<line x1="'+xb.toFixed(1)+'" y1="'+yb.toFixed(1)+'" x2="'+xb.toFixed(1)+'" y2="200" stroke="#b45309" stroke-dasharray="4 3"/>'+
          '<circle cx="'+xb.toFixed(1)+'" cy="'+yb.toFixed(1)+'" r="4.5" fill="#b45309"/>'+
          lbl(xb+7, yb-8, "at "+best.toFixed(3)+": "+Math.round(atBest), "#b45309")+
          (apart ? '' : '<text x="16" y="196" font-size="10" fill="#b45309">costs equal → the two markers coincide at 0.5</text>')+
          [0.01,0.1,0.5,0.9,0.99].map(function(t){
            return '<line x1="'+X(t).toFixed(1)+'" y1="200" x2="'+X(t).toFixed(1)+'" y2="205" stroke="#94a3b8"/>'+
                   '<text x="'+X(t).toFixed(1)+'" y="218" font-size="9" fill="#64748b" text-anchor="middle">'+t+'</text>';
          }).join("")+
          '<text x="16" y="234" font-size="10" fill="#334155">same scores, moving cut-off: '+Math.round(c05)+' units at 0.5 → '+Math.round(atBest)+' at '+best.toFixed(3)+'</text>'+
          '</svg>';
      },
      note: function(v){
        var C = v.C;
        var m = imAt(1/(1+C)), m05 = imAt(0.5);
        var best = C*Math.round(m.fn) + Math.round(m.fp);
        var base = C*Math.round(m05.fn) + Math.round(m05.fp);
        var tail = C === 1
          ? "Costs are symmetric, so 0.5 really is optimal — asymmetry is the only thing that moves it."
          : "That bills " + Math.round(best) + " units against " + Math.round(base) + " at 0.5 — " + Math.round((base-best)/base*100) + "% of the bill gone.";
        return "<b>C = " + C + "</b> → p* = c_FP/(c_FP+c_FN) = 1/(1+" + C + ") = <b>" + (1/(1+C)).toFixed(3) + "</b>. " + tail;
      },
      q: "A missed defaulter costs 9× a wrongly rejected applicant. The cost-optimal cut-off on the predicted probability is…",
      options: [
        "0.10 — flag when 9p > (1−p), so 10p > 1 and p > 1/10",
        "0.90 — flag when p > 9/(1+9)",
        "0.50 — costs change the score, never the cut-off",
        "0.09 — flag when p > 9/100"
      ],
      answer: 0,
      why: "Set cost of flagging = 1−p against cost of approving = 9p; flag when 9p > 1−p, i.e. p > 1/10. Option 2 swaps c_FP and c_FN; option 4 is the classic 1/(1+C) with C written as a percentage of 100. Asymmetric costs always pull the cut-off toward the rare class — down."
    },

    /* ---------------- 4. remedies ---------------- */
    {
      title: "Four ways out",
      body: "<p><b>Situation.</b> You cannot change the 110-in-10,000 balance, but you can change four other things.</p><ul><li><b>Resampling</b> — duplicate the 110 defaulters ×10 (→ 1,100 against 9,890) or drop 9,400 payers, so training stops being 99:1. Easy to code; loses rows and breaks calibration (0.5 stops meaning 50%).</li><li><b>SMOTE</b> — for each defaulter take one of its 5 nearest defaulter neighbours and invent a point on the line between them. Keeps every row; the new rows never existed.</li><li><b>Class weights</b> — keep all 10,000 rows and multiply the defaulters' loss by w. w = 10 reproduces the 0.091 cut-off from step 3, and the ranking never changes.</li><li><b>Threshold moving</b> — train once, then pick c from the cost rule. Zero retraining; needs a validation set to pick it on.</li></ul><p>The first three change training; the fourth changes only the decision. All four beat “accuracy looks good”: report recall and precision at the cut-off you actually use, or expected cost per applicant.</p>",
      sliders: [ {key:"w", label:"class weight w on the defaulters", min:1, max:20, step:1, value:1} ],
      draw: function(v){
        var w = v.w, p = 1/(1+w), m = imAt(p);
        var X = function(q){ return 76 + q*280; };
        var bar = function(y, frac, txt){
          var wd = Math.max(1.5, Math.min(1,frac)*214);
          return '<rect x="86" y="'+y+'" width="214" height="15" rx="4" fill="#eef2f7"/>'+
            '<rect x="86" y="'+y+'" width="'+wd.toFixed(1)+'" height="15" rx="4" fill="#4338ca"/>'+
            '<text x="308" y="'+(y+11)+'" font-size="10" fill="#334155">'+txt+'</text>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="16" y="16" font-size="11" fill="#475569">weighting a defaulter '+w+'× ≡ cut-off 1/(1+'+w+') = '+p.toFixed(3)+'</text>'+
          '<line x1="76" y1="70" x2="360" y2="70" stroke="#94a3b8"/>'+
          [0,0.25,0.5,0.75,1].map(function(t){
            return '<line x1="'+X(t).toFixed(1)+'" y1="70" x2="'+X(t).toFixed(1)+'" y2="75" stroke="#94a3b8"/>'+
                   '<text x="'+X(t).toFixed(1)+'" y="88" font-size="9" fill="#64748b" text-anchor="middle">'+t+'</text>';
          }).join("")+
          '<line x1="'+X(0.5).toFixed(1)+'" y1="44" x2="'+X(0.5).toFixed(1)+'" y2="70" stroke="#94a3b8" stroke-dasharray="4 3"/>'+
          '<text x="'+(X(0.5)+4).toFixed(1)+'" y="41" font-size="9" fill="#94a3b8">0.5 default</text>'+
          '<line x1="'+X(p).toFixed(1)+'" y1="52" x2="'+X(p).toFixed(1)+'" y2="70" stroke="#b91c1c" stroke-width="2"/>'+
          '<circle cx="'+X(p).toFixed(1)+'" cy="70" r="3.5" fill="#b91c1c"/>'+
          '<text x="'+Math.max(60,X(p)-40).toFixed(1)+'" y="106" font-size="10" fill="#b91c1c">effective cut-off '+p.toFixed(3)+'</text>'+
          '<text x="16" y="126" font-size="10" fill="#334155">TP '+Math.round(m.tp)+' · FP '+Math.round(m.fp)+' · FN '+Math.round(m.fn)+' of '+IM_NPOS+' defaulters</text>'+
          bar(136, m.prec, "P "+(m.prec*100).toFixed(0)+"%")+
          bar(158, m.rec, "R "+(m.rec*100).toFixed(0)+"%")+
          bar(180, m.f1, "F1 "+(m.f1*100).toFixed(0)+"%")+
          '<text x="16" y="212" font-size="10" fill="#64748b">Same model, same rankings — only the decision moved.</text>'+
          '<text x="16" y="228" font-size="10" fill="#64748b">Set w from costs (step 3), never to make accuracy look nice.</text>'+
          '</svg>';
      },
      note: function(v){
        var m = imAt(1/(1+v.w));
        return "<b>w = " + v.w + "</b> → cut-off 1/(1+" + v.w + ") = " + (1/(1+v.w)).toFixed(3) + " · TP " + Math.round(m.tp) + ", FP " + Math.round(m.fp) + ", FN " + Math.round(m.fn) + " → P " + (m.prec*100).toFixed(0) + "% · R " + (m.rec*100).toFixed(0) + "% · F1 " + (m.f1*100).toFixed(0) + "%.";
      },
      q: "Your model scores 98.7% on a test set with 1.3% defaults — exactly what “approve everyone” scores. What should you ask for instead?",
      options: [
        "Recall and precision at the operating cut-off — accuracy cannot separate the model from the do-nothing baseline",
        "AUC, because it is threshold-free and therefore immune to class imbalance",
        "Training accuracy, because the model has not seen the test rows",
        "A larger test set, because 98.7% could just be sampling noise"
      ],
      answer: 0,
      why: "With 1.3% positives the all-negative baseline is already 98.7%, so accuracy cannot distinguish “learned something” from “learned nothing”. AUC stays high even when the operating point flags almost nobody — ask for the confusion matrix at the cut-off you will actually use, or the expected cost per applicant."
    }
  ]
});
