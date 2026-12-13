/* Practical topic — feature selection: why, which family, and chi-square. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "practical-filter",
  topic: "practical",
  order: 1, prio: 7,
  title: "Feature selection and chi-square",
  steps: [
    {
      title: "Why drop features at all",
      body: "<p><b>Situation:</b> 200 columns, 50 rows, one binary label. That is 200 weights to solve from 50 equations, so the fit is underdetermined: you can drive training error to <b>0%</b> and still be wrong on <b>40%</b> of unseen rows, because the model learned the rows instead of the pattern.</p><p>So every extra column costs you something: <b>noise</b> enters each weight estimate, <b>overfitting</b> widens the train–test gap, <b>training time</b> grows (a wrapper over 200 columns is thousands of fits), and <b>interpretability</b> dies — nobody can defend 200 weights to a client.</p><p>Drag k and watch validation error turn back up while training keeps falling.</p>",
      sliders: [ {key:"k", label:"number of features k", min:1, max:50, step:1, value:5} ],
      draw: function(v){
        var k = v.k;
        var tr = 25*Math.exp(-k/6)+3;
        var te = tr + 0.15*Math.pow(Math.max(0,k-10),1.5);
        var X = function(j){ return 44 + (j-1)/49*310; };
        var Y = function(e){ return 200 - Math.min(e,45)/45*165; };
        var dt = "", dv = "", j, t1, t2;
        for(j=1;j<=50;j++){
          t1 = 25*Math.exp(-j/6)+3;
          t2 = t1 + 0.15*Math.pow(Math.max(0,j-10),1.5);
          dt += (j===1?"M":"L") + X(j).toFixed(1) + " " + Y(t1).toFixed(1) + " ";
          dv += (j===1?"M":"L") + X(j).toFixed(1) + " " + Y(t2).toFixed(1) + " ";
        }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="44" y1="200" x2="372" y2="200" stroke="#94a3b8"/>'+
          '<line x1="44" y1="200" x2="44" y2="28" stroke="#94a3b8"/>'+
          '<path d="'+dt+'" fill="none" stroke="#94a3b8" stroke-width="2.5"/>'+
          '<path d="'+dv+'" fill="none" stroke="#b45309" stroke-width="2.5"/>'+
          '<line x1="'+X(k).toFixed(1)+'" y1="30" x2="'+X(k).toFixed(1)+'" y2="200" stroke="#0f766e" stroke-dasharray="4 3"/>'+
          '<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(tr).toFixed(1)+'" r="3.5" fill="#64748b"/>'+
          '<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(te).toFixed(1)+'" r="3.5" fill="#b45309"/>'+
          '<text x="46" y="24" font-size="9" fill="#64748b">error (%)</text>'+
          '<text x="286" y="216" font-size="9" fill="#64748b">number of features</text>'+
          '<text x="60" y="44" font-size="9.5" fill="#64748b">training</text>'+
          '<text x="60" y="58" font-size="9.5" fill="#b45309">validation</text>'+
          '<text x="'+(X(k)+4).toFixed(1)+'" y="222" font-size="9" fill="#0f766e">k='+k+'</text>'+
          '</svg>';
      },
      note: function(v){
        var tr = 25*Math.exp(-v.k/6)+3;
        var te = tr + 0.15*Math.pow(Math.max(0,v.k-10),1.5);
        var gap = te - tr;
        return "<b>k = " + v.k + "</b> · training " + tr.toFixed(1) + "% · validation " + te.toFixed(1) +
          "% · gap " + gap.toFixed(1) + " pts. The validation curve bottoms at k ≈ 14 (6.6%); at k = 50 you have as many columns as the 50 rows, and validation sits at 41.0%.";
      },
      q: "Starting from those 200 columns and 50 rows, you append 40 random noise columns and refit. What happens to the two errors?",
      options: ["Both fall — more data is always better", "Training error falls, validation error rises", "Both rise, because the model is confused", "Neither moves — noise carries no signal to fit"],
      answer: 1,
      why: "Noise columns can still be fitted by chance, so the training error drops, while the added variance hurts unseen rows. This train–test gap is the entire argument for selection."
    },
    {
      title: "Filter, wrapper, embedded",
      body: "<p><b>Situation:</b> you have 20 columns, must predict a class, and most columns are useless or duplicates. Which do you keep? Every syllabus method answers this in one of three ways.</p>" +
        "<ul style='margin:6px 0 0 16px;padding:0;font-size:11.5px;line-height:1.55'>" +
        "<li style='margin-bottom:5px'><b>Filter</b> — fit <i>no</i> model. Score each column <b>alone</b> (chi-square, correlation, mutual information) and keep the top ones. Cost: 20 numbers, one pass. Weakness: <b>blind to features that only work together</b> — X and Y each look useless but together predict perfectly.</li>" +
        "<li style='margin-bottom:5px'><b>Wrapper</b> — <i>do</i> train. Add or drop one column at a time (forward selection, RFE), refit each time, keep what improves CV accuracy. Cost: <b>hundreds of fits</b> — that is the slowness. Strength: it sees interactions.</li>" +
        "<li><b>Embedded</b> — selection falls out of one fit. Lasso drives useless weights to exactly zero; a tree only splits on features that win. Cost: <b>one fit</b>. Catch: tied to that model — no \"lasso\" for a neural net.</li>" +
        "</ul>" +
        "<p style='margin-top:6px'><em>Hook: filter = shortlist CVs · wrapper = trial shift · embedded = hire and see who survives probation.</em></p>",
      draw: function () {
        var rows = [
          { n: "Filter",   how: "20 statistics", fits: 20,  tone: "#0f766e", note: "cheap · blind to interactions", w: 118 },
          { n: "Wrapper",  how: "~210 model fits", fits: 210, tone: "#b42318", note: "accurate · painfully slow", w: 192 },
          { n: "Embedded", how: "1 model fit", fits: 1,   tone: "#1d4ed8", note: "cheap · tied to that model", w: 58 }
        ];
        var s = '<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="12" y="18" font-size="10" fill="#64748b">cost of selecting 10 features from 20</text>';
        rows.forEach(function (r, i) {
          var y = 40 + i * 66;
          s += '<text x="12" y="' + (y + 4) + '" font-size="12" font-weight="700" fill="' + r.tone + '">' + r.n + "</text>";
          s += '<rect x="90" y="' + (y - 9) + '" width="192" height="16" rx="8" fill="#e8eef6"/>';
          s += '<rect x="90" y="' + (y - 9) + '" width="' + r.w + '" height="16" rx="8" fill="' + r.tone + '"/>';
          s += '<text x="' + (90 + r.w + 6) + '" y="' + (y + 4) + '" font-size="9" fill="#475467">' + r.how + "</text>";
          s += '<text x="90" y="' + (y + 22) + '" font-size="9" fill="#94a3b8">' + r.note + "</text>";
        });
        s += '<text x="12" y="232" font-size="9" fill="#64748b">one fit is cheap; hundreds of fits is why wrappers are slow</text>';
        s += "</svg>";
        return s;
      },
      q: "The chi-square test scores each feature before any classifier is trained. Which family is it, and what is the main risk?",
      options: ["Wrapper — so it must be refit once per feature", "Embedded — the statistic shrinks weak coefficients", "Filter — it is cheap, but it cannot see feature interactions"],
      answer: 2,
      why: "Chi-square uses only the label and the counts, fits no model, and scores each feature alone — a filter. That independence assumption is exactly why XOR-style interactions slip through."
    },
    {
      title: "Chi-square, cell by cell",
      body: "<p><b>What you literally count:</b> walk down the training rows and ask two yes/no questions per row — is this feature on (1 or 0), and is the label +1 or −1? Each row lands in exactly one of four boxes; a row with feature = 1 and label = −1 adds 1 to <b>B</b>.</p>" +
        "<ul style='margin:6px 0 0 16px;padding:0;font-size:11.5px;line-height:1.5'>" +
        "<li><b>A</b> = feature 1, label +1 · <b>B</b> = feature 1, label −1</li>" +
        "<li><b>C</b> = feature 0, label +1 · <b>D</b> = feature 0, label −1</li>" +
        "</ul>" +
        "<p style='margin-top:6px'>Then one line of arithmetic: χ² = N(AD − BC)² / [(A+B)(C+D)(A+C)(B+D)], with N = A+B+C+D. AD multiplies the two same-side boxes, BC the two crossed boxes — if the feature says nothing about the label they come out equal and χ² = 0.</p>" +
        "<p>Worked case A=30, B=10, C=20, D=40: N = 100, AD − BC = 1200 − 200 = 1000, margins 40·60·50·50 = 6,000,000, so χ² = 100 × 1,000,000 ÷ 6,000,000 = <b>16.67</b> — past the 3.84 cut for df = 1. Drag B and watch it die at B = 60.</p>",
      sliders: [ {key:"B", label:"cell B (feature = 1, label = −1)", min:0, max:60, step:1, value:10} ],
      draw: function(v){
        var A = 30, Bv = v.B, C = 20, D = 40;
        var N = A+Bv+C+D;
        var ad = A*D, bc = Bv*C, diff = ad-bc;
        var den = (A+Bv)*(C+D)*(A+C)*(Bv+D);
        var chi = N*diff*diff/den;
        var w = Math.min(chi,40)/40*170;
        var grp = function(n){
          var s = String(n), o = "", c = 0, i;
          for(i=s.length-1;i>=0;i--){ o = s.charAt(i)+o; c++; if(c%3===0 && i>0) o = ","+o; }
          return o;
        };
        var verdict = chi > 6.63 ? "reject independence (p &lt; 0.01)" : (chi > 3.84 ? "reject independence (p &lt; 0.05)" : "cannot reject independence");
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="106" y="44" font-size="9" fill="#64748b" text-anchor="middle">label +1</text>'+
          '<text x="166" y="44" font-size="9" fill="#64748b" text-anchor="middle">label −1</text>'+
          '<text x="70" y="72" font-size="8.5" fill="#64748b" text-anchor="end">feature = 1</text>'+
          '<text x="70" y="112" font-size="8.5" fill="#64748b" text-anchor="end">feature = 0</text>'+
          '<rect x="76" y="48" width="60" height="40" fill="#ffffff" stroke="#cbd5e1"/>'+
          '<rect x="136" y="48" width="60" height="40" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>'+
          '<rect x="76" y="88" width="60" height="40" fill="#ffffff" stroke="#cbd5e1"/>'+
          '<rect x="136" y="88" width="60" height="40" fill="#ffffff" stroke="#cbd5e1"/>'+
          '<text x="106" y="74" font-size="14" fill="#0f172a" text-anchor="middle">A = '+A+'</text>'+
          '<text x="166" y="74" font-size="14" fill="#b45309" text-anchor="middle">B = '+Bv+'</text>'+
          '<text x="106" y="114" font-size="14" fill="#0f172a" text-anchor="middle">C = '+C+'</text>'+
          '<text x="166" y="114" font-size="14" fill="#0f172a" text-anchor="middle">D = '+D+'</text>'+
          '<text x="76" y="142" font-size="8.5" fill="#b45309">slider moves this cell</text>'+
          '<text x="210" y="46" font-size="10" fill="#334155">χ² statistic, df = 1</text>'+
          '<text x="210" y="76" font-size="24" font-weight="700" fill="#0f766e">'+chi.toFixed(2)+'</text>'+
          '<rect x="210" y="88" width="170" height="11" rx="5" fill="#e2e8f0"/>'+
          '<rect x="210" y="88" width="'+w.toFixed(1)+'" height="11" rx="5" fill="#0f766e"/>'+
          '<line x1="226.3" y1="84" x2="226.3" y2="103" stroke="#b45309" stroke-width="1.5" stroke-dasharray="3 2"/>'+
          '<line x1="238.2" y1="84" x2="238.2" y2="103" stroke="#7c2d12" stroke-width="1.5" stroke-dasharray="3 2"/>'+
          '<text x="210" y="118" font-size="8" fill="#b45309">3.84 = 5% cut</text>'+
          '<text x="268" y="118" font-size="8" fill="#7c2d12">6.63 = 1% cut</text>'+
          '<text x="210" y="136" font-size="9.5" fill="'+(chi>3.84?"#0f766e":"#64748b")+'">'+verdict+'</text>'+
          '<text x="16" y="170" font-size="9.5" fill="#334155">N = 30 + '+Bv+' + 20 + 40 = '+N+'</text>'+
          '<text x="16" y="188" font-size="9.5" fill="#334155">AD − BC = '+ad+' − '+bc+' = '+diff+'</text>'+
          '<text x="16" y="206" font-size="9.5" fill="#334155">(A+B)(C+D)(A+C)(B+D) = '+grp(den)+'</text>'+
          '<text x="16" y="224" font-size="9.5" fill="#0f766e">χ² = '+grp(N)+' × '+grp(diff*diff)+' ÷ '+grp(den)+' = '+chi.toFixed(2)+'</text>'+
          '</svg>';
      },
      note: function(v){
        var A = 30, C = 20, D = 40, Bv = v.B;
        var N = A+Bv+C+D, diff = A*D-Bv*C;
        var chi = N*diff*diff/((A+Bv)*(C+D)*(A+C)*(Bv+D));
        return "<b>B = " + Bv + " → χ² = " + chi.toFixed(2) + "</b>. With A, C, D fixed, independence needs B = A·D/C = 60, giving AD − BC = 0 and χ² = 0. The further B sits from 60, the more evidence of dependence.";
      },
      q: "The table A=30, B=10, C=20, D=40 gives χ² = 16.67. Now double every cell (60, 20, 40, 80) with the same proportions. What is χ²?",
      options: ["Still 16.67 — the proportions did not change", "33.3 — it doubles", "66.7 — it quadruples", "0 — larger tables are more independent"],
      answer: 1,
      why: "(AD−BC)² grows by 2² = 4 and the four margins by 2⁴ = 16, so 4×N over 16×(product) leaves a factor of 2: 200 × 4000² / (80·120·100·100) = 33.3. χ² rewards sample size, which is why df and N matter."
    },
    {
      title: "The proof: why the 2×2 χ² collapses to one formula",
      body: String.raw`<p><b>2024 Q6 (25 marks).</b> Prove that for a 2×2 table,
        <span class="tex" data-tex="\chi^{2}=\dfrac{N(AD-BC)^{2}}{(A+B)(C+D)(A+C)(B+D)}"></span>
        &nbsp;The marks are for the <i>reasoning</i> at each step, so each line below says why it is allowed.</p>

        <p style='background:#f8fafc;border:1px solid #e8eef6;border-radius:8px;padding:7px 9px;margin:6px 0'>
        <b>Notation first.</b> <b>A, B, C, D</b> are the four <i>observed</i> counts in the table
        (A = feature + &amp; class +, B = feature + &amp; class −, C = feature − &amp; class +, D = feature − &amp; class −).
        <b>N</b> is the grand total, so N = A+B+C+D. <b>E<sub>A</sub></b> is the <i>expected</i> count for cell A —
        the count you would see there if the feature and the class were unrelated — and likewise E<sub>B</sub>, E<sub>C</sub>, E<sub>D</sub>.
        Every expected count comes from the margins alone: row total × column total ÷ N.</p>

        <div class="proof">
          <div class="pf-step"><span class="pf-n">1</span><div>
            <div class="pf-t">What independence would predict for cell A</div>
            <span class="tex" data-tex="E_A=N\cdot\dfrac{A+B}{N}\cdot\dfrac{A+C}{N}=\dfrac{(A+B)(A+C)}{N}"></span>
            <div class="pf-why"><b>Why:</b> the two fractions are <i>probabilities</i>. (A+B)/N is the share of rows with the feature; (A+C)/N is the share that are class +. If the two are unrelated, the chance of being both is their product — like two independent coin flips. That product is a probability per case, so the N in front turns it back into a count of cases.</div><div class="pf-why" style="margin-top:3px"><b>With numbers</b> (N=100, A+B=40, A+C=50): 40% of rows have the feature and 50% are class +, so 0.40 × 0.50 = <b>20%</b> of rows should sit in cell A, i.e. 0.20 × 100 = <b>20 cases</b>. The table actually shows A = 30, so ten more than chance — that surplus is the association χ² measures.</div><div class="pf-why" style="margin-top:3px"><b>Another way to feel it:</b> shuffle the class labels across the 100 rows, destroying any real relationship. Cell A would then hold 40% of the 50 class + cases = 20 on average. That is the "expected" table — what you would see in a world where the feature tells you nothing.</div></div></div>

          <div class="pf-step"><span class="pf-n">2</span><div>
            <div class="pf-t">The quantity we must evaluate</div>
            <span class="tex" data-tex="\chi^{2}=\sum_{\text{all 4 cells}}\dfrac{(O-E)^{2}}{E}"></span>
            <div class="pf-why"><b>Why divide by E:</b> a gap of 5 is damning on an expected count of 10 and irrelevant on 1000. Dividing rescales each gap by the size of the cell it sits in.</div></div></div>

          <div class="pf-step"><span class="pf-n">3</span><div>
            <div class="pf-t">Cell A's gap, over a common denominator</div>
            <span class="tex" data-tex="A-E_A=A-\dfrac{(A+B)(A+C)}{N}=\dfrac{AN-(A+B)(A+C)}{N}"></span>
            <div class="pf-why"><b>Why:</b> A is put over N so the two terms can be subtracted. Nothing has been assumed yet.</div></div></div>

          <div class="pf-step"><span class="pf-n">4</span><div>
            <div class="pf-t">Use N = A + B + C + D</div>
            <span class="tex" data-tex="AN=A(A+B+C+D)=A^{2}+AB+AC+AD"></span>
            <span class="tex" data-tex="(A+B)(A+C)=A^{2}+AB+AC+BC"></span>
            <div class="pf-why"><b>Why:</b> both products are expanded in the same four cells, so like terms can cancel. This substitution is the whole trick.</div></div></div>

          <div class="pf-step key"><span class="pf-n">5</span><div>
            <div class="pf-t">Everything cancels except the cross-product difference</div>
            <span class="tex" data-tex="AN-(A+B)(A+C)=(AD+AB+AC+A^{2})-(BC+AB+AC+A^{2})=AD-BC"></span>
            <div class="pf-why"><b>Why it matters:</b> the four shared terms vanish, so the gap in cell A depends only on <b>AD − BC</b> — the "same side" product minus the "crossed" product.</div></div></div>

          <div class="pf-step"><span class="pf-n">6</span><div>
            <div class="pf-t">Every cell carries the same gap, with alternating sign</div>
            <span class="tex" data-tex="O-E=\pm\dfrac{AD-BC}{N}\quad\text{in all four cells}"></span>
            <div class="pf-why"><b>Why:</b> the identical expansion on cell B gives BC − AD, i.e. the negative. It must come out this way, because the four gaps have to sum to zero — the observed and expected tables both total N.</div></div></div>

          <div class="pf-step"><span class="pf-n">7</span><div>
            <div class="pf-t">Square (so signs stop cancelling) and factor out the shared gap</div>
            <span class="tex" data-tex="\chi^{2}=\sum\dfrac{(O-E)^{2}}{E}=\dfrac{(AD-BC)^{2}}{N^{2}}\sum_{\text{4 cells}}\dfrac{1}{E}"></span>
            <div class="pf-why"><b>Why square:</b> the raw gaps sum to zero by construction, so adding them would always give 0. Squaring is what makes them accumulate instead of cancel.</div></div></div>

          <div class="pf-step"><span class="pf-n">8</span><div>
            <div class="pf-t">Evaluate the bracket — this is where the surviving N comes from</div>
            <span class="tex" data-tex="\sum\dfrac{1}{E}=\dfrac{N}{(A+B)(A+C)}+\dfrac{N}{(A+B)(B+D)}+\dfrac{N}{(C+D)(A+C)}+\dfrac{N}{(C+D)(B+D)}"></span>
            <span class="tex" data-tex="=\dfrac{N\left[(C+D)+(A+B)\right]\left[(A+C)+(B+D)\right]}{(A+B)(C+D)(A+C)(B+D)}=\dfrac{N\cdot N\cdot N}{D}"></span>
            <div class="pf-why"><b>Why N³:</b> each expected count has an N underneath it, so the four terms bring N out front; the numerator then factors into two brackets that each sum to N. Two N's from the brackets, one from the E's — three in total.</div></div></div>

          <div class="pf-step key"><span class="pf-n">9</span><div>
            <div class="pf-t">Substitute, cancel N², done</div>
            <span class="tex" data-tex="\chi^{2}=\dfrac{(AD-BC)^{2}}{N^{2}}\cdot\dfrac{N^{3}}{D}=\dfrac{N(AD-BC)^{2}}{(A+B)(C+D)(A+C)(B+D)}"></span>
            <div class="pf-why"><b>This is the line to write last.</b> The N² under the gap cancels two of the three N's, leaving exactly one.</div></div></div>
        </div>

        <p><em><b>Check your algebra with numbers</b> — A=30, B=10, C=20, D=40, so N=100, AD−BC=1000 and D=40·60·50·50=6,000,000. Then (AD−BC)²/N² = 100 and Σ1/E = N³/D = 0.1667, giving χ² = 16.67 — matching the 100·1000²/6,000,000 from the shortcut. If your Σ1/E does not match N³/D, you dropped the N inside an expected count.</em></p>

        <p><em>Two things to say about the answer: <b>AD = BC</b> makes the cross-product difference zero, so the feature and the class are independent and <span class="tex" data-tex="\chi^{2}=0"></span>. And the lone <b>N</b> in front is why a big sample makes a tiny association look significant.</em></p>`,
      draw: function () {
        var s = '<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="#f8fafc"/>';
        s += '<text x="12" y="16" font-size="10" fill="#64748b">2x2 contingency table (rows = feature, cols = class)</text>';
        s += '<text x="118" y="36" font-size="9" fill="#64748b">class +</text><text x="192" y="36" font-size="9" fill="#64748b">class -</text>';
        s += '<text x="252" y="36" font-size="9" fill="#94a3b8">margin</text>';
        var cells = [
          { x: 100, y: 44, v: "A", t: "#0f766e" }, { x: 176, y: 44, v: "B", t: "#b42318" },
          { x: 100, y: 84, v: "C", t: "#b42318" }, { x: 176, y: 84, v: "D", t: "#0f766e" }
        ];
        s += '<text x="18" y="68" font-size="9" fill="#64748b">feature +</text>';
        s += '<text x="18" y="108" font-size="9" fill="#64748b">feature -</text>';
        cells.forEach(function (c) {
          s += '<rect x="' + c.x + '" y="' + c.y + '" width="64" height="34" rx="4" fill="#fff" stroke="#cbd5e1"/>';
          s += '<text x="' + (c.x + 32) + '" y="' + (c.y + 22) + '" font-size="14" font-weight="700" fill="' + c.t + '" text-anchor="middle">' + c.v + '</text>';
        });
        s += '<text x="248" y="66" font-size="9" fill="#64748b">A+B</text><text x="248" y="106" font-size="9" fill="#64748b">C+D</text>';
        s += '<text x="116" y="132" font-size="9" fill="#64748b">A+C</text><text x="192" y="132" font-size="9" fill="#64748b">B+D</text><text x="248" y="132" font-size="9" fill="#64748b">N</text>';
        s += '<line x1="12" y1="146" x2="388" y2="146" stroke="#e2e8f0"/>';
        s += '<text x="12" y="166" font-size="10" fill="#0b1b33">every cell:  O - E = \u00b1(AD - BC) / N</text>';
        s += '<text x="12" y="184" font-size="10" fill="#0b1b33">bracket numerator = [(C+D)+(A+B)][(A+C)+(B+D)] = N\u00b2</text>';
        s += '<text x="12" y="206" font-size="11" font-weight="700" fill="#0f766e">\u03c7\u00b2 = N(AD-BC)\u00b2 / [(A+B)(C+D)(A+C)(B+D)]</text>';
        s += '<text x="12" y="226" font-size="9" fill="#94a3b8">AD-BC = 0  means independent, so \u03c7\u00b2 = 0</text>';
        s += '</svg>';
        return s;
      },
      q: "In the proof, after expanding cell A's deviation and cancelling terms, O - E for that cell equals:",
      options: ["(AD - BC) / N", "AD - BC", "(AD - BC) / N squared", "(A + D) - (B + C)"],
      answer: 0,
      why: "AN = A squared + AB + AC + AD, so A - (A+B)(A+C)/N = (AD - BC)/N. Every cell contributes (AD-BC) squared / N squared before dividing by its own E, which is exactly where the surviving N at the front comes from. Option 2 forgets the divide by N inside the expectation; option 4 is an invented cross-term that has nothing to do with the margins."
    },
{
      title: "Mutual information beats correlation",
      body: "<p><b>Situation:</b> 61 rows, feature x running from −3 to 3, label y = x²/3. A correlation filter fits a straight line, and the line comes out flat: <b>r = 0.00 exactly</b>, because the left half pulls down as hard as the right half pulls up. So the filter ranks x last and deletes a feature that pins the label perfectly, up to sign.</p><p><b>Mutual information</b> I(X;Y) = Σ p(x,y) log₂[p(x,y)/(p(x)p(y))] instead asks how many bits x tells you about y. Independent columns give 0 bits; this parabola gives <b>1.17 bits</b> — label entropy drops from 2.33 to 1.16, so x still halves your uncertainty.</p><p>Drag u to straighten the cloud: at u = 0 the rows lie on y = x, r = 1.00, and the mutual information barely moves — only the linear statistic changed.</p>",
      sliders: [ {key:"u", label:"u: straight line (0) to parabola (1)", min:0, max:1.2, step:0.05, value:1} ],
      draw: function(v){
        var u = v.u, Np = 61, i, j, x, y, pts = [];
        for(i=0;i<Np;i++){
          x = -3 + 6*i/(Np-1);
          y = (1-u)*x + u*(x*x/3);
          pts.push([x,y]);
        }
        var sx=0, sy=0, sxy=0, sxx=0, syy=0, px, py;
        for(i=0;i<Np;i++){ px=pts[i][0]; py=pts[i][1]; sx+=px; sy+=py; sxy+=px*py; sxx+=px*px; syy+=py*py; }
        var dcov = Np*sxy - sx*sy, dxx = Np*sxx - sx*sx, dyy = Np*syy - sy*sy;
        var r = (dxx > 0 && dyy > 0) ? dcov/Math.sqrt(dxx*dyy) : 0;
        var miny = pts[0][1], maxy = pts[0][1];
        for(i=1;i<Np;i++){ if(pts[i][1] < miny) miny = pts[i][1]; if(pts[i][1] > maxy) maxy = pts[i][1]; }
        var spany = Math.max(maxy-miny, 1e-6);
        var B = 6, cnt = [], cx = [], cy = [], bi, bj;
        for(i=0;i<B*B;i++) cnt.push(0);
        for(i=0;i<B;i++){ cx.push(0); cy.push(0); }
        for(i=0;i<Np;i++){
          bi = Math.min(B-1, Math.floor((pts[i][0]+3)/6*B));
          bj = Math.min(B-1, Math.floor((pts[i][1]-miny)/spany*B));
          cnt[bi*B+bj]++; cx[bi]++; cy[bj]++;
        }
        var mi = 0, c, pj, pa, pb;
        for(i=0;i<B;i++) for(j=0;j<B;j++){
          c = cnt[i*B+j];
          if(c > 0){ pj = c/Np; pa = cx[i]/Np; pb = cy[j]/Np; mi += pj*Math.log(pj/(pa*pb))/Math.LN2; }
        }
        if(mi < 0) mi = 0;
        var pad = spany*0.08;
        var X = function(xx){ return 40 + (xx+3)/6*205; };
        var Y = function(yy){ return 200 - ((yy-miny)+pad)/(spany+2*pad)*170; };
        var dots = "", ci;
        for(i=0;i<Np;i++) dots += '<circle cx="'+X(pts[i][0]).toFixed(1)+'" cy="'+Y(pts[i][1]).toFixed(1)+'" r="2.3" fill="#0f766e"/>';
        var rcol = Math.abs(r) > 0.6 ? "#0f766e" : "#b45309";
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<line x1="40" y1="200" x2="250" y2="200" stroke="#94a3b8"/>'+
          '<line x1="40" y1="200" x2="40" y2="28" stroke="#94a3b8"/>'+
          '<line x1="40" y1="'+Y(0).toFixed(1)+'" x2="250" y2="'+Y(0).toFixed(1)+'" stroke="#e2e8f0" stroke-dasharray="4 4"/>'+
          '<line x1="'+X(0).toFixed(1)+'" y1="28" x2="'+X(0).toFixed(1)+'" y2="200" stroke="#e2e8f0" stroke-dasharray="4 4"/>'+
          dots+
          '<text x="252" y="24" font-size="9" fill="#64748b" text-anchor="end">y</text>'+
          '<text x="244" y="216" font-size="9" fill="#64748b" text-anchor="end">x</text>'+
          '<text x="262" y="40" font-size="9.5" fill="#64748b">Pearson r</text>'+
          '<text x="262" y="62" font-size="15" font-weight="700" fill="'+rcol+'">'+r.toFixed(2)+'</text>'+
          '<rect x="262" y="70" width="126" height="8" rx="4" fill="#e2e8f0"/>'+
          '<rect x="262" y="70" width="'+(126*Math.min(1,Math.abs(r))).toFixed(1)+'" height="8" rx="4" fill="'+rcol+'"/>'+
          '<text x="262" y="106" font-size="9.5" fill="#64748b">I(X;Y) in bits</text>'+
          '<text x="262" y="128" font-size="15" font-weight="700" fill="#0f766e">'+mi.toFixed(2)+'</text>'+
          '<rect x="262" y="136" width="126" height="8" rx="4" fill="#e2e8f0"/>'+
          '<rect x="262" y="136" width="'+(126*Math.min(1,mi/2.6)).toFixed(1)+'" height="8" rx="4" fill="#0f766e"/>'+
          '<text x="262" y="166" font-size="8.5" fill="#64748b">r only sees a</text>'+
          '<text x="262" y="178" font-size="8.5" fill="#64748b">straight-line fit</text>'+
          '<text x="40" y="226" font-size="9" fill="#64748b">u = '+u.toFixed(2)+' · y = (1−u)x + u·x²/3, 61 points, 6×6 bins</text>'+
          '</svg>';
      },
      note: function(v){
        return "<b>u = " + v.u.toFixed(2) + "</b> · r scores the straight-line part only; I(X;Y) is 0 exactly when x and y are independent. So r = 0.00 with I = 1.17 bits means real signal that a correlation filter would delete.";
      },
      q: "A feature has r = 0.02 with the label but I(X;Y) = 0.9 bits. Is it worth keeping?",
      options: ["Drop it — r ≈ 0 means no signal", "Keep it — the dependence is real but non-linear, so trees or engineered terms can exploit it", "Keep it only if it is the single best-correlated feature", "Keep it and delete every other feature"],
      answer: 1,
      why: "I(X;Y) > 0 rules out independence, so the feature carries information about Y; only the linear part is missing. A filter that ranks by correlation alone would discard genuinely useful columns."
    }
  ]
});
