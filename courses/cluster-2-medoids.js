/* Course: k-medoids (PAM) and hierarchical clustering. */
window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "cluster-medoids",
  topic: "cluster",
  order: 2, prio: 5,
  title: "k-medoids and hierarchical clustering",
  steps: [
    {
      title: "One bad sensor wrecks the mean",
      body: "<p><b>Situation:</b> four temperature sensors on one machine read 21.0, 21.4, 20.8 °C — and a fifth is faulty and reads <b>118</b>. Your dashboard needs one “typical” value.</p><p><b>Mean</b> = (21.0 + 21.4 + 20.8 + 118)/4 = <b>45.3 °C</b>. That is 24 degrees above every working sensor, and 45.3 is not a temperature anything ever measured: one point pulls the average toward itself.</p><p><b>Medoid</b> = the data point with the smallest total distance to all the others = <b>21.0 °C</b>. Drag the faulty reading from 50 to 220 and it does not move at all — it is not an average, it is a real member.</p><p>Below: red ✕ = mean, blue ring = medoid. <em>Hook: mean = average of the crowd · medoid = the member the crowd can live with.</em></p>",
      sliders: [ {key:"extra", label:"outlier distance", min:0, max:16, step:1, value:0} ],
      draw: function(v){
        var pts = [[2,2.2],[2.8,4.2],[1.6,3.4]];
        var out = [5 + v.extra, 3];
        var all = pts.concat([out]);
        var sx = 0, sy = 0, i, j;
        for (i = 0; i < all.length; i++) { sx += all[i][0]; sy += all[i][1]; }
        var mx = sx / all.length, my = sy / all.length;
        var bi = 0, bc = 1e9;
        for (i = 0; i < all.length; i++) {
          var c = 0;
          for (j = 0; j < all.length; j++) {
            var dx = all[i][0] - all[j][0], dy = all[i][1] - all[j][1];
            c += Math.sqrt(dx * dx + dy * dy);
          }
          if (c < bc) { bc = c; bi = i; }
        }
        var med = all[bi];
        var X = function(x){ return 40 + x / 22 * 320; };
        var Y = function(y){ return 195 - y / 5 * 150; };
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="40" y1="195" x2="368" y2="195" stroke="#cbd5e1"/>';
        s += '<text x="42" y="32" font-size="9" fill="#64748b">4 sensors cluster here →</text>';
        s += '<line x1="' + X(mx).toFixed(1) + '" y1="' + Y(my).toFixed(1) + '" x2="' + X(mx).toFixed(1) + '" y2="195" stroke="#dc2626" stroke-dasharray="3 3"/>';
        for (i = 0; i < 3; i++) {
          s += '<circle cx="' + X(all[i][0]).toFixed(1) + '" cy="' + Y(all[i][1]).toFixed(1) + '" r="5" fill="#0f766e"/>';
        }
        s += '<circle cx="' + X(out[0]).toFixed(1) + '" cy="' + Y(out[1]).toFixed(1) + '" r="5" fill="#b45309"/>';
        s += '<text x="' + (X(out[0]) - 18).toFixed(1) + '" y="' + (Y(out[1]) - 10).toFixed(1) + '" font-size="9" fill="#b45309">faulty 118</text>';
        s += '<circle cx="' + X(med[0]).toFixed(1) + '" cy="' + Y(med[1]).toFixed(1) + '" r="12" fill="none" stroke="#0284c7" stroke-width="2.5"/>';
        s += '<text x="' + (X(med[0]) - 24).toFixed(1) + '" y="' + (Y(med[1]) + 34).toFixed(1) + '" font-size="9" fill="#0284c7">medoid 21.0</text>';
        s += '<g stroke="#dc2626" stroke-width="3">';
        s += '<line x1="' + (X(mx) - 7).toFixed(1) + '" y1="' + (Y(my) - 7).toFixed(1) + '" x2="' + (X(mx) + 7).toFixed(1) + '" y2="' + (Y(my) + 7).toFixed(1) + '"/>';
        s += '<line x1="' + (X(mx) - 7).toFixed(1) + '" y1="' + (Y(my) + 7).toFixed(1) + '" x2="' + (X(mx) + 7).toFixed(1) + '" y2="' + (Y(my) - 7).toFixed(1) + '"/>';
        s += '</g>';
        s += '<text x="' + (X(mx) + 10).toFixed(1) + '" y="' + (Y(my) - 8).toFixed(1) + '" font-size="9" fill="#dc2626">mean 45.3 →</text>';
        s += '<text x="352" y="212" font-size="9" fill="#64748b">x</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var pts = [[2,2.2],[2.8,4.2],[1.6,3.4]];
        var all = pts.concat([[5 + v.extra, 3]]);
        var sx = 0, sy = 0, i;
        for (i = 0; i < all.length; i++) { sx += all[i][0]; sy += all[i][1]; }
        var mx = sx / all.length, my = sy / all.length;
        var near = 1e9;
        for (i = 0; i < all.length; i++) {
          var dx = all[i][0] - mx, dy = all[i][1] - my;
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < near && dd > 1e-9) { near = dd; }
        }
        return "<b>mean (" + mx.toFixed(2) + ", " + my.toFixed(2) + ")</b> — nearest real point is " + near.toFixed(2) + " away · <b>medoid (1.60, 3.40)</b> — a real point, never moves.";
      },
      q: "Points on a line: 1, 2, 3, 4, 100 (k = 1). Mean and medoid?",
      options: ["mean 22, medoid 3", "mean 22, medoid 100", "mean 3, medoid 22", "mean 22, medoid 2.5"],
      answer: 0,
      why: "Mean = 110/5 = 22, far outside every real point. The medoid is the middle observation, 3 — so a single wild reading can drag the mean 19 units away while the medoid moves not at all."
    },
    {
      title: "PAM: hire, then fire",
      body: "<p><b>Situation:</b> five depots sit at km 0, 2, 3, 11, 13 on one highway. You can staff only <b>2</b> as hubs, and each depot reports to its nearest hub. Which two? Total distance is the only score you care about.</p><p><b>BUILD (greedy hire).</b> 1) Score every depot by total distance to all the others: 0 → 29, 2 → 23, 3 → <b>22</b>, 11 → 30, 13 → 36 km. Hire 3. 2) Add the partner that cuts the total most: {3, 11} and {3, 13} both give <b>6 km</b>. Hire 11.</p><p><b>SWAP (fire one, hire one).</b> There are 2 hubs × 3 non-hubs = <b>6 candidate swaps</b> per round. Firing 3 and hiring 2 gives {2, 11} = 2 + 0 + 1 + 0 + 2 = <b>5 km</b>: better, so keep it. The next round finds only ties, so stop.</p><p>Pick PAM over k-means when the centre must be a <b>real depot</b> (not a spot in the sea), when distance is <b>Manhattan / road km</b>, or when readings are <b>faulty like that 118</b> — the median is not dragged, the mean is. <em>Hook: BUILD hires · SWAP fires.</em></p>",
      sliders: [ {key:"m1", label:"first hub (the other is 11)", min:0, max:13, step:1, value:3} ],
      draw: function(v){
        var pts = [0,2,3,11,13], m1 = v.m1, m2 = 11, i, cost = 0;
        var near1 = [];
        for (i = 0; i < pts.length; i++) {
          var a = Math.abs(pts[i] - m1), b = Math.abs(pts[i] - m2);
          cost += Math.min(a, b);
          near1.push(a <= b);
        }
        var Xk = function(val){ return 60 + val / 14 * 290; };
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="50" y1="92" x2="360" y2="92" stroke="#cbd5e1"/>';
        for (i = 0; i < pts.length; i++) {
          var cx = Xk(pts[i]).toFixed(1);
          var col = near1[i] ? "#0284c7" : "#b45309";
          s += '<line x1="' + cx + '" y1="92" x2="' + cx + '" y2="92" stroke="' + col + '"/>';
          s += '<circle cx="' + cx + '" cy="92" r="6" fill="' + col + '"/>';
          s += '<text x="' + (Xk(pts[i]) - 6).toFixed(1) + '" y="118" font-size="9" fill="#334155">' + pts[i] + '</text>';
        }
        var sq1 = Xk(m1).toFixed(1);
        s += '<rect x="' + (Xk(m1) - 9).toFixed(1) + '" y="72" width="18" height="18" rx="3" fill="#0284c7"/>';
        s += '<rect x="' + (Xk(m2) - 9).toFixed(1) + '" y="72" width="18" height="18" rx="3" fill="#b45309"/>';
        s += '<text x="' + (Xk(m1) - 14).toFixed(1) + '" y="64" font-size="9" fill="#0284c7">hub ' + m1 + '</text>';
        s += '<text x="' + (Xk(m2) - 14).toFixed(1) + '" y="64" font-size="9" fill="#b45309">hub 11</text>';
        s += '<text x="50" y="146" font-size="10" fill="#334155">total distance to nearest hub</text>';
        s += '<rect x="50" y="156" width="300" height="22" rx="11" fill="#e2e8f0"/>';
        s += '<rect x="50" y="156" width="' + (cost / 30 * 300).toFixed(1) + '" height="22" rx="11" fill="' + (cost <= 6 ? "#0f766e" : "#b91c1c") + '"/>';
        s += '<text x="' + (cost > 8 ? 60 : 50 + cost / 30 * 300 + 6) + '" y="172" font-size="11" fill="#1e293b">' + cost + ' km</text>';
        s += '<text x="50" y="204" font-size="9" fill="#64748b">BUILD gave {3, 11} = 6 km · the best achievable here is 5 km</text>';
        s += '<line x1="' + (50 + 5 / 30 * 300).toFixed(1) + '" y1="150" x2="' + (50 + 5 / 30 * 300).toFixed(1) + '" y2="182" stroke="#0f766e" stroke-width="2"/>';
        s += '<text x="' + (50 + 5 / 30 * 300 + 4).toFixed(1) + '" y="194" font-size="8" fill="#0f766e">5</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var pts = [0,2,3,11,13], cost = 0, i;
        for (i = 0; i < pts.length; i++) {
          cost += Math.min(Math.abs(pts[i] - v.m1), Math.abs(pts[i] - 11));
        }
        var verdict = cost === 5 ? " — this is the SWAP move BUILD missed: accept it." : (cost > 6 ? " — worse than BUILD's 6 km, so PAM would reject this swap." : " — equal to or better than BUILD's 6 km.");
        return "hubs {" + v.m1 + ", 11} → <b>" + cost + " km</b>" + verdict;
      },
      q: "PAM is sitting on hubs {3, 11} with total 6 km. It tries the swap 3 → 2, giving {2, 11}. What does it see, and what happens?",
      options: ["5 km — better, so the swap is accepted; later rounds only tie, so PAM stops", "6 km — a tie, so PAM keeps {3, 11}", "7 km — worse, so the swap is rejected", "5 km — better, but PAM needs both hubs replaced at once"],
      answer: 0,
      why: "Distances with hubs 2 and 11: 2 + 0 + 1 + 0 + 2 = 5 km, strictly below 6, so SWAP accepts. Round two finds {2, 13} also at 5 — a tie, not an improvement, so the algorithm stops."
    },
    {
      title: "The cut decides k, and the cost of each cut",
      body: "<p><b>Situation:</b> five depot sites at km 0, 1, 4.5, 6.5 and 12.5. How many hubs? Nobody gave you k, and “5 hubs” is useless while “1 hub” makes a driver cross 12.5 km.</p><p><b>Do this:</b> merge the two closest groups, note the height, repeat until one group is left → merges at <b>1, 2, 3.5, 6</b> (tree below).</p><p><b>The cut is the decision.</b> Draw a horizontal line at height h; count the vertical lines it crosses — that is k. Price (total within-cluster spread): h = 0.5 → k = 5, spread <b>0</b> (says nothing); h = 2.5 → k = 3, spread <b>3</b>; h = 4.5 → k = 2, spread <b>6.5</b>; h = 6.5 → k = 1, spread <b>12.5</b>.</p><p><b>Rule:</b> cut where the vertical lines are longest. The jumps are 1, 1.5 and <b>2.5</b> — cut inside (3.5, 6) and you get k = 2.</p><p><b>Linkage</b> = how two groups are measured: <b>single</b> = closest pair, <b>complete</b> = farthest pair, <b>average</b> = mean of all cross pairs. Single linkage <b>chains</b>: two crescents with tips 0.5 apart but bodies 5 apart merge at h = 0.5 into one snake. Complete linkage needs the farthest pair, so it keeps them apart at h ≈ 5.</p>",
      sliders: [ {key:"cut", label:"cut height h", min:0.5, max:6.5, step:0.5, value:4.5} ],
      draw: function(v){
        var cut = v.cut, i;
        var Xv = function(val){ return 45 + val / 12.6 * 290; };
        var Yh = function(h){ return 205 - h * 24; };
        var tree = {h:6, l:{h:3.5, l:{h:1, l:{v:0}, r:{v:1}}, r:{h:2, l:{v:4.5}, r:{v:6.5}}}, r:{v:12.5}};
        var parts = [];
        function node(n){
          if (n.v !== undefined) { return {x:Xv(n.v), y:205}; }
          var a = node(n.l), b = node(n.r), y = Yh(n.h);
          parts.push('<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + a.x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#334155" stroke-width="2"/>');
          parts.push('<line x1="' + b.x.toFixed(1) + '" y1="' + b.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#334155" stroke-width="2"/>');
          parts.push('<line x1="' + a.x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#334155" stroke-width="2"/>');
          return {x:(a.x + b.x) / 2, y:y};
        }
        node(tree);
        function leaves(n, acc){
          if (n.v !== undefined) { acc.push(n.v); return acc; }
          leaves(n.l, acc); leaves(n.r, acc);
          return acc;
        }
        function tops(n, acc){
          if (n.v !== undefined) { acc.push([n.v]); return acc; }
          if (n.h >= cut) { tops(n.l, acc); tops(n.r, acc); }
          else { acc.push(leaves(n, [])); }
          return acc;
        }
        var cl = tops(tree, []), spread = 0;
        for (i = 0; i < cl.length; i++) {
          var hi = Math.max.apply(null, cl[i]), lo = Math.min.apply(null, cl[i]);
          spread += hi - lo;
        }
        var cy = Yh(cut);
        var s = '<svg viewBox="0 0 400 240">';
        s += '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>';
        s += '<line x1="26" y1="205" x2="26" y2="52" stroke="#cbd5e1"/>';
        s += '<text x="8" y="44" font-size="9" fill="#64748b">h</text>';
        s += '<text x="12" y="' + (Yh(1) + 3).toFixed(0) + '" font-size="8" fill="#94a3b8">1</text>';
        s += '<text x="12" y="' + (Yh(2) + 3).toFixed(0) + '" font-size="8" fill="#94a3b8">2</text>';
        s += '<text x="6" y="' + (Yh(3.5) + 3).toFixed(0) + '" font-size="8" fill="#94a3b8">3.5</text>';
        s += '<text x="12" y="' + (Yh(6) + 3).toFixed(0) + '" font-size="8" fill="#94a3b8">6</text>';
        s += parts.join("");
        s += '<line x1="34" y1="' + cy.toFixed(1) + '" x2="352" y2="' + cy.toFixed(1) + '" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"/>';
        s += '<text x="250" y="' + (cy - 6).toFixed(1) + '" font-size="9" fill="#b45309">cut h = ' + cut.toFixed(1) + '</text>';
        s += '<line x1="364" y1="' + Yh(6).toFixed(1) + '" x2="364" y2="' + Yh(3.5).toFixed(1) + '" stroke="#dc2626" stroke-width="1.5"/>';
        s += '<line x1="359" y1="' + Yh(6).toFixed(1) + '" x2="369" y2="' + Yh(6).toFixed(1) + '" stroke="#dc2626" stroke-width="1.5"/>';
        s += '<line x1="359" y1="' + Yh(3.5).toFixed(1) + '" x2="369" y2="' + Yh(3.5).toFixed(1) + '" stroke="#dc2626" stroke-width="1.5"/>';
        s += '<text x="373" y="' + ((Yh(6) + Yh(3.5)) / 2 + 3).toFixed(1) + '" font-size="8" fill="#dc2626">2.5</text>';
        var lab = ["A","B","C","D","E"], val = [0,1,4.5,6.5,12.5];
        for (i = 0; i < 5; i++) {
          s += '<circle cx="' + Xv(val[i]).toFixed(1) + '" cy="205" r="3" fill="#0f766e"/>';
          s += '<text x="' + (Xv(val[i]) - 4).toFixed(1) + '" y="220" font-size="10" fill="#334155">' + lab[i] + '</text>';
          s += '<text x="' + (Xv(val[i]) - 8).toFixed(1) + '" y="231" font-size="7" fill="#94a3b8">' + val[i] + '</text>';
        }
        s += '<text x="34" y="26" font-size="11" fill="#0f766e">k = ' + cl.length + ' · spread ' + (spread % 1 ? spread.toFixed(1) : spread) + '</text>';
        s += '</svg>';
        return s;
      },
      note: function(v){
        var cut = v.cut, below = 0, hs = [1, 2, 3.5, 6], i;
        for (i = 0; i < hs.length; i++) { if (hs[i] < cut) { below++; } }
        var k = 5 - below;
        var pl = {1:"every site alone — k = 5 tells you nothing", 2:"merging tips only", 3:"an extra split", 4:"the elbow: spread 6.5", 5:"one hub, driver crosses 12.5 km"};
        return "<b>h = " + cut.toFixed(1) + " → k = " + k + "</b> · " + below + " of 4 merges fall below the cut" + (k === 2 ? " — the cut the 2.5 jump points to." : ".");
      },
      q: "Merge heights are 1, 2, 3.5 and 6. Using the biggest-jump rule, where do you cut, and why?",
      options: ["Inside (3.5, 6) — the jump 6 − 3.5 = 2.5 is the largest, so k = 2", "Inside (2, 3.5) — the jump 1.5 is the largest, so k = 3", "At exactly 3.5, because that is the middle merge", "Inside (0, 1) — the first merge is the cheapest, so k = 5"],
      answer: 0,
      why: "Jumps are 2 − 1 = 1, 3.5 − 2 = 1.5 and 6 − 3.5 = 2.5. The longest vertical lines mark the least similar pair of groups being forced together, so you cut there: any h in (3.5, 6) gives k = 2."
    }
  ]
});
