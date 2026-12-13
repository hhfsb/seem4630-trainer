/* NLP 1 — from raw text to tokens. */

/* BPE helper: apply the first k merges over a tiny corpus, return the state. */
function nlpBpe(k){
  var corpus = [{w:"lower", f:2}, {w:"low", f:5}];
  var seg = [], i, j, wi;
  for (i = 0; i < corpus.length; i++) seg.push(corpus[i].w.split(""));
  var merges = [];
  var counts = [], slot = {};
  var k2;
  for (var s = 0; s < k; s++){
    counts = [];
    slot = {};
    for (wi = 0; wi < seg.length; wi++){
      for (j = 0; j + 1 < seg[wi].length; j++){
        k2 = seg[wi][j] + "|" + seg[wi][j + 1];
        if (slot[k2] === undefined){
          slot[k2] = counts.length;
          counts.push({a:seg[wi][j], b:seg[wi][j + 1], n:0});
        }
        counts[slot[k2]].n += corpus[wi].f;
      }
    }
    if (!counts.length) break;
    var best = counts[0];
    for (i = 1; i < counts.length; i++) if (counts[i].n > best.n) best = counts[i];
    var piece = best.a + best.b;
    for (wi = 0; wi < seg.length; wi++){
      var t = seg[wi], out = [];
      for (j = 0; j < t.length; j++){
        if (j + 1 < t.length && t[j] === best.a && t[j + 1] === best.b){ out.push(piece); j++; }
        else out.push(t[j]);
      }
      seg[wi] = out;
    }
    merges.push({a:best.a, b:best.b, piece:piece, n:best.n});
  }
  /* candidate list for the NEXT merge */
  counts = [];
  slot = {};
  for (wi = 0; wi < seg.length; wi++){
    for (j = 0; j + 1 < seg[wi].length; j++){
      k2 = seg[wi][j] + "|" + seg[wi][j + 1];
      if (slot[k2] === undefined){
        slot[k2] = counts.length;
        counts.push({a:seg[wi][j], b:seg[wi][j + 1], n:0});
      }
      counts[slot[k2]].n += corpus[wi].f;
    }
  }
  counts.sort(function(p, q){ return q.n - p.n; });
  return {seg:seg, corpus:corpus, merges:merges, cands:counts};
}

/* Levenshtein matrix. */
function nlpLev(a, b){
  var m = [], i, j;
  for (i = 0; i <= a.length; i++){ m[i] = []; m[i][0] = i; }
  for (j = 0; j <= b.length; j++) m[0][j] = j;
  for (i = 1; i <= a.length; i++){
    for (j = 1; j <= b.length; j++){
      var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      var best = m[i - 1][j - 1];
      if (m[i - 1][j] < best) best = m[i - 1][j];
      if (m[i][j - 1] < best) best = m[i][j - 1];
      m[i][j] = best + cost;
    }
  }
  return m;
}

