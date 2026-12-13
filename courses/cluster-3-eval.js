window.COURSES = window.COURSES || [];
window.COURSES.push({
  id: "cluster-eval",
  topic: "cluster",
  order: 3, prio: 6,
  title: "Choosing k and judging cluster quality",
  steps: [
    {
      title: "The elbow in SSE",
      body: "<p><b>Situation:</b> 300 customers, no labels, and you must report how many segments to use. So you run k-means for k = 1, 2, 3, … 10 and record the total within-cluster squared error <b>SSE</b> each time.</p><ul><li><b>What you do:</b> k-means ten times, plot SSE against k, and look for the point where the curve stops falling.</li><li><b>Why SSE alone is a trap:</b> it measures <em>fit</em>, not quality. One more centre can never raise SSE — at k = 300 every point is its own cluster and SSE = 0. So \"lowest SSE\" always answers \"one cluster per row\", which is the worst clustering in the room.</li><li><b>The fix:</b> read the <em>marginal</em> gain. Clusters 1→2 save 120 SSE, 2→3 save 48, 3→4 save only 14, and 9→10 saves 1. When the saving collapses, extra clusters are buying noise, not structure.</li></ul><p>Hook: <b>the knee is where the buying stops.</b></p>",
      sliders: [ {key:"k", label:"number of clusters k", min:1, max:10, step:1, value:3} ],
      draw: function(v){
        var sse = [260,140,92,78,70,65,62,60,58.5,57.5];
        var k0 = Math.round(v.k);
        if (k0 < 1) k0 = 1; if (k0 > 10) k0 = 10;
        var X = function(k){ return 50 + (k-1)/9*320; };
        var Y = function(s){ return 145 - s/270*105; };
        var d = "", dots = "", bars = "", klabs = "", i;
        for (i=0;i<10;i++){
          var k = i+1;
          d += (i?"L":"M") + X(k).toFixed(1) + " " + Y(sse[i]).toFixed(1) + " ";
          dots += '<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(sse[i]).toFixed(1)+'" r="2.8" fill="#0f766e"/>';
          klabs += '<text x="'+X(k).toFixed(1)+'" y="231" font-size="8" fill="#64748b" text-anchor="middle">'+k+'</text>';
          if (i > 0){
            var drop = sse[i-1]-sse[i];
            var hgt = Math.max(2, drop/120*38);
            var cx2 = (X(k-1)+X(k))/2;
            var on = (k === k0);
            bars += '<rect x="'+(cx2-10).toFixed(1)+'" y="'+(216-hgt).toFixed(1)+'" width="20" height="'+hgt.toFixed(1)+'" rx="2" fill="'+(on?"#dc2626":"#0f766e")+'" opacity="'+(on?1:0.5)+'"/>'+
              '<text x="'+cx2.toFixed(1)+'" y="'+(212-hgt).toFixed(1)+'" font-size="7.5" fill="'+(on?"#dc2626":"#475569")+'" text-anchor="middle">'+(drop>=10?Math.round(drop):drop.toFixed(1))+'</text>';
          }
        }
        var cx0 = X(k0), cy0 = Y(sse[k0-1]);
        var badge = k0 < 10
          ? "next cluster (k="+(k0+1)+") saves only "+(sse[k0-1]-sse[k0]).toFixed(1)
          : "no next cluster worth buying";
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="176" y="30" font-size="10" fill="#dc2626">'+badge+'</text>'+
          '<line x1="50" y1="145" x2="374" y2="145" stroke="#94a3b8"/>'+
          '<line x1="50" y1="145" x2="50" y2="40" stroke="#94a3b8"/>'+
          '<line x1="50" y1="106" x2="370" y2="106" stroke="#e2e8f0" stroke-dasharray="4 4"/>'+
          '<line x1="50" y1="67" x2="370" y2="67" stroke="#e2e8f0" stroke-dasharray="4 4"/>'+
          '<text x="8" y="44" font-size="9" fill="#64748b">SSE</text>'+
          '<text x="44" y="148" font-size="8" fill="#64748b" text-anchor="end">0</text>'+
          '<text x="44" y="110" font-size="8" fill="#64748b" text-anchor="end">100</text>'+
          '<text x="44" y="71" font-size="8" fill="#64748b" text-anchor="end">200</text>'+
          '<text x="374" y="142" font-size="9" fill="#64748b" text-anchor="end">k</text>'+
          '<path d="'+d+'" fill="none" stroke="#0f766e" stroke-width="2.4"/>' + dots +
          '<circle cx="'+X(3).toFixed(1)+'" cy="'+Y(92).toFixed(1)+'" r="7" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="3 3"/>'+
          '<text x="'+(X(3)+10).toFixed(1)+'" y="'+(Y(92)-8).toFixed(1)+'" font-size="9" fill="#b45309">elbow: stop near k=3</text>'+
          '<line x1="'+cx0.toFixed(1)+'" y1="'+cy0.toFixed(1)+'" x2="'+cx0.toFixed(1)+'" y2="145" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 3"/>'+
          '<circle cx="'+cx0.toFixed(1)+'" cy="'+cy0.toFixed(1)+'" r="5" fill="#dc2626"/>'+
          '<text x="50" y="162" font-size="9" fill="#475569">SSE saved by each extra cluster (same k axis)</text>'+
          '<line x1="50" y1="216" x2="370" y2="216" stroke="#cbd5e1"/>'+
          bars + klabs +
          '</svg>';
      },
      note: function(v){
        var sse = [260,140,92,78,70,65,62,60,58.5,57.5];
        var k = Math.round(v.k); if (k < 1) k = 1; if (k > 10) k = 10;
        var s = sse[k-1];
        var out = "<b>k = " + k + " → SSE " + s.toFixed(1) + "</b>";
        if (k === 1) {
          out += " · nothing is fitted yet, so the first centre is worth a lot.";
        } else {
          out += " · the cluster that got you here saved " + (sse[k-2]-s).toFixed(1) + " SSE";
          out += (k < 10)
            ? ", and the next one buys only <b>" + (s-sse[k]).toFixed(1) + "</b>."
            : ", and there is nothing left to buy.";
        }
        return out;
      },
      q: "Your plot falls 120, 48, 14, 8, 5, 3 … as k runs 1 → 7. What may you actually report?",
      options: [
        "Use k = 3: after that each extra cluster saves 8 or less, so the elbow is at 3",
        "Use k = 7, because SSE keeps falling and the best fit wins",
        "Use k = 1, because SSE is unreliable once k exceeds 3",
        "Nothing — SSE cannot be computed for k below the true class count"
      ],
      answer: 0,
      why: "SSE is monotonically non-increasing in k, so its minimum is always k = n (SSE = 0) — a useless answer. The elbow is a statement about marginal gain: 1→2 buys 120, but 3→4 buys only 14 and 6→7 buys 3. The first k after which savings collapse is the one you report."
    },
    {
      title: "Silhouette: is this point happier here or next door?",
      body: "<p><b>Situation:</b> one point P sits between two groups. Do you leave it where it is, or move it to the neighbouring cluster? Answer with two average distances.</p><ul><li><b>a</b> = P's average distance to the <em>other</em> members of its own cluster (5 of them below).</li><li><b>b</b> = P's average distance to the members of the <em>nearest other</em> cluster (4 of them below).</li><li><b>The test:</b> is a smaller than b? Then P is happier where it is. 2 vs 6 → keep it. 6 vs 2 → move it.</li></ul><p>Put that on a −1 to +1 scale: <code>s = (b − a) / max(a, b)</code>. a = 2, b = 6 gives s = 0.667. a = 6, b = 2 gives −0.667. a = b gives 0 — exactly on the fence. Average s over all points and two clusterings become comparable without any labels.</p>",
      sliders: [ {key:"pos", label:"slide point P from A towards B", min:0, max:100, step:1, value:0} ],
      draw: function(v){
        var A=[[62,92],[100,84],[110,124],[78,142],[58,116]];
        var B=[[292,96],[330,100],[340,134],[310,146]];
        var px = 95 + v.pos*2.1, py = 118;
        var mean = function(pts){
          var t=0, i;
          for (i=0;i<pts.length;i++){
            var dx=px-pts[i][0], dy=py-pts[i][1];
            t += Math.sqrt(dx*dx+dy*dy);
          }
          return t/pts.length;
        };
        var a = mean(A), b = mean(B);
        var s = (b-a)/Math.max(a,b);
        var i, g = "", lines = "";
        for (i=0;i<A.length;i++){
          lines += '<line x1="'+px.toFixed(1)+'" y1="'+py+'" x2="'+A[i][0]+'" y2="'+A[i][1]+'" stroke="#0f766e" stroke-width="1" opacity="0.35"/>';
          g += '<circle cx="'+A[i][0]+'" cy="'+A[i][1]+'" r="6" fill="#0f766e"/>';
        }
        for (i=0;i<B.length;i++){
          lines += '<line x1="'+px.toFixed(1)+'" y1="'+py+'" x2="'+B[i][0]+'" y2="'+B[i][1]+'" stroke="#b45309" stroke-width="1" opacity="0.35"/>';
          g += '<circle cx="'+B[i][0]+'" cy="'+B[i][1]+'" r="6" fill="#b45309"/>';
        }
        var sx = 200 + s*160;
        var verdict, vcol;
        if (s > 0.5) { verdict = "keep it: far closer to A than to B"; vcol = "#0f766e"; }
        else if (s > 0.02) { verdict = "borderline: still nearer A, but only just"; vcol = "#b45309"; }
        else if (s > -0.02) { verdict = "on the fence: a = b, so s = 0"; vcol = "#b45309"; }
        else { verdict = "move it: the other cluster is closer"; vcol = "#dc2626"; }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<text x="200" y="17" font-size="10" fill="'+vcol+'" text-anchor="middle">'+verdict+'</text>'+
          '<text x="40" y="36" font-size="10" fill="#0f766e">own cluster A — gives a</text>'+
          '<text x="238" y="36" font-size="10" fill="#b45309">nearest other cluster B — gives b</text>'+
          lines + g +
          '<circle cx="'+px.toFixed(1)+'" cy="'+py+'" r="8" fill="#dc2626" stroke="#fff" stroke-width="2"/>'+
          '<text x="'+(px-15).toFixed(1)+'" y="'+(py-11)+'" font-size="11" fill="#dc2626">P</text>'+
          '<text x="200" y="172" font-size="10" fill="#334155" text-anchor="middle">a = '+a.toFixed(1)+' (own) · b = '+b.toFixed(1)+' (next)</text>'+
          '<text x="200" y="189" font-size="12" fill="'+vcol+'" text-anchor="middle">s = '+(Math.abs(s)<0.005?0:s).toFixed(2)+'</text>'+
          '<rect x="40" y="196" width="320" height="14" rx="7" fill="#e2e8f0"/>'+
          '<rect x="'+Math.min(200,sx).toFixed(1)+'" y="196" width="'+Math.abs(sx-200).toFixed(1)+'" height="14" rx="7" fill="'+(s>=0?"#0f766e":"#dc2626")+'"/>'+
          '<line x1="200" y1="192" x2="200" y2="214" stroke="#94a3b8" stroke-width="1.5"/>'+
          '<circle cx="'+sx.toFixed(1)+'" cy="203" r="4" fill="#1e293b"/>'+
          '<text x="34" y="226" font-size="9" fill="#64748b">−1 move it</text>'+
          '<text x="196" y="226" font-size="9" fill="#64748b">0</text>'+
          '<text x="344" y="226" font-size="9" fill="#64748b">+1 keep</text>'+
          '</svg>';
      },
      note: function(v){
        var A=[[62,92],[100,84],[110,124],[78,142],[58,116]];
        var B=[[292,96],[330,100],[340,134],[310,146]];
        var px = 95 + v.pos*2.1, py = 118;
        var mean = function(pts){
          var t=0, i;
          for (i=0;i<pts.length;i++){
            var dx=px-pts[i][0], dy=py-pts[i][1];
            t += Math.sqrt(dx*dx+dy*dy);
          }
          return t/pts.length;
        };
        var a = mean(A), b = mean(B);
        var s = (b-a)/Math.max(a,b);
        var sv = Math.abs(s) < 0.005 ? 0 : s;
        var out = "a = " + a.toFixed(1) + " · b = " + b.toFixed(1) + " · s = (b−a)/max(a,b) = <b>" + sv.toFixed(2) + "</b>";
        if (s > 0.02) out += " · P is nearer its own cluster, so it keeps its label.";
        else if (s >= -0.02) out += " · a and b are almost equal, so s ≈ 0 — P sits exactly on the boundary between A and B.";
        else out += " · P is nearer the other cluster, so this assignment is wrong for P.";
        return out;
      },
      q: "A point is closer to the other cluster than to its own: a = 6, b = 2. Its silhouette is…",
      options: [
        "−0.667 — it should be reassigned to the other cluster",
        "0.667 — positive, so it is well placed",
        "0.333 — still positive because a > b",
        "−1.333 — outside the legal range"
      ],
      answer: 0,
      why: "s = (b − a)/max(a,b) = (2 − 6)/6 = −0.667. Put the bigger distance on top: b on top gives a positive number when the point is happy. Here a > b, so the sign is negative and the point is a candidate for reassignment."
    },
    {
      title: "Purity and entropy: you have the true classes",
      body: "<p><b>Situation:</b> you sorted 15 students into 3 behaviour clusters, and the registrar now hands you each student's true grade band. How good was your grouping?</p><ul><li><b>Do this:</b> cross-tabulate clusters against true bands and count the points in each cell (table below).</li><li><b>Purity</b> = let each cluster name itself after its biggest cell, then divide the points that cell covers by N: (5 + 4 + 3)/15 = <b>0.800</b>.</li><li><b>Entropy</b> = the leftover uncertainty inside each cluster, weighted by size: <b>0.717 bits</b>. A one-class cluster scores 0; 4-vs-1 scores 0.72; an even 2-2-2 scores 1.58.</li><li><b>Where purity lies:</b> with k = 15 everyone is alone, purity = 15/15 = 1.000, and the clustering is meaningless. Quote entropy next to it.</li></ul>",
      draw: function(){
        var rows=[["Cluster 1",[5,1,0]],["Cluster 2",[0,4,1]],["Cluster 3",[1,0,3]]];
        var N=0, hit=0, ent=0, i, j, hs=[];
        for (i=0;i<rows.length;i++){
          var cnt=rows[i][1], ni=0, mx=0;
          for (j=0;j<3;j++){ ni+=cnt[j]; if (cnt[j]>mx) mx=cnt[j]; }
          N+=ni; hit+=mx;
          var h=0;
          for (j=0;j<3;j++) if (cnt[j]>0){ var p=cnt[j]/ni; h -= p*Math.log(p)/Math.log(2); }
          hs.push(h); ent += (ni/N)*h;
        }
        var colX=[150,195,240,285], ys=[72,102,132], body="";
        var head='<text x="20" y="30" font-size="10" fill="#64748b">clusters vs true band</text>'+
          '<text x="150" y="30" font-size="10" fill="#64748b" text-anchor="middle">A</text>'+
          '<text x="195" y="30" font-size="10" fill="#64748b" text-anchor="middle">B</text>'+
          '<text x="240" y="30" font-size="10" fill="#64748b" text-anchor="middle">C</text>'+
          '<text x="285" y="30" font-size="10" fill="#64748b" text-anchor="middle">n&#7522;</text>'+
          '<text x="335" y="30" font-size="10" fill="#64748b" text-anchor="middle">H&#7522;</text>'+
          '<line x1="20" y1="40" x2="355" y2="40" stroke="#cbd5e1"/>';
        for (i=0;i<rows.length;i++){
          var c=rows[i][1], n=c[0]+c[1]+c[2], m=0;
          for (j=0;j<3;j++) if (c[j]>m) m=c[j];
          body += '<text x="20" y="'+(ys[i]+4)+'" font-size="11" fill="#334155">'+rows[i][0]+'</text>';
          for (j=0;j<3;j++){
            var isMax = (c[j]===m && c[j]>0);
            if (isMax) body += '<rect x="'+(colX[j]-13)+'" y="'+(ys[i]-13)+'" width="26" height="18" rx="4" fill="#b45309" opacity="0.18"/>';
            body += '<text x="'+colX[j]+'" y="'+(ys[i]+4)+'" font-size="12" fill="'+(isMax?"#b45309":"#334155")+'" text-anchor="middle">'+c[j]+'</text>';
          }
          body += '<text x="285" y="'+(ys[i]+4)+'" font-size="11" fill="#64748b" text-anchor="middle">'+n+'</text>';
          body += '<text x="335" y="'+(ys[i]+4)+'" font-size="11" fill="#7c2d12" text-anchor="middle">'+hs[i].toFixed(2)+'</text>';
        }
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          head + body +
          '<line x1="20" y1="148" x2="355" y2="148" stroke="#cbd5e1"/>'+
          '<text x="20" y="170" font-size="11" fill="#0f766e">purity = (5 + 4 + 3) / 15 = '+(hit/N).toFixed(3)+'</text>'+
          '<text x="20" y="192" font-size="11" fill="#b45309">entropy = Σ (n&#7522;/15)·H&#7522; = '+ent.toFixed(3)+' bits</text>'+
          '<text x="20" y="218" font-size="10" fill="#dc2626">k = 15 (one cluster per student): purity 1.000, entropy 0 — junk.</text>'+
          '</svg>';
      },
      q: "Cluster 2 holds 4 points of class B and 1 of class C. Its entropy (base 2) is…",
      options: [
        "0.72 bits — mostly one class, so little leftover uncertainty",
        "0.20 bits — just the minority share 1/5",
        "0.50 bits — two classes are present",
        "1.58 bits — the maximum for three classes"
      ],
      answer: 0,
      why: "H = −(4/5)log₂(4/5) − (1/5)log₂(1/5) = 0.322 + 0.464 = 0.72 bits. Purity would have scored this cluster a tidy 4/5 = 0.8 and never mentioned the leftover point — that is exactly the blind spot entropy covers."
    },
    {
      title: "Which measure, when?",
      body: "<p>Markers rarely ask \"what is purity\". They ask <b>which measure applies</b>, so ask one question first: do I have ground truth?</p><ul><li><b>Labels in hand → external.</b> Purity, entropy, mutual information. You may state a match rate: purity 0.800 means 80% of the 15 points sit in a cluster whose majority class is theirs.</li><li><b>No labels → internal.</b> Silhouette per k, the SSE elbow. You may <em>never</em> report accuracy — with no true class there is nothing to be right about.</li><li><b>Two traps that lose marks:</b> purity climbs with k (k = n gives 1.000) and SSE falls with k (k = n gives 0). Both look best exactly where the clustering is worst, so neither may choose k on its own.</li></ul><p>Phrasing to write: <b>internal measures justify k without labels; external ones need a ground truth.</b></p>",
      draw: function(){
        return '<svg viewBox="0 0 400 240">'+
          '<rect x="0" y="0" width="400" height="240" fill="#f8fafc"/>'+
          '<rect x="100" y="22" width="200" height="36" rx="8" fill="#1e293b"/>'+
          '<text x="200" y="45" font-size="12" fill="#fff" text-anchor="middle">do you have true labels?</text>'+
          '<line x1="200" y1="58" x2="200" y2="88" stroke="#94a3b8" stroke-width="2"/>'+
          '<line x1="200" y1="88" x2="108" y2="88" stroke="#94a3b8" stroke-width="2"/>'+
          '<line x1="200" y1="88" x2="292" y2="88" stroke="#94a3b8" stroke-width="2"/>'+
          '<line x1="108" y1="88" x2="108" y2="108" stroke="#94a3b8" stroke-width="2"/>'+
          '<line x1="292" y1="88" x2="292" y2="108" stroke="#94a3b8" stroke-width="2"/>'+
          '<polygon points="104,108 112,108 108,116" fill="#94a3b8"/>'+
          '<polygon points="288,108 296,108 292,116" fill="#94a3b8"/>'+
          '<text x="120" y="82" font-size="10" fill="#0f766e">yes</text>'+
          '<text x="272" y="82" font-size="10" fill="#b45309">no</text>'+
          '<rect x="24" y="116" width="168" height="72" rx="8" fill="#0f766e"/>'+
          '<text x="108" y="138" font-size="11" fill="#fff" text-anchor="middle">external — you may score it</text>'+
          '<text x="108" y="156" font-size="10" fill="#d1fae5" text-anchor="middle">purity · entropy · NMI</text>'+
          '<text x="108" y="175" font-size="10" fill="#d1fae5" text-anchor="middle">example: purity 0.800</text>'+
          '<rect x="208" y="116" width="168" height="72" rx="8" fill="#b45309"/>'+
          '<text x="292" y="138" font-size="11" fill="#fff" text-anchor="middle">internal — geometry only</text>'+
          '<text x="292" y="156" font-size="10" fill="#fef3c7" text-anchor="middle">silhouette · SSE elbow</text>'+
          '<text x="292" y="175" font-size="10" fill="#fef3c7" text-anchor="middle">example: s = 0.86</text>'+
          '<text x="200" y="214" font-size="10" fill="#dc2626" text-anchor="middle">no labels → no accuracy, no purity, ever</text>'+
          '</svg>';
      },
      q: "You ran k-means on 40,000 unlabelled loan applications and must justify k. What can you report?",
      options: [
        "Silhouette for each k plus the SSE elbow — both use only the data geometry",
        "Purity and entropy of the clusters against each applicant's true risk band",
        "The clustering accuracy against the bank's existing default flags",
        "The fit SSE: the k with the lowest SSE is the best k"
      ],
      answer: 0,
      why: "Unlabelled means no ground truth exists, so purity, entropy and accuracy are simply undefined here — options 2 and 3 quietly assume the labels the case study does not have. And SSE cannot pick k because it falls for every extra cluster, right down to SSE = 0 at k = 40,000."
    }
  ]
});
