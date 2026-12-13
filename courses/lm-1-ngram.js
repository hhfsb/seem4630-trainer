/* LM course 1 — n-gram language models. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "lm-ngram",
  topic: "lm",
  order: 1, prio: 5,
  title: "N-gram language models",
  steps: [
    {
      title: "Why: the keyboard has to guess the next word",
      body: "<p><b>Situation:</b> you type <code>the cat sat on the</code> on your phone and the keyboard must rank <em>mat</em> above <em>Monday</em>. To rank anything it needs a <b>score for the whole sequence</b> so far — that score is a probability.</p><p><b>What you do:</b> score each word with the words already written, then multiply. That is the chain rule, one factor per word: <code>P(the cat sat) = P(the) × P(cat | the) × P(sat | the cat)</code>.</p><p><b>The number:</b> take 0.10 × 0.20 × 0.35 = <b>0.007</b> for three words. All six words give <b>0.00019</b>, so the last three words cost a factor of 37. Drag the slider to extend the chain and watch the bar shrink.</p><p><b>Hook:</b> a sentence score is a running product of “how likely is this word, given what I already wrote”.</p>",
      sliders: [ {key:"len", label:"words kept", min:1, max:6, step:1, value:3} ],
      draw: function(v){
        var W = ["the","cat","sat","on","the","mat"];
        var P = [0.10, 0.20, 0.35, 0.45, 0.30, 0.20];
        var len = Math.round(Number(v.len));
        if (!(len >= 1)) len = 1;
        if (len > 6) len = 6;
        var X = function(i){ return 14 + i*64; };
        var s = '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="24" font-size="11" fill="#334155">P(w1 … wT) = P(w1)·P(w2|w1)·P(w3|w1,w2)·…</text>';
        var i, on, fg, fill, stroke;
        for (i = 0; i < 6; i++){
          on = i < len;
          fg = on ? "#0f766e" : "#cbd5e1";
          fill = on ? "#ccfbf1" : "#f1f5f9";
          stroke = on ? "#0f766e" : "#e2e8f0";
          s += '<rect x="'+X(i)+'" y="72" width="56" height="28" rx="6" fill="'+fill+'" stroke="'+stroke+'"/>'+
               '<text x="'+(X(i)+28)+'" y="91" font-size="12" text-anchor="middle" fill="'+fg+'">'+W[i]+'</text>'+
               '<text x="'+(X(i)+28)+'" y="118" font-size="10" text-anchor="middle" fill="'+(on?"#64748b":"#e2e8f0")+'">'+P[i].toFixed(2)+'</text>';
          if (i < len - 1)
            s += '<polygon points="'+(X(i)+58)+',86 '+(X(i)+63)+',82 '+(X(i)+63)+',90" fill="#0f766e"/>';
        }
        var p = 1, parts = [], j;
        for (j = 0; j < len; j++){ p *= P[j]; parts.push(P[j].toFixed(2)); }
        var prod = p >= 0.001 ? p.toFixed(5) : p.toExponential(2);
        var lg = Math.log(p)/Math.LN10;
        var w = (lg + 4)/4*372;
        if (w < 2) w = 2;
        if (w > 372) w = 372;
        s += '<text x="14" y="150" font-size="11" fill="#0f766e">'+parts.join(" × ")+' = '+prod+'</text>'+
          '<rect x="14" y="170" width="372" height="14" rx="7" fill="#e2e8f0"/>'+
          '<rect x="14" y="170" width="'+w.toFixed(1)+'" height="14" rx="7" fill="#0f766e"/>'+
          '<text x="14" y="204" font-size="10" fill="#64748b">log-scaled bar · every factor is below 1, so the score only ever shrinks</text>'+
          '<text x="14" y="226" font-size="10" fill="#94a3b8">all 6 words score 0.00019 — 37× smaller than the first 3</text>'+
          '</svg>';
        return s;
      },
      note: function(v){
        var len = Math.round(Number(v.len)) || 1;
        if (len > 6) len = 6;
        var P = [0.10, 0.20, 0.35, 0.45, 0.30, 0.20], p = 1, j;
        for (j = 0; j < len; j++) p *= P[j];
        var ps = p >= 0.001 ? p.toFixed(5) : p.toExponential(2);
        return "<b>" + len + " word" + (len === 1 ? "" : "s") + " → P = " + ps + "</b> · the whole 6-word sentence scores 1.89e-4, so the score drops by ~37× on the last three words alone.";
      },
      q: "How many factors does the chain rule give for P(w1, w2, w3, w4)?",
      options: ["1 — the joint probability", "4 — one per word", "6 — one per pair of words", "3 — one per transition"],
      answer: 1,
      why: "P(w1,w2,w3,w4) = P(w1)·P(w2|w1)·P(w3|w1,w2)·P(w4|w1,w2,w3): exactly one factor per word, each conditioned on the whole prefix. That full prefix is what the Markov assumption truncates next."
    },
    {
      title: "Only the last n − 1 words",
      body: "<p><b>Situation:</b> the chain rule is fine until a factor asks <code>P(sat | the cat sat on the …)</code> for a 10-word history. With V = 50,000 words that history has 50,000<sup>10</sup> ≈ <b>9.8e46</b> cases — you cannot count them, so that factor is untouchable.</p><p><b>What you do (Markov assumption):</b> keep the last <code>n − 1</code> words and delete the rest. With n = 3 you keep 2 context words plus the word being predicted, so <code>P(sat | the cat sat on)</code> becomes <code>P(sat | cat sat)</code>.</p><p><b>The number:</b> a trigram table has 50,000<sup>3</sup> = <b>1.25e14</b> cells instead of 9.8e46 — still big, but finite. Drag the window along the sentence.</p><p><b>Hook:</b> n − 1 words of memory, nothing more.</p>",
      sliders: [ {key:"t", label:"position of the predicted word", min:2, max:5, step:1, value:3} ],
      draw: function(v){
        var W = ["the","cat","sat","on","the","mat"];
        var t = Math.round(Number(v.t));
        if (!(t >= 2)) t = 2;
        if (t > 5) t = 5;
        var c1 = t - 2, c2 = t - 1;
        var X = function(i){ return 14 + i*64; };
        var s = '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="22" font-size="11" fill="#334155">n = 3: the window holds n − 1 = 2 context words + the target</text>'+
          '<rect x="'+(X(c1)-6)+'" y="66" width="'+(X(t)+56-X(c1)+12)+'" height="44" rx="8" fill="none" stroke="#0f766e" stroke-width="2" stroke-dasharray="5 3"/>';
        var i, fg, fill, stroke, lab;
        for (i = 0; i < 6; i++){
          if (i === t){ fg = "#ffffff"; fill = "#0f766e"; stroke = "#0f766e"; }
          else if (i === c1 || i === c2){ fg = "#0f766e"; fill = "#ccfbf1"; stroke = "#0f766e"; }
          else if (i < c1){ fg = "#cbd5e1"; fill = "#eef2f6"; stroke = "#e2e8f0"; }
          else { fg = "#dbe3ec"; fill = "#f8fafc"; stroke = "#e8eef4"; }
          s += '<rect x="'+X(i)+'" y="74" width="56" height="28" rx="6" fill="'+fill+'" stroke="'+stroke+'"/>'+
               '<text x="'+(X(i)+28)+'" y="93" font-size="12" text-anchor="middle" fill="'+fg+'">'+W[i]+'</text>';
          lab = (i === t) ? "predict" : ((i === c1 || i === c2) ? "context" : (i < c1 ? "dropped" : "unseen"));
          s += '<text x="'+(X(i)+28)+'" y="120" font-size="9" text-anchor="middle" fill="'+(i===t?"#0f766e":(i===c1||i===c2?"#0f766e":"#cbd5e1"))+'">'+lab+'</text>';
        }
        s += '<text x="14" y="152" font-size="15" fill="#0f766e">P('+W[t]+' | '+W[c1]+', '+W[c2]+')</text>'+
          '<text x="14" y="176" font-size="10" fill="#64748b">'+(c1 > 0 ? 'everything further left is thrown away: "'+W[0]+'" … "'+W[c1-1]+'"' : 'the window touches the sentence start, so nothing is dropped yet')+'</text>'+
          '<text x="14" y="200" font-size="10" fill="#334155">n = 1 keeps 0 words · n = 2 keeps 1 · n = 3 keeps 2</text>'+
          '<text x="14" y="220" font-size="10" fill="#94a3b8">table size: 5.0e4 → 2.5e9 → 1.3e14 cells for n = 1, 2, 3</text>'+
          '</svg>';
        return s;
      },
      note: function(v){
        var W = ["the","cat","sat","on","the","mat"];
        var t = Math.round(Number(v.t)) || 2;
        if (t < 2) t = 2;
        if (t > 5) t = 5;
        return "<b>P(" + W[t] + " | " + W[t-2] + ", " + W[t-1] + ")</b> — 3-word window: 2 context words + 1 target, so only 50,000² = 2.5e9 contexts must be counted, not 9.8e46 histories.";
      },
      q: "Under a bigram model, the trigram factor P(sat | the, cat) is replaced by…",
      options: ["P(sat | the, cat) — unchanged", "P(sat | cat) — only the previous 1 word", "P(sat) — no context at all", "P(sat | the) — the earlier of the two words"],
      answer: 1,
      why: "A bigram has n = 2, so it conditions on n − 1 = 1 word: the nearest one, 'cat'. Option 3 keeps the far word, which is the trigram's job."
    },
    {
      title: "Count the pairs by hand",
      body: "<p><b>Situation:</b> you want <code>P(cat | the)</code> and all you have is a pen. No training is needed — the bigram estimate is a tally.</p><p><b>What you do:</b> read the corpus once; every time a word appears, put a tick beside the word that follows it. Corpus of three sentences: <em>the cat sat on the mat</em> · <em>the cat slept on the mat</em> · <em>the cat sat near the door</em>. After <em>the</em> you tick cat, cat, cat, mat, mat, door.</p><p><b>Result:</b> <em>the</em> appeared 6 times and cat followed 3 of them, so <code>P(cat | the) = 3/6 = 0.50</code>. On a bigger 100-occurrence tally the same method gives the table beside this text: 20 of the 100 are cat, so <code>P(cat | the) = 20/100 = 0.20</code>.</p><p><b>Hook:</b> count the pair, divide by the count of the first word — never by the corpus size.</p>",
      sliders: [ {key:"c", label:"context word: 0 = the, 1 = cat, 2 = on", min:0, max:2, step:1, value:0} ],
      draw: function(v){
        var G = [
          { ctx:"the", total:100, pairs:[["cat",20],["big",25],["mat",12],["dog",8],["house",35]] },
          { ctx:"cat", total:30,  pairs:[["sat",18],["slept",9],["sleeps",3]] },
          { ctx:"on",  total:60,  pairs:[["the",45],["a",10],["Monday",5]] }
        ];
        var k = Math.round(Number(v.c));
        if (!(k >= 0)) k = 0;
        if (k > 2) k = 2;
        var g = G[k];
        var s = '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="34" font-size="11" fill="#334155">tally: 100 occurrences of '+g.ctx+'   ·   bar = count of that pair</text>'+
          '<line x1="110" y1="46" x2="110" y2="'+(56 + (g.pairs.length-1)*26 + 16)+'" stroke="#e2e8f0"/>';
        var j, pr, w, y, hero;
        for (j = 0; j < g.pairs.length; j++){
          pr = g.pairs[j][0];
          w = g.pairs[j][1] / g.total * 232;
          if (w < 4) w = 4;
          y = 56 + j*26;
          hero = (j === 0);
          s += '<text x="14" y="'+(y+13)+'" font-size="11" fill="'+(hero?"#0f766e":"#475569")+'">'+g.ctx+' '+pr+'</text>'+
               '<rect x="110" y="'+y+'" width="'+w.toFixed(1)+'" height="18" rx="4" fill="'+(hero?"#0f766e":"#94a3b8")+'"/>'+
               '<text x="'+(114+w)+'" y="'+(y+13)+'" font-size="10" fill="#334155">'+g.pairs[j][1]+'</text>';
        }
        var hc = g.pairs[0][1];
        s += '<text x="14" y="'+ (56 + (g.pairs.length-1)*26 + 46) +'" font-size="13" fill="#0f766e">P('+g.pairs[0][0]+' | '+g.ctx+') = '+hc+' / '+g.total+' = '+(hc/g.total).toFixed(2)+'</text>'+
          '<text x="14" y="'+ (56 + (g.pairs.length-1)*26 + 68) +'" font-size="10" fill="#64748b">row total '+g.total+' → these probabilities sum to 1; denominator = context count</text>'+
          '</svg>';
        return s;
      },
      note: function(v){
        var G = [
          { ctx:"the", total:100, hero:"cat", hc:20 },
          { ctx:"cat", total:30,  hero:"sat", hc:18 },
          { ctx:"on",  total:60,  hero:"the", hc:45 }
        ];
        var k = Math.round(Number(v.c));
        if (!(k >= 0)) k = 0;
        if (k > 2) k = 2;
        var g = G[k];
        return "<b>P(" + g.hero + " | " + g.ctx + ") = " + g.hc + " / " + g.total + " = " + (g.hc/g.total).toFixed(2) + "</b> — highlighted bar ÷ context count; the whole row adds up to " + g.total + "/" + g.total + " = 1.";
      },
      q: "In the three-sentence corpus above, 'the' appears 6 times and 3 of those are followed by 'cat'. What is P(cat | the)?",
      options: ["0.50", "0.20 — the headline from the bigger tally", "3 — the pair count itself", "0.33 — 3 divided by 9"],
      answer: 0,
      why: "P = count(the cat) / count(the) = 3/6 = 0.50 on this tiny corpus. The 100-occurrence tally gives 20/100 = 0.20 only because the counts themselves changed — the method is the same single division, and the denominator is always the count of the context word."
    },
    {
      title: "Why most counts are zero",
      body: "<p><b>Situation:</b> your 1,000,000-word corpus is counted, and someone asks for <code>P(jazz | orange)</code>.</p><p><b>The table:</b> with V = 50,000 words there are 50,000² = <b>2.5 billion</b> bigram cells, 50,000³ = <b>1.25e14</b> trigram cells, 50,000<sup>4</sup> = <b>6.3e18</b> 4-gram cells.</p><p><b>How many you fill:</b> each of the 1,000,000 tokens can open at most one new cell, so at most <b>1,000,000</b> cells ever leave 0 — <b>99.96%</b> of the bigram table stays empty, and 99.9999992% of the trigram table.</p><p><b>What breaks:</b> one zero factor multiplies the whole sentence to 0, so a perfectly good unseen sentence scores 0 and the keyboard can never offer it. Smoothing is the fix (next lesson).</p><p><b>Hook:</b> the table grows like V<sup>n</sup>; the data grows like a line.</p>",
      sliders: [ {key:"n", label:"n (unigram → 4-gram)", min:1, max:4, step:1, value:2} ],
      draw: function(v){
        var V = 50000, T = 1000000;
        var n = Math.round(Number(v.n));
        if (!(n >= 1)) n = 1;
        if (n > 4) n = 4;
        var name = n === 1 ? "unigram" : (n === 2 ? "bigram" : (n === 3 ? "trigram" : "4-gram"));
        var F = function(x){
          if (x < 100000) return String(x);
          var e = Math.floor(Math.log(x)/Math.LN10);
          return (x/Math.pow(10,e)).toFixed(1) + "e" + e;
        };
        var s = '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="14" y="22" font-size="11" fill="#334155">possible n-grams = V^n with V = 50,000 (log scale)</text>'+
          '<line x1="30" y1="180" x2="380" y2="180" stroke="#94a3b8"/>';
        var i, e, h, x, sel;
        for (i = 1; i <= 4; i++){
          e = i*Math.log(V)/Math.LN10;
          h = e/20*124;
          x = 42 + (i-1)*85;
          sel = (i === n);
          s += '<rect x="'+x+'" y="'+(180-h).toFixed(1)+'" width="50" height="'+h.toFixed(1)+'" rx="4" fill="'+(sel?"#0f766e":"#cbd5e1")+'"/>'+
               '<text x="'+(x+25)+'" y="'+(174-h).toFixed(1)+'" font-size="9" text-anchor="middle" fill="'+(sel?"#0f766e":"#94a3b8")+'">'+F(Math.pow(V,i))+'</text>'+
               '<text x="'+(x+25)+'" y="196" font-size="10" text-anchor="middle" fill="'+(sel?"#0f766e":"#64748b")+'">n='+i+'</text>';
        }
        var hp = Math.log(T)/Math.LN10/20*124;
        s += '<line x1="30" y1="'+(180-hp).toFixed(1)+'" x2="380" y2="'+(180-hp).toFixed(1)+'" stroke="#b45309" stroke-dasharray="5 3"/>'+
          '<text x="270" y="'+(175-hp).toFixed(1)+'" font-size="9" fill="#b45309">1,000,000 tokens</text>';
        var poss = Math.pow(V,n), zr = 1 - T/poss, zp;
        zp = zr <= 0 ? "0.00" : (zr > 0.9999 ? "99.99+" : (zr*100).toFixed(2));
        s += '<text x="14" y="216" font-size="10" fill="#0f766e">V^'+n+' = '+F(poss)+' possible '+name+'s for n = '+n+' (only ≤1e6 get counted)</text>'+
          '<text x="14" y="232" font-size="10" fill="#334155">'+zp+'% of the table stays 0 → an unseen '+name+' cannot be scored</text>'+
          '</svg>';
        return s;
      },
      note: function(v){
        var V = 50000, T = 1000000;
        var n = Math.round(Number(v.n)) || 1;
        if (n < 1) n = 1;
        if (n > 4) n = 4;
        var poss = Math.pow(V, n), zero = Math.max(0, poss - T);
        var zs = zero === 0 ? "0" : (zero >= 1e6 ? zero.toExponential(3) : String(zero));
        var rx = (1 - T/poss)*100;
        var pct = zero === 0 ? "0.00" : (rx > 99.9999 ? ">99.9999" : rx.toFixed(2));
        return "n = " + n + " → <b>V^" + n + " = " + poss.toExponential(1) + "</b> cells, and <b>" + zs + "</b> of them keep count 0 (" + pct + "%).";
      },
      q: "Only ≤1,000,000 of the 2.5 billion bigram cells can ever be filled from a 1M-word corpus. What goes wrong if we score sentences with those raw counts?",
      options: ["The probabilities stop summing to 1", "Any unseen bigram gets probability 0, so a valid new sentence scores exactly 0", "Nothing — the missing mass is too small to matter", "Rare words end up over-weighted"],
      answer: 1,
      why: "Zeros multiply into the product and wipe out whole sentences. Smoothing adds a pseudo-count to every entry (Laplace) or reserves mass for unseen events (back-off, Kneser-Ney), so an unseen bigram keeps a small non-zero probability."
    }
  ]
});
