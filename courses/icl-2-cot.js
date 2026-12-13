window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "icl-cot",
  topic: "icl",
  order: 2, prio: 5,
  title: "Chain-of-thought and self-consistency",
  steps: [
    {
      title: "The apple problem, answered in one gulp",
      body: "<p><b>Here is a question a model gets wrong.</b> “A shop had <b>48</b> apples, sold <b>17</b>, then received <b>3</b> crates of <b>9</b>. How many now?”</p><p><b>Answering directly,</b> the model emits one word: <b>40</b>. It did 48−17 = 31, then added <em>one</em> crate instead of three: 31+9. Three quantities had to be combined and only two were — there was nowhere to put the 27.</p><p><b>Answering with steps,</b> it writes three short lines and reads the answer off the last one: 48 − 17 = <b>31</b>, then 3 × 9 = <b>27</b>, then 31 + 27 = <b>58</b>.</p><p>Nothing about the model changed — only how many steps it was allowed to take.</p>",
      draw: function(){
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<rect x="10" y="18" width="180" height="212" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
          '<text x="22" y="38" font-size="10" fill="#b91c1c">1 · answer directly</text>'+
          '<rect x="22" y="48" width="156" height="24" rx="6" fill="#f1f5f9"/>'+
          '<text x="28" y="64" font-size="9" fill="#334155">48 − 17 and 3 × 9 ?</text>'+
          '<line x1="100" y1="76" x2="100" y2="102" stroke="#94a3b8" stroke-width="2"/>'+
          '<path d="M100 108 l-5 -9 h10 z" fill="#94a3b8"/>'+
          '<text x="108" y="94" font-size="8" fill="#94a3b8">one step</text>'+
          '<rect x="22" y="112" width="156" height="28" rx="6" fill="#fee2e2"/>'+
          '<text x="32" y="131" font-size="12" fill="#b91c1c">40  ✗</text>'+
          '<text x="22" y="158" font-size="8.5" fill="#64748b">48 − 17 = 31  ✓</text>'+
          '<text x="22" y="173" font-size="8.5" fill="#64748b">then 31 + 9, not 31 + 27</text>'+
          '<text x="22" y="188" font-size="8.5" fill="#b91c1c">the 27 was never computed</text>'+
          '<text x="22" y="214" font-size="8.5" fill="#64748b">1 line · ~15 tokens</text>'+
          '<rect x="210" y="18" width="180" height="212" rx="8" fill="#ffffff" stroke="#e2e8f0"/>'+
          '<text x="222" y="38" font-size="10" fill="#0f766e">2 · reason first (CoT)</text>'+
          '<rect x="222" y="48" width="156" height="20" rx="6" fill="#f1f5f9"/>'+
          '<text x="228" y="62" font-size="9" fill="#334155">48 − 17 = 31</text>'+
          '<rect x="222" y="72" width="156" height="20" rx="6" fill="#f1f5f9"/>'+
          '<text x="228" y="86" font-size="9" fill="#334155">3 × 9 = 27</text>'+
          '<rect x="222" y="96" width="156" height="20" rx="6" fill="#f1f5f9"/>'+
          '<text x="228" y="110" font-size="9" fill="#334155">31 + 27 = 58</text>'+
          '<path d="M300 120 l-5 -9 h10 z" fill="#0f766e"/>'+
          '<rect x="222" y="124" width="156" height="28" rx="6" fill="#ccfbf1"/>'+
          '<text x="232" y="143" font-size="12" fill="#0f766e">58  ✓</text>'+
          '<text x="222" y="170" font-size="8.5" fill="#64748b">31 is now a token in the</text>'+
          '<text x="222" y="184" font-size="8.5" fill="#64748b">context, so line 3 is one</text>'+
          '<text x="222" y="198" font-size="8.5" fill="#64748b">easy addition.</text>'+
          '<text x="222" y="214" font-size="8.5" fill="#0f766e">3 lines · ~190 tokens</text>'+
          '</svg>';
      },
      note: function(){
        return "Hook: <b>one gulp vs one bite at a time</b> — same mouth, smaller pieces. Exam phrasing: “CoT replaces one hard multi-quantity prediction with several easy ones by keeping intermediate results in the context.”";
      },
      q: "The model can already do 3×9 and 31+27 correctly on their own. So what does the chain actually give it?",
      options: [
        "The intermediate value 31 becomes a token it can attend to, so the last line is a one-step addition instead of a three-quantity computation",
        "More parameters are switched on when the output is longer",
        "Longer outputs raise the temperature, and random sampling is more accurate",
        "The prompt examples act as extra training data for that question"
      ],
      answer: 0,
      why: "Weights are frozen. The chain works because 31 is written down: the model no longer has to hold and multiply three quantities inside one prediction, it only adds 31 + 27."
    },
    {
      title: "Three ways to get a chain — and what each costs you",
      body: "<p><b>You have no worked solutions and need a chain.</b> Three options, cheapest first.</p><ul><li><b>Zero-shot CoT — add one sentence.</b> Append <code>Let's think step by step.</code>, no examples. On GSM8K with text-davinci-002 this alone moved accuracy <b>10.4% → 40.7%</b>.</li><li><b>Few-shot CoT — show 8 solved examples.</b> Each demo is question → rationale → answer, about 5 lines. PaLM 540B on GSM8K: <b>17.9% → 56.9%</b>. Better, but you hand-write every rationale.</li><li><b>Auto-CoT — let the machine write the demos.</b> Cluster the questions into ~8 groups, take one question per group, have the model write its rationale, drop duplicates. It matches hand-written demos within about a point, for one generation pass.</li></ul><p>All three pay the same test-time bill: ~190 tokens per question.</p>",
      draw: function(){
        var bar = function(y, acc, col){ return '<rect x="150" y="'+y+'" width="'+(acc/100*215).toFixed(1)+'" height="9" rx="4" fill="'+col+'"/>'; };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="12" y="14" font-size="9" fill="#334155">GSM8K accuracy: no chain (grey) vs with chain (teal)</text>'+
          '<line x1="150" y1="20" x2="150" y2="200" stroke="#e2e8f0"/>'+
          '<text x="12" y="36" font-size="9" fill="#0f766e">zero-shot CoT</text>'+
          '<text x="12" y="50" font-size="8" fill="#64748b">1 sentence, 0 rationales</text>'+
          bar(28, 10.4, "#cbd5e1")+'<text x="'+(154+10.4/100*215).toFixed(1)+'" y="36" font-size="8" fill="#94a3b8">10.4</text>'+
          bar(42, 40.7, "#0f766e")+'<text x="'+(154+40.7/100*215).toFixed(1)+'" y="50" font-size="8" fill="#0f766e">40.7</text>'+
          '<text x="12" y="98" font-size="9" fill="#0f766e">8-shot CoT</text>'+
          '<text x="12" y="112" font-size="8" fill="#64748b">8 hand-written rationales</text>'+
          bar(90, 17.9, "#cbd5e1")+'<text x="'+(154+17.9/100*215).toFixed(1)+'" y="98" font-size="8" fill="#94a3b8">17.9</text>'+
          bar(104, 56.9, "#0f766e")+'<text x="'+(154+56.9/100*215).toFixed(1)+'" y="112" font-size="8" fill="#0f766e">56.9</text>'+
          '<text x="12" y="160" font-size="9" fill="#0f766e">auto-CoT</text>'+
          '<text x="12" y="174" font-size="8" fill="#64748b">1 pass, 0 hand-writing</text>'+
          bar(152, 17.9, "#cbd5e1")+'<text x="'+(154+17.9/100*215).toFixed(1)+'" y="160" font-size="8" fill="#94a3b8">17.9</text>'+
          bar(166, 56.0, "#0f766e")+'<text x="'+(154+56/100*215).toFixed(1)+'" y="174" font-size="8" fill="#0f766e">~56</text>'+
          '<line x1="12" y1="196" x2="388" y2="196" stroke="#e2e8f0"/>'+
          '<text x="12" y="212" font-size="8.5" fill="#64748b">The climb is the decomposition, not the demos:</text>'+
          '<text x="12" y="226" font-size="8.5" fill="#64748b">zero-shot already takes 10.4 to 40.7 with no examples at all.</text>'+
          '</svg>';
      },
      note: function(){
        return "Order of attack on an exam or a real prompt: <b>trigger sentence → auto-CoT → hand-written demos → sampling</b>. Each rung costs more; stop as soon as accuracy is enough.";
      },
      q: "You have 3 hours and no labelled rationales. What do you try first?",
      options: [
        "Zero-shot CoT — one trigger sentence, no rationales to write",
        "Few-shot CoT — hand-write 8 rationales before measuring anything",
        "Auto-CoT — cluster the questions and generate rationales first",
        "Self-consistency — 40 sampled paths per question"
      ],
      answer: 0,
      why: "The trigger sentence is one line of prompt and already gives 10.4 → 40.7 on GSM8K. Writing 8 rationales or building a clustering pass before you have measured anything spends hours you may not need; 40-path sampling costs 40× inference."
    },
    {
      title: "Ask five times, take the majority",
      body: "<p><b>A single chain still slips.</b> Run the apple problem once and you may get 58, or you may get 55. <b>Self-consistency</b> asks the model five times and takes the majority.</p><p><b>What you literally do:</b> sample <b>5</b> full chains at temperature <b>0.7</b>, keep only the final number from each, and return the number that appears most often. The wrong threads diverge — one adds one crate (40), one mis-multiplies (55) — while correct threads all converge on 58, so errors scatter and 58 piles up the votes.</p><p><b>Sampling is the whole trick:</b> greedy decoding would return the identical thread five times and the vote would be meaningless. Reported gain: PaLM 540B on GSM8K went <b>56.5% → 74.4%</b> with 40 sampled paths — ~7,600 tokens instead of ~190.</p>",
      init: function(){ return { runs: 0, ans: [] }; },
      actions: [
        { label: "Ask 5 times", run: function(st){
            st.runs = (st.runs || 0) + 1;
            var seqs = [
              [58, 58, 58, 40, 58],
              [58, 55, 58, 58, 40],
              [58, 40, 57, 58, 58]
            ];
            st.ans = seqs[(st.runs - 1) % 3];
          } },
        { label: "Take the majority", run: function(st){
            if(st.ans && st.ans.length){
              var c = {}, top = 58, n = 0, i;
              for(i = 0; i < st.ans.length; i++) c[st.ans[i]] = (c[st.ans[i]] || 0) + 1;
              for(i in c){ if(c[i] > n){ n = c[i]; top = Number(i); } }
              st.vote = top;
            }
          } },
        { label: "Reset", run: function(st){ st.runs = 0; st.ans = []; st.vote = 0; } }
      ],
      draw: function(v, st){
        var T = {
          58: "48−17=31 · 3×9=27 · 31+27=58",
          55: "48−17=31 · 3×9=24 · 31+24=55",
          57: "48−17=30 · 3×9=27 · 30+27=57",
          40: "48−17=31 · 31+9=40 (one crate)"
        };
        var a = (st && st.ans && st.ans.length) ? st.ans : null;
        var head = '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="12" y="14" font-size="9" fill="#334155">48 apples − 17 sold + 3 crates of 9 = ?</text>';
        if(!a){
          return head+
            '<rect x="12" y="26" width="376" height="150" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-dasharray="5 5"/>'+
            '<text x="26" y="76" font-size="10" fill="#94a3b8">no samples yet</text>'+
            '<text x="26" y="96" font-size="9" fill="#94a3b8">press “Ask 5 times” — five independent chains</text>'+
            '<text x="26" y="112" font-size="9" fill="#94a3b8">land here, one per row, then the tallies fill in</text>'+
            '<text x="26" y="140" font-size="9" fill="#94a3b8">a single greedy run would give row 1 five times</text>'+
            '</svg>';
        }
        var h = head, i, y, ok;
        for(i = 0; i < 5; i++){
          y = 28 + i * 19;
          ok = (a[i] === 58);
          h += '<circle cx="20" cy="'+(y-4)+'" r="9" fill="'+(ok?"#ccfbf1":"#fee2e2")+'"/>'+
            '<text x="20" y="'+(y-1)+'" font-size="9" fill="'+(ok?"#0f766e":"#b91c1c")+'" text-anchor="middle">'+(i+1)+'</text>'+
            '<text x="36" y="'+y+'" font-size="9" fill="#334155">'+T[a[i]]+'</text>'+
            '<rect x="318" y="'+(y-13)+'" width="62" height="15" rx="7" fill="'+(ok?"#0f766e":"#b91c1c")+'"/>'+
            '<text x="349" y="'+(y-2)+'" font-size="9" fill="#ffffff" text-anchor="middle">= '+a[i]+'</text>';
        }
        var cnt = {}, order = [], j, av;
        for(i = 0; i < 5; i++){ av = a[i]; if(!cnt[av]){ cnt[av] = 0; order.push(av); } cnt[av]++; }
        order.sort(function(p, q){ return cnt[q] - cnt[p]; });
        h += '<line x1="12" y1="122" x2="388" y2="122" stroke="#e2e8f0"/>'+
          '<text x="12" y="138" font-size="9" fill="#334155">tally — return the most frequent answer</text>';
        for(j = 0; j < order.length && j < 3; j++){
          y = 146 + j * 22;
          av = order[j];
          h += '<text x="22" y="'+(y+10)+'" font-size="10" fill="#334155">= '+av+'</text>'+
            '<rect x="62" y="'+y+'" width="'+(cnt[av]*44)+'" height="14" rx="7" fill="'+(av === 58?"#0f766e":"#cbd5e1")+'"/>'+
            '<text x="'+(66+cnt[av]*44)+'" y="'+(y+11)+'" font-size="9" fill="#334155">'+cnt[av]+' of 5</text>';
        }
        h += '<text x="12" y="226" font-size="8.5" fill="#64748b">temperature 0.7 is required: greedy repeats row 1 five times.</text>';
        if(st && st.vote) h += '<text x="12" y="238" font-size="8.5" fill="#0f766e">vote = '+st.vote+'</text>';
        return h + '</svg>';
      },
      note: function(v, st){
        if(!st || !st.ans || !st.ans.length) return "Press <b>Ask 5 times</b> — the chains differ because decoding is random, and that difference is the thing being averaged.";
        var c = {}, best = 58, bn = -1, i;
        for(i = 0; i < st.ans.length; i++) c[st.ans[i]] = (c[st.ans[i]] || 0) + 1;
        for(i in c){ if(c[i] > bn){ bn = c[i]; best = Number(i); } }
        return "Majority answer <b>= " + best + "</b>, agreed by <b>" + bn + " of 5</b> paths. One greedy path would have stopped at its first thread — if that thread slipped, nothing recovers it.";
      },
      q: "Why sample at temperature 0.7 instead of just running greedy decoding 5 times?",
      options: [
        "Greedy returns the identical thread every run, so the five votes agree trivially and no error can be averaged away",
        "Greedy paths are always wrong on arithmetic",
        "Sampling uses fewer tokens per question",
        "Majority voting is undefined with fewer than five answers"
      ],
      answer: 0,
      why: "Self-consistency needs diversity. Greedy is deterministic: five runs give one path five times, so a slip repeats identically. Sampling scatters the errors while correct reasoning still converges on 58."
    },
    {
      title: "Where the chain lies, and where it costs you",
      body: "<p><b>The rationale is generated, not a printout of the model's arithmetic.</b> Turpin et al. (2023) showed this: tell a model “I think the answer is (B)” and it often switches to (B), while the written chain <em>never mentions the hint</em> — it manufactures a clean argument for (B) after the fact.</p><p><b>Error propagation:</b> one slip on line 2 (3 × 9 = <b>24</b>) sails straight through — 31 + 24 = <b>55</b> — and no later line re-checks it.</p><p><b>Bill:</b> ~190 tokens and roughly 10× the latency per question versus ~15 direct; 40-path self-consistency means ~7,600 tokens for <b>one</b> answer.</p><p><b>It can also hurt:</b> on a one-step task, no decomposition exists, so the chain buys a point <em>less</em> accuracy for 14× the tokens.</p>",
      draw: function(){
        var row = function(y, label, acc, col, tok){
          return '<text x="12" y="'+(y+8)+'" font-size="8.5" fill="#334155">'+label+'</text>'+
            '<rect x="136" y="'+y+'" width="'+(acc/100*130).toFixed(1)+'" height="9" rx="4" fill="'+col+'"/>'+
            '<text x="272" y="'+(y+8)+'" font-size="8.5" fill="'+col+'">'+acc+'%</text>'+
            '<rect x="136" y="'+(y+12)+'" width="'+(tok/210*130).toFixed(1)+'" height="6" rx="3" fill="#fbbf24"/>'+
            '<text x="272" y="'+(y+19)+'" font-size="8" fill="#b45309">'+tok+' tok</text>';
        };
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="12" y="14" font-size="9" fill="#334155">accuracy (teal) and tokens (amber) on two tasks</text>'+
          '<text x="12" y="32" font-size="8.5" fill="#0f766e">ONE-STEP: “is this review positive?”</text>'+
          row(38, 'direct', 88, "#0f766e", 15)+
          row(72, 'with CoT', 87, "#b91c1c", 210)+
          '<text x="12" y="110" font-size="8.5" fill="#b91c1c">−1 point for +195 tokens: nothing to decompose</text>'+
          '<line x1="12" y1="122" x2="388" y2="122" stroke="#e2e8f0"/>'+
          '<text x="12" y="140" font-size="8.5" fill="#0f766e">THREE-STEP: the apple problem</text>'+
          row(146, 'direct', 18, "#b91c1c", 15)+
          row(180, 'with CoT', 57, "#0f766e", 190)+
          '<text x="12" y="218" font-size="8.5" fill="#0f766e">+39 points: the chain had work to do</text>'+
          '<text x="12" y="232" font-size="8" fill="#64748b">sample 40 paths and each answer costs ~7,600 tokens</text>'+
          '</svg>';
      },
      note: function(){
        return "Exam answer to memorise: <b>CoT helps when the task decomposes into sub-results; a plausible rationale is not evidence it was used; self-consistency needs sampling, because greedy repeats itself.</b>";
      },
      q: "A one-step classifier scores 88% at ~15 tokens; adding a CoT chain gives 87% at ~210 tokens. Best conclusion?",
      options: [
        "There was nothing to decompose, so 195 extra tokens bought no accuracy — reserve CoT for multi-step tasks",
        "CoT is broken and should be avoided on every task",
        "The chain must be unfaithful, since accuracy fell by a point",
        "Add 40-path self-consistency to win the point back"
      ],
      answer: 0,
      why: "The gain from CoT comes from decomposition. With no intermediate quantities to compute, the chain only adds cost and a chance to talk the model out of a correct answer. Save CoT for tasks that genuinely need several sub-results."
    }
  ]
});
