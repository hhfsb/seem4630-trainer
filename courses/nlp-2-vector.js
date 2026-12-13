/* SEEM4630 · nlp · order 2 — TF-IDF, cosine and PMI */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nlp-vector",
  topic: "nlp",
  order: 2, prio: 7,
  title: "TF-IDF, cosine and PMI",
  steps: [
    {
      title: "Counts alone rank the words backwards",
      body: "<p><b>Situation:</b> three short documents, four words. Count each word per document:</p>"+
        '<table border="1" cellpadding="3" style="border-collapse:collapse;font-size:12px;margin:6px 0">'+
        "<tr><th></th><th>gradient</th><th>exam</th><th>pizza</th><th>the</th></tr>"+
        "<tr><th>d1</th><td>3</td><td>0</td><td>0</td><td>10</td></tr>"+
        "<tr><th>d2</th><td>0</td><td>4</td><td>0</td><td>8</td></tr>"+
        "<tr><th>d3</th><td>1</td><td>1</td><td>5</td><td>6</td></tr>"+
        "</table>"+
        "<ul><li><b>the</b> — 10 + 8 + 6 = <b>24 of the 38 counts (63%)</b>, but it sits in <em>all 3</em> documents, so it says nothing about which document you are reading.</li>"+
        "<li><b>pizza</b> — only <b>5</b> counts, all in d3, so it almost identifies d3 by itself.</li>"+
        "<li><b>gradient</b> — 4 counts, in 2 of the 3 documents: useful, not unique.</li></ul>"+
        "<p>Raw counts rank <b>the</b> first (24) and <b>pizza</b> last (5) — exactly the wrong way round. That is the problem TF-IDF fixes.</p>",
      draw: function(){
        var T = [["g",4,2],["e",5,2],["p",5,1],["t",24,3]];
        var A = "", B = "", i, bx, h;
        for (i = 0; i < 4; i++) {
          bx = 36 + i * 38;
          h = T[i][1] / 24 * 128;
          A += '<rect x="' + bx + '" y="' + (188 - h).toFixed(1) + '" width="24" height="' + Math.max(h, 1).toFixed(1) + '" fill="' + (i === 3 ? "#b91c1c" : "#0f766e") + '"/>' +
               '<text x="' + (bx + 12) + '" y="' + (183 - h).toFixed(1) + '" font-size="9" fill="#334155" text-anchor="middle">' + T[i][1] + '</text>' +
               '<text x="' + (bx + 12) + '" y="202" font-size="9" fill="#64748b" text-anchor="middle">' + T[i][0] + '</text>';
          bx = 216 + i * 38;
          h = T[i][2] / 3 * 128;
          B += '<rect x="' + bx + '" y="' + (188 - h).toFixed(1) + '" width="24" height="' + Math.max(h, 1).toFixed(1) + '" fill="' + (i === 3 ? "#b91c1c" : "#7c3aed") + '"/>' +
               '<text x="' + (bx + 12) + '" y="' + (183 - h).toFixed(1) + '" font-size="9" fill="#334155" text-anchor="middle">' + T[i][2] + '</text>' +
               '<text x="' + (bx + 12) + '" y="202" font-size="9" fill="#64748b" text-anchor="middle">' + T[i][0] + '</text>';
        }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="24" y="30" font-size="10" fill="#0f766e">counts (total)</text>'+
          '<text x="204" y="30" font-size="10" fill="#7c3aed">documents containing (df)</text>'+
          '<line x1="24" y1="188" x2="188" y2="188" stroke="#94a3b8"/>'+
          '<line x1="204" y1="188" x2="368" y2="188" stroke="#94a3b8"/>'+
          A + B +
          '<text x="24" y="224" font-size="10" fill="#b91c1c">t = "the": biggest count (24), in all 3 docs → least useful</text>'+
          '<text x="24" y="236" font-size="9" fill="#64748b">left bar = how often · right bar = how many documents · same height = same ranking</text>'+
          '</svg>';
      },
      note: function(){
        return "<b>Counts: the 24, gradient 4, exam 5, pizza 5.</b> <b>df: the 3, gradient 2, exam 2, pizza 1.</b> " +
          "The two orderings fight, and the one that actually identifies a document is df.";
      },
      q: "Here N = 3 documents and 'the' appears in all 3. If tf('the') = 10, what is its TF-IDF weight?",
      options: ["30.0 — tf times N", "0.00 — idf = log₁₀(3/3) = log₁₀1 = 0", "3.33 — tf divided by df", "10.0 — tf alone, since df = N cancels out"],
      answer: 1,
      why: "idf = log₁₀(N/df) = log₁₀(3/3) = log₁₀1 = 0, so tf × idf = 10 × 0 = 0.00. A word in every document is thrown away however often it occurs — option 4 is the trap, it treats the commonness as neutral instead of zeroing it."
    },
    {
      title: "TF-IDF: pay for rarity",
      body: "<p><b>Situation:</b> <b>the</b> is the most frequent word in the corpus (24 counts) and the least useful — it is in every document, so seeing it in a document is not evidence about <em>which</em> document you are holding.</p>"+
        "<p><b>Do this:</b> keep the count, then multiply it by a penalty for being everywhere: <code>tf · log₁₀(N / df)</code>. N = number of documents, df = number of documents containing that word.</p>"+
        "<p><b>Worked case</b> — N = 100 documents, tf = 3:</p>"+
        "<ul><li>df = 1 (rare): idf = log₁₀100 = 2.00 → weight <b>6.00</b></li>"+
        "<li>df = 10: idf = log₁₀10 = 1.00 → weight <b>3.00</b></li>"+
        "<li>df = 50: idf = log₁₀2 = 0.30 → weight <b>0.90</b></li>"+
        "<li>df = 100 (every document): idf = log₁₀1 = 0 → weight <b>0.00</b>, wiped out</li></ul>"+
        "<p><b>Hook:</b> the more documents a word appears in, the less it costs to say it — the penalty pays for rarity.</p>",
      sliders: [ {key:"df", label:"document frequency df (N = 100)", min:1, max:100, step:1, value:10} ],
      draw: function(v){
        var N = 100, tf = 3;
        var lg = function(x){ return Math.log(x) / Math.LN10; };
        var X = function(df){ return 48 + (df - 1) / 99 * 296; };
        var Y = function(idf){ return 172 - idf * 58; };
        var d = "", i, df, idf;
        for (i = 0; i <= 99; i++) {
          df = 1 + i;
          idf = lg(N / df);
          d += (i ? "L" : "M") + X(df).toFixed(1) + " " + Y(idf).toFixed(1) + " ";
        }
        var marks = [[1,44,"6.00"],[10,78,"3.00"],[50,200,"0.90"],[100,336,"0.00"]];
        var dots = "", m, idfM;
        for (i = 0; i < marks.length; i++) {
          m = marks[i];
          idfM = lg(N / m[0]);
          dots += '<circle cx="' + X(m[0]).toFixed(1) + '" cy="' + Y(idfM).toFixed(1) + '" r="3" fill="#0f766e"/>' +
            '<text x="' + m[1] + '" y="' + (Y(idfM) - 8).toFixed(1) + '" font-size="9" fill="#0f766e">' + m[2] + '</text>';
        }
        var idfC = lg(N / v.df);
        var w = tf * idfC;
        var barW = Math.max(w / 6 * 296, 1.5);
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="18" font-size="11" fill="#334155">idf = log₁₀(100 / df) · labels show tf·idf with tf = 3</text>'+
          '<line x1="48" y1="172" x2="344" y2="172" stroke="#94a3b8"/>'+
          '<line x1="48" y1="172" x2="48" y2="48" stroke="#94a3b8"/>'+
          '<path d="'+d+'" fill="none" stroke="#cbd5e1" stroke-width="2"/>'+
          dots+
          '<line x1="'+X(v.df).toFixed(1)+'" y1="48" x2="'+X(v.df).toFixed(1)+'" y2="172" stroke="#b45309" stroke-dasharray="3 3"/>'+
          '<circle cx="'+X(v.df).toFixed(1)+'" cy="'+Y(idfC).toFixed(1)+'" r="5" fill="#b45309"/>'+
          '<text x="16" y="54" font-size="9" fill="#64748b">2</text>'+
          '<text x="16" y="176" font-size="9" fill="#64748b">0</text>'+
          '<text x="30" y="188" font-size="9" fill="#64748b">df=1</text>'+
          '<text x="186" y="188" font-size="9" fill="#64748b">50</text>'+
          '<text x="316" y="188" font-size="9" fill="#64748b">100</text>'+
          '<text x="14" y="202" font-size="10" fill="#334155">your df = '+v.df.toFixed(0)+': idf = '+idfC.toFixed(2)+' → weight = 3 × '+idfC.toFixed(2)+' = '+w.toFixed(2)+'</text>'+
          '<rect x="48" y="208" width="296" height="12" rx="6" fill="#e2e8f0"/>'+
          '<rect x="48" y="208" width="'+barW.toFixed(1)+'" height="12" rx="6" fill="#b45309"/>'+
          '<text x="48" y="234" font-size="9" fill="#64748b">full bar = weight 6.00 (df = 1) · empty bar = 0.00 (df = 100)</text>'+
          '</svg>';
      },
      note: function(v){
        var lg = function(x){ return Math.log(x) / Math.LN10; };
        var idf = lg(100 / v.df);
        return "df = " + v.df.toFixed(0) + " → idf = log₁₀(100/" + v.df.toFixed(0) + ") = <b>" + idf.toFixed(2) +
          "</b> → tf·idf = 3 × " + idf.toFixed(2) + " = <b>" + (3 * idf).toFixed(2) + "</b>. " +
          (v.df >= 100 ? "In every document: weight 0.00." : "A commoner word has a smaller weight.");
      },
      q: "Two words both have tf = 3 in a document, N = 100. Word A is in 10 documents, word B is in 50. What are their TF-IDF weights?",
      options: ["A = 3.00, B = 0.90", "A = 3.00, B = 1.80", "A = 30.0, B = 6.00", "They tie at 3.00, because tf is equal"],
      answer: 0,
      why: "idf(A) = log₁₀(100/10) = 1.00 → 3.00. idf(B) = log₁₀(100/50) = log₁₀2 = 0.30 → 3 × 0.30 = 0.90. Option 2 is the trap: it forgets the log and uses the raw ratio 100/50 = 2."
    },
    {
      title: "Cosine: direction, not length",
      body: "<p><b>Situation:</b> a 40-word note and a 4,000-word essay on the <em>same</em> topic. Every count in the essay is about 100× larger, so a raw count comparison puts them far apart even though they are about the same thing.</p>"+
        "<p><b>Do this:</b> measure the angle between the two count vectors, not their lengths: <code>cos = a·b / (|a|·|b|)</code>. Scaling every entry of b scales a·b <em>and</em> |b|, so cos does not move.</p>"+
        "<p><b>Worked case:</b> a = (1,1,0), b = (1,0,1). a·b = 1×1 + 1×0 + 0×1 = 1. |a| = |b| = √2 = 1.414. cos = 1 / (1.414 × 1.414) = 1/2 = <b>0.50</b>. Rescale b to (1000,0,1000): a·b becomes 1000, cos stays <b>0.50</b>.</p>"+
        "<p><b>Read it as:</b> 1.00 = same direction, 0.50 = the worked case, 0.00 = no shared words at all.</p>",
      sliders: [ {key:"ang", label:"angle θ (degrees)", min:0, max:90, step:1, value:60} ],
      draw: function(v){
        var ox = 130, oy = 186, R = 96;
        var th = v.ang * Math.PI / 180;
        var c = Math.cos(th), s = Math.sin(th);
        var ax = ox + R, ay = oy;
        var bx = ox + R * c, by = oy - R * s;
        var head = function(tx, ty, ux, uy, fill){
          var px = -uy, py = ux;
          var bxx = tx - 11 * ux, byy = ty - 11 * uy;
          var p = [tx.toFixed(1), ty.toFixed(1),
                   (bxx + 4.6 * px).toFixed(1), (byy + 4.6 * py).toFixed(1),
                   (bxx - 4.6 * px).toFixed(1), (byy - 4.6 * py).toFixed(1)];
          return '<polygon points="' + p.join(",") + '" fill="' + fill + '"/>';
        };
        var r2 = 44;
        var arc = "M" + (ox + r2).toFixed(1) + " " + oy + " A" + r2 + " " + r2 + " 0 0 0 " +
          (ox + r2 * c).toFixed(1) + " " + (oy - r2 * s).toFixed(1);
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="40" y1="186" x2="372" y2="186" stroke="#e2e8f0"/>'+
          '<line x1="130" y1="58" x2="130" y2="186" stroke="#e2e8f0"/>'+
          '<path d="' + arc + '" fill="none" stroke="#b45309" stroke-dasharray="3 3"/>'+
          '<line x1="' + ox + '" y1="' + oy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="#0f766e" stroke-width="3"/>'+
          head(ax, ay, 1, 0, "#0f766e")+
          '<line x1="' + ox + '" y1="' + oy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#7c3aed" stroke-width="3"/>'+
          head(bx, by, c, -s, "#7c3aed")+
          '<circle cx="' + ox + '" cy="' + oy + '" r="3" fill="#334155"/>'+
          '<text x="' + (ax - 4).toFixed(1) + '" y="' + (ay + 16) + '" font-size="12" fill="#0f766e">a</text>'+
          '<text x="' + (bx + 6).toFixed(1) + '" y="' + (by - 4).toFixed(1) + '" font-size="12" fill="#7c3aed">b</text>'+
          '<text x="' + (ox + r2 + 6).toFixed(1) + '" y="' + (oy - 8) + '" font-size="11" fill="#b45309">θ = ' + v.ang.toFixed(0) + '°</text>'+
          '<text x="200" y="28" font-size="13" fill="#334155">cos θ = ' + c.toFixed(2) + '  ·  a·b = ' + c.toFixed(2) + '</text>'+
          '<text x="200" y="46" font-size="10" fill="#64748b">|a| = |b| = 1, so a·b and cos θ coincide here</text>'+
          '<text x="14" y="212" font-size="10" fill="#64748b">a = (1,0) fixed · b = (cos θ, sin θ)</text>'+
          '<text x="14" y="232" font-size="10" fill="#b91c1c">length cancels out: scale both vectors by 2 → still ' + c.toFixed(2) + '</text>'+
          '</svg>';
      },
      note: function(v){
        var c = Math.cos(v.ang * Math.PI / 180);
        var verdict = v.ang < 1 ? "same direction — the maximum, 1.00"
                    : v.ang > 89 ? "orthogonal — no shared words, 0.00"
                    : "partly aligned";
        return "θ = " + v.ang.toFixed(0) + "° → cos = <b>" + c.toFixed(2) + "</b> (" + verdict + "). " +
          "Multiply b by 1000: a·b goes " + c.toFixed(2) + " → " + (1000 * c).toFixed(0) + ", cos stays " + c.toFixed(2) + ".";
      },
      q: "You double every entry of b, so b = (2,0,2). What happens to the cosine similarity with a = (1,1,0)?",
      options: ["It doubles, to 1.00", "It halves, to 0.25", "It stays 0.50", "It drops to 0, because the lengths now differ"],
      answer: 2,
      why: "cos = a·b / (|a|·|b|). Doubling b doubles the numerator (a·b: 1 → 2) and the denominator (|b|: 1.414 → 2.828), so cos = 2/2.828 = 0.50. Only direction counts; the raw dot product is the quantity that grows with length."
    },
    {
      title: "PMI and PPMI: more often than chance?",
      body: "<p><b>Situation:</b> do <b>exam</b> and <b>pizza</b> belong together? Both are rare, so a co-occurrence count of 3 cannot tell you whether 3 is a lot. PMI compares the pair to what independence predicts.</p>"+
        "<p><code>PMI = log₂[ p(w,c) / (p(w)·p(c)) ]</code>. Fix p(w) = 0.10 and p(c) = 0.20, so chance is 0.10 × 0.20 = <b>0.02</b>:</p>"+
        "<ul><li>p(w,c) = 0.10 → ratio 5 → PMI = log₂5 = <b>+2.32</b> (meet 5× more often than chance)</li>"+
        "<li>p(w,c) = 0.02 → ratio 1 → PMI = log₂1 = <b>0.00</b> (exactly chance = independent)</li>"+
        "<li>p(w,c) = 0.005 → ratio 0.25 → PMI = log₂0.25 = <b>−2.00</b> (4× rarer than chance)</li></ul>"+
        "<p><b>Failure mode:</b> a pair that meets 50 times in 10⁶ pairs scores PMI = log₂(50) = <b>+5.64</b> — higher than any well-attested pair, on 50 observations. PMI overweights rare pairs, so <b>PPMI</b> = max(PMI, 0) clamps the negative tail. Drag p(w,c) across 0.02 and the sign flips.</p>",
      sliders: [ {key:"pwc", label:"joint probability p(w,c)", min:0.001, max:0.1, step:0.001, value:0.02} ],
      draw: function(v){
        var pw = 0.10, pc = 0.20, prod = pw * pc;
        var ratio = v.pwc / prod;
        var pmi = Math.log(ratio) / Math.LN2;
        var ppm = pmi > 0 ? pmi : 0;
        var Z = 126;
        var Y = function(val){ return Z - val * 18; };
        var top = Y(pmi);
        var h = Math.abs(top - Z);
        var fill = pmi >= 0 ? "#0f766e" : "#b91c1c";
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="18" font-size="11" fill="#334155">p(w) = 0.10 · p(c) = 0.20 · chance p(w)p(c) = 0.02</text>'+
          '<text x="14" y="36" font-size="11" fill="#334155">ratio = ' + v.pwc.toFixed(3) + ' / 0.02 = ' + ratio.toFixed(2) + '</text>'+
          '<line x1="46" y1="' + Z + '" x2="344" y2="' + Z + '" stroke="#94a3b8" stroke-dasharray="4 4"/>'+
          '<text x="26" y="' + (Z + 4) + '" font-size="9" fill="#64748b">0</text>'+
          '<text x="22" y="' + (Y(2) + 4) + '" font-size="9" fill="#64748b">+2</text>'+
          '<text x="18" y="' + (Y(-2) + 4) + '" font-size="9" fill="#64748b">−2</text>'+
          '<text x="18" y="' + (Y(-4) + 4) + '" font-size="9" fill="#64748b">−4</text>'+
          '<line x1="118" y1="50" x2="118" y2="222" stroke="#e2e8f0"/>'+
          '<rect x="118" y="' + Math.min(top, Z).toFixed(1) + '" width="64" height="' + Math.max(h, 1).toFixed(1) + '" fill="' + fill + '"/>'+
          '<text x="190" y="' + (top + 4).toFixed(1) + '" font-size="13" fill="' + fill + '">PMI = ' + pmi.toFixed(2) + '</text>'+
          '<text x="190" y="' + (top + 21).toFixed(1) + '" font-size="10" fill="#334155">' + (pmi > 0.01 ? "meet more often than chance" : pmi < -0.01 ? "meet rarer than chance" : "exactly chance: independent") + '</text>'+
          '<text x="14" y="234" font-size="11" fill="#7c3aed">PPMI = max(PMI, 0) = ' + ppm.toFixed(2) + (pmi < 0 ? '   ← the negative bar is clamped to 0' : '   (positive: unchanged)') + '</text>'+
          '</svg>';
      },
      note: function(v){
        var prod = 0.10 * 0.20;
        var pmi = Math.log(v.pwc / prod) / Math.LN2;
        return "p(w,c) = " + v.pwc.toFixed(3) + " vs chance 0.020 → ratio " + (v.pwc / prod).toFixed(2) +
          " → <b>PMI = " + pmi.toFixed(2) + "</b>, PPMI = <b>" + (pmi > 0 ? pmi.toFixed(2) : "0.00") + "</b>. " +
          (pmi < 0 ? "A negative score means the pair meets less often than independence predicts — usually a rare-pair artefact."
                   : pmi > 0 ? "Positive means the pair is attracted: useful as a relatedness score."
                   : "Zero means the two words look independent.");
      },
      q: "With p(w) = 0.10, p(c) = 0.20 and p(w,c) = 0.005, what is the PMI (log₂)?",
      options: ["−2.00", "−0.25", "0.00", "+2.00"],
      answer: 0,
      why: "The ratio is 0.005 / 0.02 = 0.25 and log₂0.25 = −2.00. Option 2 is the trap: it reports the ratio instead of its log. Negative PMI means the pair meets rarer than chance; PPMI = max(PMI,0) would clamp it to 0."
    }
  ]
});