window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "nlp-token",
  topic: "nlp",
  order: 1, prio: 6,
  title: "From raw text to tokens",
  steps: [
    {
      title: "Four moves from characters to integers",
      body: "<p><b>Situation:</b> a network can only multiply numbers, so <code>“Studies! NLP is fun.”</code> has to become integers before training step one. Four moves do it, and each one costs something different.</p><ul><li><b>Normalise</b> — lowercase, drop punctuation, squeeze spaces: <b>20 characters → 18</b>. Reason: <code>Studies</code> and <code>studies</code> must not become two separate words.</li><li><b>Segment</b> — pick the boundaries: <b>18 characters → 4 words</b>, one sentence. English only needs its spaces; Chinese and Thai need this step to find word edges itself.</li><li><b>Tokenise</b> — apply one fixed rule and add markers: <b>4 words → 6 tokens</b> (<code>[CLS] studies nlp is fun [SEP]</code>).</li><li><b>Map to ids</b> — look each token up in the 30,522-row table: <b>6 tokens → 6 integers</b> (101, 5122, 3301, 2003, 2568, 102).</li></ul><p>Failure mode: any word missing from that table becomes the same <code>[UNK]</code> id, so two different unknown words reach the model looking identical.</p>",
      init: function(){ return {stage:0}; },
      actions: [ {label:"Advance one stage", run:function(st){ st.stage = ((st.stage || 0) + 1) % 4; }} ],
      draw: function(v, st){
        var stage = st.stage || 0;
        var names = ["normalise", "segment", "tokenise", "map to ids"];
        var ga    = ["20 chars", "18 chars", "4 words", "6 tokens"];
        var gb    = ["→ 18", "→ 4 words", "→ 6 tokens", "→ 6 ids"];
        var xs = [14, 112, 210, 308], w = 78, i, s = "";
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="14" y="32" font-size="10" fill="#334155">input: “Studies! NLP is fun.”  —  20 characters</text>';
        for (i = 0; i < 4; i++){
          var on = (i === stage);
          s += '<rect x="' + xs[i] + '" y="64" width="' + w + '" height="84" rx="8" fill="' + (on ? "#0f766e" : "#ffffff") + '" stroke="' + (on ? "#0f766e" : "#cbd5e1") + '"/>';
          s += '<text x="' + (xs[i] + w / 2) + '" y="88" font-size="11" text-anchor="middle" font-weight="700" fill="' + (on ? "#ffffff" : "#94a3b8") + '">' + (i + 1) + '</text>';
          s += '<text x="' + (xs[i] + w / 2) + '" y="106" font-size="9.5" text-anchor="middle" fill="' + (on ? "#ffffff" : "#334155") + '">' + names[i] + '</text>';
          s += '<text x="' + (xs[i] + w / 2) + '" y="128" font-size="8" text-anchor="middle" fill="' + (on ? "#ccfbf1" : "#94a3b8") + '">' + ga[i] + '</text>';
          s += '<text x="' + (xs[i] + w / 2) + '" y="140" font-size="8" text-anchor="middle" fill="' + (on ? "#ccfbf1" : "#94a3b8") + '">' + gb[i] + '</text>';
        }
        for (i = 0; i < 3; i++){
          var ax = xs[i] + w;
          s += '<line x1="' + (ax + 2) + '" y1="106" x2="' + (ax + 15) + '" y2="106" stroke="#94a3b8" stroke-width="2"/>';
          s += '<path d="M' + (ax + 13) + ' 101 L' + (ax + 20) + ' 106 L' + (ax + 13) + ' 111 Z" fill="#94a3b8"/>';
        }
        var tex = ["studies nlp is fun", "[studies] [nlp] [is] [fun]", "[CLS] studies nlp is fun [SEP]", "101 5122 3301 2003 2568 102"];
        var line = ["18 characters, 1 sentence — 3 punctuation marks gone", "4 word boundaries, all of them found at spaces", "6 tokens — 2 of the 6 are bookkeeping markers", "6 integers, each inside 0…30521"];
        s += '<rect x="14" y="160" width="372" height="62" rx="8" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="24" y="178" font-size="9.5" fill="#0f766e">after move ' + (stage + 1) + ' — ' + names[stage] + '</text>';
        s += '<text x="24" y="198" font-size="11" fill="#0f172a">' + tex[stage] + '</text>';
        s += '<text x="24" y="214" font-size="8" fill="#64748b">' + line[stage] + '</text>';
        s += '</svg>';
        return s;
      },
      note: function(v, st){
        var stage = st.stage || 0;
        var names = ["normalise", "segment", "tokenise", "map to ids"];
        var tips = ["20 characters in, 18 out: 2 capitals lowered, 2 punctuation marks dropped.",
                    "18 characters become 4 words — 3 spaces decide almost everything in English. In Chinese, no space exists, so a model must propose the boundaries.",
                    "4 words become 6 tokens: 33% of what the model reads is markers, not content.",
                    "The vocabulary has 30,522 usable rows, so every id must land in 0…30521 — one token outside that range is a crash, not a wrong answer."];
        return "<b>move " + (stage + 1) + " / 4 — " + names[stage] + ".</b> " + tips[stage];
      }
    },
    {
      title: "Stemming vs lemmatisation",
      body: "<p><b>Situation:</b> you are indexing web pages and a user searches <code>study</code>, while the page says <code>studies</code>. If those are two index keys, the page is never retrieved. Both fixes below flatten the word to one key, at very different prices.</p><ul><li><b>Stemming</b> — chop suffixes with hand-written rules, one pass, no dictionary. <code>studies</code> → <b>studi</b>. Price: a few string tests per word, and the four surface forms (study, studies, studied, studying) collapse to <b>1 key instead of 4</b>.</li><li><b>Lemmatisation</b> — tag the part of speech, then look the form up in a lexicon. <code>studies</code> → <b>study</b>. Price: one POS tagger plus one dictionary lookup for every word you index.</li></ul><p>Failure modes, concretely: the stemmer emits <b>studi</b>, which is in no dictionary, and it also fuses <code>universe</code> with <code>universal</code> into <code>univers</code>. The lemmatiser fails quietly instead — tag <code>sawing</code> as NOUN and it returns <b>sawing</b> unchanged; tag it VERB and it returns <b>saw</b>.</p>",
      draw: function(){
        var s = "";
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="100" y="30" font-size="10.5" text-anchor="middle" fill="#b45309" font-weight="700">Stemming — scissors</text>';
        s += '<text x="300" y="30" font-size="10.5" text-anchor="middle" fill="#0f766e" font-weight="700">Lemmatisation — dictionary</text>';
        s += '<line x1="200" y1="40" x2="200" y2="196" stroke="#e2e8f0" stroke-dasharray="4 4"/>';
        s += '<rect x="30" y="44" width="140" height="30" rx="7" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="100" y="64" font-size="13" text-anchor="middle" fill="#0f172a">studies</text>';
        s += '<rect x="230" y="44" width="140" height="30" rx="7" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="300" y="64" font-size="13" text-anchor="middle" fill="#0f172a">studies</text>';
        s += '<line x1="100" y1="78" x2="100" y2="94" stroke="#94a3b8" stroke-width="2"/>';
        s += '<path d="M95 92 L100 100 L105 92 Z" fill="#94a3b8"/>';
        s += '<line x1="300" y1="78" x2="300" y2="94" stroke="#94a3b8" stroke-width="2"/>';
        s += '<path d="M295 92 L300 100 L305 92 Z" fill="#94a3b8"/>';
        s += '<text x="100" y="114" font-size="8.5" text-anchor="middle" fill="#b45309">rule: cut “-ies” / “-es”</text>';
        s += '<text x="100" y="126" font-size="8.5" text-anchor="middle" fill="#b45309">0 dictionary lookups</text>';
        s += '<text x="300" y="114" font-size="8.5" text-anchor="middle" fill="#0f766e">POS = VERB, 3rd pers. sing.</text>';
        s += '<text x="300" y="126" font-size="8.5" text-anchor="middle" fill="#0f766e">+ 1 lexicon lookup</text>';
        s += '<rect x="45" y="138" width="110" height="30" rx="7" fill="#fef3c7" stroke="#b45309"/>';
        s += '<text x="100" y="158" font-size="13" text-anchor="middle" fill="#b45309" font-weight="700">studi</text>';
        s += '<rect x="245" y="138" width="110" height="30" rx="7" fill="#ccfbf1" stroke="#0f766e"/>';
        s += '<text x="300" y="158" font-size="13" text-anchor="middle" fill="#0f766e" font-weight="700">study</text>';
        s += '<text x="100" y="186" font-size="8" text-anchor="middle" fill="#94a3b8">2 of 7 letters kept away — not a word</text>';
        s += '<text x="300" y="186" font-size="8" text-anchor="middle" fill="#94a3b8">a real word — but costs a tag + a lookup</text>';
        s += '<rect x="30" y="200" width="340" height="30" rx="7" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="40" y="219" font-size="8.5" fill="#334155">Both strip inflections; only the lemmatiser returns a real word.</text>';
        s += '</svg>';
        return s;
      },
      note: function(){
        return "<b>Price check:</b> the stemmer runs ~50 string comparisons per word and never asks a dictionary; the lemmatiser needs a tagger plus ~150k lexicon entries. <b>Hook:</b> scissors vs dictionary. <b>Exam trap:</b> quoting <code>studi</code> as a lemma — a lemma must be a dictionary word.";
      }
    },
    {
      title: "BPE: characters merged by frequency",
      body: "<p><b>Situation:</b> your vocabulary is capped at 30,522 rows, and users type <code>unbelievably</code> and <code>loweest</code>. A fixed word list sends both to one <code>[UNK]</code> id; <b>byte-pair encoding</b> learns the list from data instead, so a rare word is spelled out of common fragments.</p><p>Corpus: <code>low</code> (count 5), <code>lower</code> (count 2).</p><ul><li><b>Start</b> — split both words into characters: <code>l o w e r</code> and <code>l o w</code>, ids 0–4.</li><li><b>Count</b> — for every adjacent pair, add the frequency of the word it sits in: <code>l+o</code> scores 5 + 2 = <b>7</b>, and so does <code>o+w</code>, so the tie goes to the leftmost pair.</li><li><b>Merge</b> — join the winner into one new piece (<code>lo</code>, id 5) and rewrite both words with it.</li><li><b>Repeat</b> — 4 merges take <code>lower</code> from 5 tokens to 1; vocabulary = 5 characters + 4 merges = <b>9 pieces</b>.</li></ul><p>Failure mode: pieces are counting artifacts, not words — merge 3 emits <code>lowe</code> — and a rare name still splits into 8–10 tokens, costing 10 embedding lookups instead of 1.</p>",
      init: function(){ return {k:0}; },
      actions: [
        {label:"Merge most frequent pair", run:function(st){ st.k = Math.min((st.k || 0) + 1, 4); }},
        {label:"Reset vocabulary", run:function(st){ st.k = 0; }}
      ],
      draw: function(v, st){
        var k = st.k || 0;
        var sim = nlpBpe(k);
        var s = "", i;
        var chars = ["l", "o", "w", "e", "r"];
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        var rows = [
          {label:"“lower” (freq 2)", y:22, pieces:sim.seg[0]},
          {label:"“low” (freq 5)", y:76, pieces:sim.seg[1]}
        ];
        for (var r = 0; r < rows.length; r++){
          s += '<text x="16" y="' + rows[r].y + '" font-size="9" fill="#64748b">' + rows[r].label + '</text>';
          var x = 16;
          for (i = 0; i < rows[r].pieces.length; i++){
            var p = rows[r].pieces[i];
            var w = 18 + 7 * p.length;
            var isChar = p.length === 1;
            s += '<rect x="' + x + '" y="' + (rows[r].y + 8) + '" width="' + w + '" height="28" rx="6" fill="' + (isChar ? "#ffffff" : "#0f766e") + '" stroke="' + (isChar ? "#cbd5e1" : "#0f766e") + '"/>';
            s += '<text x="' + (x + w / 2) + '" y="' + (rows[r].y + 27) + '" font-size="12" text-anchor="middle" fill="' + (isChar ? "#0f172a" : "#ffffff") + '">' + p + '</text>';
            x += w + 5;
          }
        }
        s += '<line x1="16" y1="126" x2="384" y2="126" stroke="#e2e8f0"/>';
        var head, detail, top = sim.cands.length ? sim.cands[0] : null;
        if (top){
          head = 'next merge: “' + top.a + '” + “' + top.b + '” → “' + (top.a + top.b) + '”   (' + top.n + '× in 2 words)';
          var parts = [];
          for (i = 0; i < sim.cands.length && i < 4; i++) parts.push(sim.cands[i].a + '+' + sim.cands[i].b + ' ' + sim.cands[i].n);
          detail = 'pair counts: ' + parts.join(' · ');
          if (sim.cands.length > 1 && sim.cands[1].n === top.n) detail += '   (tie → leftmost)';
        } else {
          head = 'nothing left to merge — every word is one token';
          detail = 'stop: vocab = 5 characters + ' + sim.merges.length + ' merges';
        }
        s += '<text x="16" y="146" font-size="10" fill="#0f766e">' + head + '</text>';
        s += '<text x="16" y="162" font-size="8" fill="#64748b">' + detail + '</text>';
        var lastMerge = k > 0
          ? 'merge ' + k + ':  “' + sim.merges[k - 1].a + '” + “' + sim.merges[k - 1].b + '”  (' + sim.merges[k - 1].n + '×)  →  new piece “' + sim.merges[k - 1].piece + '”  gets id ' + (4 + k)
          : 'no merge yet: the vocabulary is only the 5 characters, ids 0–4';
        s += '<text x="16" y="186" font-size="8.5" fill="#0f172a">' + lastMerge + '</text>';
        var vocab = "";
        for (i = 0; i < chars.length; i++) vocab += chars[i] + "(" + i + ") ";
        for (i = 0; i < sim.merges.length; i++) vocab += sim.merges[i].piece + "(" + (5 + i) + ") ";
        s += '<text x="16" y="208" font-size="9" fill="#334155">vocab: ' + vocab + '</text>';
        s += '<text x="16" y="228" font-size="8" fill="#94a3b8">vocab size = 5 + ' + sim.merges.length + ' = ' + (5 + sim.merges.length) + ' pieces; “lower” = ' + sim.seg[0].length + ' token(s)</text>';
        s += '</svg>';
        return s;
      },
      note: function(v, st){
        var k = st.k || 0;
        var sim = nlpBpe(k);
        if (!sim.merges.length) return "<b>k = 0, vocab = 5 pieces.</b> “lower” is still 5 tokens. Pair “l”+“o” scores 5 (low) + 2 (lower) = 7, exactly tied with “o”+“w” = 7 — the corpus cannot decide, so we take the leftmost.";
        var last = sim.merges[sim.merges.length - 1];
        var out = "<b>k = " + k + ", vocab = " + (5 + k) + " pieces.</b> “" + last.piece + "” gets id " + (4 + k) + " after scoring " + last.n + " of the 7 word-occurrences. “lower” is now " + sim.seg[0].length + " token(s) instead of 5.";
        if (k >= 4) out += " <b>Scale check:</b> GPT-2 reaches its 50,257-row vocabulary with about 50,000 of these merges.";
        return out;
      }
    },
    {
      title: "Edit distance as a tool",
      body: "<p><b>Situation:</b> a user types <code>cut</code> into search. Did they mean <code>cat</code>, <code>cot</code> or <code>cute</code>? You need one number per candidate — the fewest edits that turn one string into the other. That number is the filter a spell checker runs before it ranks anything.</p><p>Fill a table of (len+1) × (len+1) cells, top-left to bottom-right. Each cell pays 0 or 1 and takes the cheapest of three moves:</p><ul><li><b>Substitute</b> — copy the diagonal cell, then +1 if the letters differ.</li><li><b>Delete</b> — copy the cell above, then +1.</li><li><b>Insert</b> — copy the cell on the left, then +1.</li></ul><p>Cost for <code>cat</code> vs <code>cut</code>: 16 cells, 9 of them computed with 3 comparisons each = <b>27 comparisons</b>; two 20-letter words need 441 cells. The checker's decision rule: <b>d ≤ 2 → offer the candidate</b>.</p>",
      init: function(){ return {n:0}; },
      actions: [
        {label:"Reveal next cell", run:function(st){ st.n = Math.min((st.n || 0) + 1, 9); }},
        {label:"Clear table", run:function(st){ st.n = 0; }}
      ],
      draw: function(v, st){
        var S = "cat", T = "cut";
        var m = nlpLev(S, T);
        var n = st.n || 0;
        var order = [], i, j;
        for (i = 1; i <= 3; i++) for (j = 1; j <= 3; j++) order.push([i, j]);
        var last = n > 0 ? order[n - 1] : null;
        var done = (n === 9);
        var CX = function(j){ return 124 + j * 40; };
        var CY = function(i){ return 68 + i * 30; };
        var s = "";
        s += '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="16" y="26" font-size="9.5" fill="#334155">typed “cut” — score every candidate: rows = “cat”, cols = “cut”</text>';
        for (j = 1; j <= 3; j++){
          s += '<rect x="' + CX(j) + '" y="42" width="40" height="24" fill="#e2e8f0"/>';
          s += '<text x="' + (CX(j) + 20) + '" y="59" font-size="12" text-anchor="middle" font-weight="700" fill="#0f766e">' + T.charAt(j - 1) + '</text>';
        }
        for (i = 1; i <= 3; i++){
          s += '<rect x="96" y="' + CY(i) + '" width="26" height="30" fill="#e2e8f0"/>';
          s += '<text x="109" y="' + (CY(i) + 20) + '" font-size="12" text-anchor="middle" font-weight="700" fill="#0f766e">' + S.charAt(i - 1) + '</text>';
        }
        s += '<text x="14" y="58" font-size="8.5" fill="#94a3b8">cand.</text>';
        s += '<text x="14" y="140" font-size="8.5" fill="#94a3b8">typed</text>';
        for (i = 0; i <= 3; i++){
          for (j = 0; j <= 3; j++){
            var idx = (i - 1) * 3 + (j - 1);
            var reveal = (i === 0 || j === 0) ? true : (idx < n);
            var isLast = last && last[0] === i && last[1] === j;
            var isFinal = (i === 3 && j === 3 && done);
            var fill = (i === 0 || j === 0) ? "#f1f5f9" : (isLast ? "#0f766e" : (reveal ? "#ffffff" : "#eef2f7"));
            var txt  = (i === 0 || j === 0) ? "#64748b" : (isLast ? "#ffffff" : (reveal ? "#0f766e" : "#94a3b8"));
            var strk = isFinal ? "#b45309" : "#cbd5e1";
            var wid  = isFinal ? 2 : 1;
            s += '<rect x="' + CX(j) + '" y="' + CY(i) + '" width="40" height="30" fill="' + fill + '" stroke="' + strk + '" stroke-width="' + wid + '"/>';
            s += '<text x="' + (CX(j) + 20) + '" y="' + (CY(i) + 20) + '" font-size="' + (isFinal ? 14 : 11) + '" text-anchor="middle" fill="' + txt + '"' + (isFinal ? ' font-weight="700"' : '') + '>' + (reveal ? m[i][j] : "?") + '</text>';
          }
        }
        s += '<text x="298" y="80" font-size="8.5" fill="#0f766e">each cell =</text>';
        s += '<text x="298" y="94" font-size="8" fill="#64748b">min(diag,</text>';
        s += '<text x="298" y="106" font-size="8" fill="#64748b">above, left)</text>';
        s += '<text x="298" y="118" font-size="8" fill="#64748b">+ 0 or 1</text>';
        s += '<rect x="296" y="132" width="92" height="42" rx="6" fill="#ffffff" stroke="#cbd5e1"/>';
        s += '<text x="342" y="148" font-size="8" text-anchor="middle" fill="#64748b">typo budget</text>';
        s += '<text x="342" y="164" font-size="9.5" text-anchor="middle" fill="#b45309" font-weight="700">d ≤ 2 → offer</text>';
        s += '<text x="16" y="206" font-size="10" fill="#0f172a">cells filled: ' + n + ' / 9' + (done ? '   ·   distance = ' + m[3][3] : '') + '</text>';
        s += '<text x="16" y="224" font-size="8" fill="' + (done ? "#b45309" : "#64748b") + '">' + (done ? '1 keystroke apart → inside the budget → “cat” is offered' : 'green = the cell just computed; “?” = a cell you have not paid for yet') + '</text>';
        s += '</svg>';
        return s;
      },
      note: function(v, st){
        var S = "cat", T = "cut";
        var m = nlpLev(S, T);
        var n = st.n || 0;
        if (!n) return "<b>d[0][0] = 0.</b> Row 0 and column 0 cost 1,2,3 — turning “cat” into the empty string costs 3 deletions. Press the button: the first paid cell is d[1][1], the cost of “c” vs “c”.";
        var order = [], i, j;
        for (i = 1; i <= 3; i++) for (j = 1; j <= 3; j++) order.push([i, j]);
        var c = order[n - 1];
        i = c[0]; j = c[1];
        var same = S.charAt(i - 1) === T.charAt(j - 1);
        var head = "<b>d[" + i + "][" + j + "] = " + m[i][j] + "</b>";
        if (same) return head + " — “" + S.charAt(i - 1) + "” = “" + T.charAt(j - 1) + "”, so this edit is free: copy the diagonal, d[" + (i - 1) + "][" + (j - 1) + "] = " + m[i - 1][j - 1] + ".";
        var body = " = min(diag d[" + (i - 1) + "][" + (j - 1) + "] = " + m[i - 1][j - 1] + ", above d[" + (i - 1) + "][" + j + "] = " + m[i - 1][j] + ", left d[" + i + "][" + (j - 1) + "] = " + m[i][j - 1] + ") + 1";
        if (n === 9) return head + body + ". Distance = 1, i.e. one keystroke — the checker pays 9 cells × 3 comparisons = 27 comparisons and offers “cat”.";
        return head + body + ".";
      },
      q: "Same rules, same typed word “cut”. The checker must score the candidate “cats”. What is d(“cats”, “cut”)?",
      options: ["1 — one insertion of “s” at the end", "2 — substitute u → a, then insert “s”", "3 — one delete, one substitute, one insert"],
      answer: 1,
      why: "Align c-u-t with c-a-t-s: “c” and “t” match for free, the u vs a mismatch is one substitution, and the extra “s” is one insertion, so d = 2 — still inside the budget of 2, so it would be offered. Option 1 is the careless slip: it forgets that u ≠ a. The DP pays 3 comparisons per cell, so 4 × 5 = 20 cells settle it."
    }
  ]
});
