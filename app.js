"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var OI={orange:"#E69F00",sky:"#56B4E9",green:"#009E73",yellow:"#F0E442",blue:"#0072B2",verm:"#D55E00",purple:"#CC79A7",grey:"#9fb0b8"};
var CLR={RP:OI.blue,TF:OI.verm,Protein:OI.green,RNA:OI.purple};
var CLN={RP:"Ribosomal protein",TF:"Translation factor",Protein:"Protein-associated",RNA:"RNA-associated"};
var UP=OI.verm,DOWN=OI.blue;
var PBASE={font:{family:"Inter,system-ui,sans-serif",size:12,color:"#40505F"},margin:{l:58,r:16,t:14,b:46},paper_bgcolor:"rgba(0,0,0,0)",plot_bgcolor:"rgba(0,0,0,0)",hoverlabel:{font:{family:"Inter",size:12.5}}};
var PCFG={displaylogo:false,responsive:true,modeBarButtonsToRemove:["lasso2d","select2d","autoScale2d","toggleSpikelines"]};
function gax(t,o){var a={title:{text:t,font:{size:12.5}},zeroline:false,gridcolor:"#E2ECEE",linecolor:"#C7DBDE",ticks:"outside",tickcolor:"#C7DBDE"};if(o)for(var k in o)a[k]=o[k];return a}
function fmt(v,d){if(v===null||v===undefined||isNaN(v))return "";return (+v).toFixed(d===undefined?2:d)}

/* ========= BULLETPROOF LOADER ========= */
(function(){
 var d=document.documentElement,done=false;
 function finish(){if(done)return;done=true;try{sessionStorage.setItem("artemis_rod_load","1")}catch(e){}d.classList.add("loaded");setTimeout(function(){var l=document.getElementById("load");if(l&&l.parentNode)l.parentNode.removeChild(l)},900)}
 window.__finishLoad=finish;
 try{
  if(d.classList.contains("noload")){finish();return}
  document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")finish()});
  var l=document.getElementById("load");if(l)l.addEventListener("click",finish);
  setTimeout(finish,3200);                 // normal end
  window.addEventListener("load",function(){setTimeout(finish,600)});
  setTimeout(finish,5000);                 // hard backstop over CSS auto-hide
 }catch(e){finish()}
})();

/* ========= reveal on scroll (progressive enhancement) ========= */
function armReveals(){
 try{
  if(!("IntersectionObserver" in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:0.12,rootMargin:"0px 0px -6% 0px"});
  $$(".fc,.abs .c,.panel,.seqlogo,#molstar,#cyto,section h2,.gene-roles>div").forEach(function(n,i){n.classList.add("rv");n.style.transitionDelay=(i%8*55)+"ms";io.observe(n)});
 }catch(e){}
}

/* ========= nav highlight ========= */
(function(){var links=$$(".top nav a"),secs=links.map(function(a){return $(a.getAttribute("href"))});
 addEventListener("scroll",function(){var y=scrollY+120,cur=0;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});links.forEach(function(a,i){a.classList.toggle("on",i===cur)})},{passive:true})})();

/* ========= global gene selection ========= */
var SEL=null, subs=[], SEL_USER=true;
function onSel(fn){subs.push(fn)}
function selectGene(g,fromUser){
 SEL_USER=(fromUser!==false); g=g?String(g).trim():null; SEL=g;
 var cur=$("#gb-cur"),clr=$("#gb-clear");
 if(g){cur.textContent=g;cur.style.display="";clr.style.display=""}else{cur.style.display="none";clr.style.display="none"}
 subs.forEach(function(f){try{f(g)}catch(e){}});
}
(function(){
 var inp=$("#gb-in");
 inp.addEventListener("change",function(){if(inp.value.trim())selectGene(inp.value.trim().toUpperCase())});
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&inp.value.trim())selectGene(inp.value.trim().toUpperCase())});
 $("#gb-clear").addEventListener("click",function(){inp.value="";selectGene(null)});
})();

var DATA={};
function loadJSON(n){return fetch("data/"+n).then(function(r){return r.json()})}

Promise.all(["screens","rnaseq","pauses","figs","string","decoupler_tf","decoupler_progeny","gsea","seqlogo"].map(function(n){return loadJSON(n+".json").catch(function(){return null})}))
.then(function(a){
 DATA.screens=a[0];DATA.rna=a[1];DATA.pauses=a[2];DATA.figs=a[3];DATA.string=a[4];DATA.tf=a[5];DATA.prog=a[6];DATA.gsea=a[7];DATA.logo=a[8];
 armReveals();
 initScreens();initCompare();initNetwork();initStress();initGSEA();initMotif();initAsk();initMolstar();
}).catch(function(e){console.error(e);armReveals()});

/* ========= TOOL 1: Mol* ========= */
function initMolstar(){
 var el=$("#molstar"),wait=$("#ms-wait");
 if(!window.molstar||!molstar.Viewer){wait.textContent="3D viewer could not load. The other sections work normally.";return}
 var AF={"AF-Q86UK7":["ZNF598","Q86UK7"],"AF-Q8N3C0":["ASCC3","Q8N3C0"],"AF-Q9Y450":["HBS1L","Q9Y450"],"AF-Q9BRX2":["PELO","Q9BRX2"]};
 var viewerP=molstar.Viewer.create("molstar",{disabledExtensions:["volseg","mp4-export","geo-export","model-export"],layoutIsExpanded:false,layoutShowControls:false,layoutShowSequence:false,layoutShowLog:false,layoutShowLeftPanel:false,viewportShowExpand:true,viewportShowSelectionMode:false,pdbProvider:"rcsb",emdbProvider:"rcsb",collapseLeftPanel:true});
 var V=null, cur="AF-Q86UK7";
 viewerP.then(function(v){V=v;load("AF-Q86UK7")}).catch(function(e){wait.textContent="3D viewer failed to start. The other sections work normally."});
 function load(id){
  if(!V)return; cur=id; wait.style.display="flex";
  wait.textContent=(id.indexOf("pdb-")===0?"Loading the collided disome (20 MB), one moment...":"Loading structure...");
  var p;
  try{
   if(id.indexOf("AF-")===0){var acc=AF[id][1];
     if(V.loadAlphaFoldDb){p=V.loadAlphaFoldDb(acc)}
     else{p=V.loadStructureFromUrl("https://alphafold.ebi.ac.uk/files/AF-"+acc+"-F1-model_v6.cif","mmcif",false)}
   }else{p=V.loadStructureFromUrl("https://models.rcsb.org/7QVP.bcif","mmcif",true)}
  }catch(e){p=Promise.reject(e)}
  Promise.resolve(p).then(function(){wait.style.display="none";updSrc(id)},function(){wait.style.display="flex";wait.textContent="Could not load this structure (network). Try another."});
 }
 function clearThen(id){ if(V&&V.plugin&&V.plugin.clear){Promise.resolve(V.plugin.clear()).then(function(){load(id)})}else load(id) }
 function updSrc(id){
  var s=$("#struct-src");
  if(id.indexOf("AF-")===0){var n=AF[id][0],a=AF[id][1];
   s.innerHTML="Structure: AlphaFold DB model for human <b>"+n+"</b> (UniProt "+a+"), colored by per-residue confidence (pLDDT). Mol* viewer (Sehnal et al., Nucleic Acids Res 2021).";
  }else{s.innerHTML="Structure: human collided disome, PDB 7QVP / EMD-14181 (Denk, Tesina &amp; Beckmann, Nat Commun 2022), stalled on XBP1 mRNA. This is the composite collision interface that ZNF598 recognizes and ubiquitinates. Loaded as compressed binary CIF via RCSB ModelServer.";}
 }
 $$('#structure .chip[data-struct]').forEach(function(c){c.onclick=function(){$$('#structure .chip[data-struct]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");clearThen(c.getAttribute("data-struct"))}});
 // cross-link: selecting a rescue gene switches the structure
 onSel(function(g){if(!g)return;for(var k in AF){if(AF[k][0]===g){var chip=$('#structure .chip[data-struct="'+k+'"]');if(chip&&!chip.classList.contains("on")){chip.click()}return}}});
}

/* ========= TOOL 2: STRING network ========= */
function initNetwork(){
 var S=DATA.string; if(!S||!window.cytoscape){$("#cyto").innerHTML='<div class="msg-wait">Network data unavailable.</div>';return}
 var divScale=function(d){ // -2.5..+0.5 -> color blue(stem) .. grey .. orange
   if(d===null||d===undefined)return "#b9c7ce";
   var t=Math.max(-3,Math.min(1,d)); // negative = stem-selective
   if(t<0){var k=Math.min(1,-t/3);return mix("#b9c7ce","#0072B2",k)} else {var k2=Math.min(1,t/1.5);return mix("#b9c7ce","#D55E00",k2)}
 };
 function mix(a,b,t){function h(x){return[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]}var A=h(a),B=h(b);return "rgb("+A.map(function(c,i){return Math.round(c+(B[i]-c)*t)}).join(",")+")"}
 var els=[];
 S.nodes.forEach(function(n){els.push({data:{id:n.id,cl:n.cl,div:n.div,hi:n.hi,hek:n.hek,ess_hi:n.ess_hi}})});
 S.edges.forEach(function(e){els.push({data:{id:e.s+"__"+e.t,source:e.s,target:e.t,w:e.w}})});
 var colorMode="div";
 var cy=cytoscape({container:$("#cyto"),elements:els,
  style:[
   {selector:"node",style:{"width":"mapData(div,-3,1,46,20)","height":"mapData(div,-3,1,46,20)","background-color":function(ele){return colorMode==="div"?divScale(ele.data("div")):(CLR[ele.data("cl")]||"#b9c7ce")},"label":"data(id)","font-size":9,"font-family":"Inter,sans-serif","color":"#0B1F2A","text-valign":"center","text-halign":"center","text-outline-color":"#fff","text-outline-width":1.4,"border-width":0}},
   {selector:"edge",style:{"width":"mapData(w,0.7,1,0.6,3.2)","line-color":"#c9dade","opacity":0.55,"curve-style":"haystack"}},
   {selector:"node.sel",style:{"border-width":3,"border-color":"#0B1F2A","font-size":12,"z-index":99}},
   {selector:"node.fade",style:{"opacity":0.18}},
   {selector:"edge.fade",style:{"opacity":0.06}}
  ],
  layout:{name:"cose",animate:true,animationDuration:900,idealEdgeLength:70,nodeRepulsion:9000,padding:20},
  wheelSensitivity:0.2});
 cy.on("tap","node",function(e){selectGene(e.target.id())});
 function relayoutColors(){cy.style().update();cy.nodes().forEach(function(n){});cy.startBatch();cy.endBatch();cy.style().update()}
 $$('#network .chip[data-netc]').forEach(function(c){c.onclick=function(){$$('#network .chip[data-netc]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");colorMode=c.getAttribute("data-netc");cy.style().update();leg()}});
 $("#net-cut").onchange=function(){var cut=+this.value;cy.batch(function(){cy.edges().forEach(function(ed){ed.style("display",ed.data("w")>=cut?"element":"none")})})};
 function leg(){
  if(colorMode==="div"){$("#net-leg").innerHTML='<span><i style="background:#0072B2"></i>more essential in stem cells</span><span><i style="background:#b9c7ce"></i>similar</span><span><i style="background:#D55E00"></i>more essential in HEK293</span><span>Node size = stem-cell selectivity; edge = STRING confidence.</span>';}
  else{$("#net-leg").innerHTML=Object.keys(CLR).map(function(k){return '<span><i style="background:'+CLR[k]+'"></i>'+CLN[k]+'</span>'}).join("")}
 }
 leg();
 onSel(function(g){
  cy.batch(function(){
   cy.elements().removeClass("sel fade");
   if(!g)return;
   var node=cy.getElementById(g);
   if(node&&node.length){var nb=node.closedNeighborhood();cy.elements().addClass("fade");nb.removeClass("fade");node.addClass("sel");
     cy.animate({center:{eles:node}},{duration:400})}
  });
 });
}

/* ========= TOOL 3: decoupleR ========= */
function initStress(){
 var tf=DATA.tf,prog=DATA.prog,rna=DATA.rna;
 var mode="tf";
 var isr=["ASNS","ATF3","ATF4","ATF5","CHAC1","DDIT3","SESN2","MTHFD2","WARS1","GARS1","PSPH","NANS","EIF4EBP1","EIF1","HSPA5","HSP90B1","PDIA4","PDIA6","CALR","DNAJC3","SSR1","SEC61A1"];
 function heat(el,cols,rowlabels,mat,title,zmax){
  var z=mat,x=rowlabels,y=cols;
  Plotly.newPlot(el,[{type:"heatmap",z:z,x:x,y:y,colorscale:[[0,"#0072B2"],[0.5,"#F5F9FA"],[1,"#D55E00"]],zmid:0,zmin:-(zmax||4),zmax:(zmax||4),xgap:2,ygap:2,
   colorbar:{title:{text:"activity",font:{size:11}},thickness:11,len:.7},hovertemplate:"%{y}<br>%{x}: %{z:.2f}<extra></extra>"}],
   Object.assign({},PBASE,{height:Math.max(320,24*cols.length+120),margin:{l:150,r:20,t:10,b:120},xaxis:{tickangle:-30,automargin:true},yaxis:{automargin:true,title:title}}),PCFG);
 }
 function render(){
  var el="dc-plot",src=$("#dc-src");
  if(mode==="tf"&&tf){
   // transpose: rows=TFs (y), cols=contrasts (x)
   var z=tf.tfs.map(function(_,ti){return tf.contrasts.map(function(_,ci){return tf.act[ci][ti]})});
   heat(el,tf.tfs,tf.contrasts,z,"transcription factor",4);
   src.innerHTML="Transcription-factor activity by decoupleR ULM over CollecTRI, on DESeq2 log2FC (Supplementary Table 2). ATF4 and other ISR factors activate in stem cells, not HEK293. Positive = activated.";
  }else if(mode==="prog"&&prog){
   var z2=prog.pathways.map(function(_,pi){return prog.contrasts.map(function(_,ci){return prog.act[ci][pi]})});
   heat(el,prog.pathways,prog.contrasts,z2,"PROGENy pathway",5);
   src.innerHTML="Pathway activity by decoupleR MLM over PROGENy, on the same log2FC. Positive = pathway activated.";
  }else{ // ISR gene scatter
   var C=rna.cols,rows=rna.rows,ix={};C.forEach(function(c,i){ix[c]=i});
   var use=rows.filter(function(r){return isr.indexOf(r[ix.gene])>=0});
   var x=[],y=[],t=[],col=[];
   use.forEach(function(r){var z=r[ix.ips_zn_fc],h=r[ix.ips_hb_fc];if(z==null||h==null)return;x.push(z);y.push(h);t.push(r[ix.gene]);col.push(OI.orange)});
   Plotly.newPlot(el,[{type:"scatter",mode:"markers+text",x:x,y:y,text:t,textposition:"top center",textfont:{size:10,color:"#40505F"},marker:{size:11,color:col,opacity:.85},
    hovertemplate:"<b>%{text}</b><br>ZNF598 KD %{x:.2f}<br>HBS1L KD %{y:.2f}<extra></extra>"}],
    Object.assign({},PBASE,{height:460,xaxis:gax("ZNF598 KD log2FC (stem cells)"),yaxis:gax("HBS1L KD log2FC (stem cells)"),
     shapes:[{type:"line",x0:0,x1:0,y0:-1,y1:6,line:{color:"#cdd",width:1}},{type:"line",x0:-1,x1:6,y0:0,y1:0,line:{color:"#cdd",width:1}}]}),PCFG);
   src.innerHTML="ATF4 / ISR target genes (Fig. 4d, Supplementary Table 2), log2FC under each knockdown in stem cells. Nearly all move up together, the shared ISR response.";
   hiSel(SEL);
  }
 }
 function hiSel(g){/* highlight handled by re-render for scatter only */}
 $$('#stress .chip[data-dv]').forEach(function(c){c.onclick=function(){$$('#stress .chip[data-dv]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");mode=c.getAttribute("data-dv");render()}});
 $("#rx-q").addEventListener("input",function(e){if(e.target.value.trim())selectGene(e.target.value.trim().toUpperCase())});
 onSel(function(g){/* if gene is a TF present, could annotate; keep simple */ });
 render();
}

/* ========= TOOL 4: GSEApy ========= */
function initGSEA(){
 var G=DATA.gsea; if(!G){$("#gsea-bars").innerHTML="GSEA data unavailable.";return}
 var lib="Reactome_2022";
 function clean(t){return t.replace(/ R-HSA-\d+$/,"").replace(/ \(GO:\d+\)$/,"")}
 function render(){
  var d=G[lib]; if(!d)return;
  var terms=d.terms.slice().sort(function(a,b){return a.nes-b.nes});
  var neg=terms.filter(function(t){return t.nes<0}).slice(0,10);
  var pos=terms.filter(function(t){return t.nes>0}).slice(-6);
  var show=neg.concat(pos);
  var y=show.map(function(t){return clean(t.term)});
  var x=show.map(function(t){return t.nes});
  var col=show.map(function(t){return t.nes<0?DOWN:UP});
  var full=show.map(function(t){return t.term});
  var bars=$("#gsea-bars"),leg=document.getElementById("gsea-dir");
  if(!leg){leg=document.createElement("div");leg.id="gsea-dir";leg.style.cssText="display:flex;justify-content:space-between;font-size:11.5px;font-weight:600;margin:0 0 4px 0";
   leg.innerHTML='<span style="color:'+DOWN+'">&#9664; more essential in stem cells</span><span style="color:'+UP+'">more essential in HEK293 &#9654;</span>';
   bars.parentNode.insertBefore(leg,bars);}
  Plotly.newPlot("gsea-bars",[{type:"bar",orientation:"h",x:x,y:y,marker:{color:col},customdata:show.map(function(t){return [t.fdr,t.size,t.term]}),
   hovertemplate:"%{y}<br>NES %{x:.2f}, FDR %{customdata[0]}, "+"%{customdata[1]} genes<extra></extra>"}],
   Object.assign({},PBASE,{height:460,margin:{l:270,r:16,t:10,b:46},xaxis:gax("Normalized enrichment score (NES)"),yaxis:{automargin:true,tickfont:{size:11}},
    shapes:[{type:"line",x0:0,x1:0,y0:-0.5,y1:show.length-0.5,line:{color:"#8aa",width:1}}]}),PCFG);
  $("#gsea-bars").on("plotly_click",function(ev){runFor(ev.points[0].customdata[2])});
  runFor(full[0]);
 }
 function runFor(term){
  var d=G[lib],rec=d.runs[term];
  if(!rec){ // fallback by cleaned match
   var k=Object.keys(d.runs).filter(function(kk){return clean(kk)===clean(term)})[0]; rec=k?d.runs[k]:null; if(k)term=k;
  }
  if(!rec){$("#gsea-run").innerHTML="";$("#gsea-lead").textContent="";return}
  var RES=rec.RES,xs=RES.map(function(_,i){return i});
  Plotly.newPlot("gsea-run",[{type:"scatter",mode:"lines",x:xs,y:RES,line:{color:OI.green,width:2},fill:"tozeroy",fillcolor:"rgba(0,158,115,.12)",hovertemplate:"rank %{x}, ES %{y:.3f}<extra></extra>"}],
   Object.assign({},PBASE,{height:260,margin:{l:52,r:14,t:30,b:40},title:{text:clean(term).slice(0,62),font:{size:13,family:"Inter"}},
    xaxis:gax("gene rank (stem-selective to HEK-selective)"),yaxis:gax("running enrichment")}),PCFG);
  var t=d.terms.filter(function(x){return x.term===term})[0],lead=t?t.genes:[];
  $("#gsea-lead").innerHTML="<b>Leading-edge genes:</b> "+lead.slice(0,22).map(function(g){return '<a href="#" data-g="'+g+'" style="font-family:var(--mono);font-size:12px">'+g+'</a>'}).join(", ");
  $$("#gsea-lead a").forEach(function(a){a.onclick=function(e){e.preventDefault();selectGene(a.getAttribute("data-g"))}});
 }
 $$('#enrich .chip[data-gl]').forEach(function(c){c.onclick=function(){$$('#enrich .chip[data-gl]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");lib=c.getAttribute("data-gl");render()}});
 render();
}

/* ========= TOOL 5: sequence logo + pauses ========= */
function initMotif(){
 var L=DATA.logo,P=DATA.pauses;
 var baseColor={A:"#009E73",C:"#0072B2",G:"#E69F00",T:"#D55E00"};
 var cur="RING_start";
 function drawLogo(){
  var lg=L.logos[cur]; if(!lg){$("#logo").innerHTML="";return}
  var bits=lg.bits,bases=lg.bases,n=lg.n,Ln=lg.L;
  var W=Math.max(520,Ln*34),H=160,pad=26,cw=(W-pad*2)/Ln,maxBits=2;
  var svg='<svg width="100%" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" font-family="JetBrains Mono,monospace">';
  svg+='<line x1="'+pad+'" y1="'+(H-26)+'" x2="'+(W-pad)+'" y2="'+(H-26)+'" stroke="#C7DBDE"/>';
  for(var i=0;i<Ln;i++){
   var col=bits[i].map(function(v,j){return [bases[j],v]}).sort(function(a,b){return a[1]-b[1]});
   var yb=H-26;
   for(var k=0;k<col.length;k++){var b=col[k][0],v=col[k][1];if(v<=0.01)continue;
     var h=(v/maxBits)*(H-52);var x=pad+i*cw;
     svg+='<text x="'+(x+cw/2)+'" y="'+yb+'" font-size="100" font-weight="700" fill="'+baseColor[b]+'" text-anchor="middle" transform="translate(0,0) scale(1,'+(h/72)+')" transform-origin="'+(x+cw/2)+'px '+yb+'px" style="transform-box:fill-box">'+b+'</text>';
     yb-=h;
   }
   svg+='<text x="'+(pad+i*cw+cw/2)+'" y="'+(H-10)+'" font-size="10" fill="#5A6A78" text-anchor="middle">'+(i+1)+'</text>';
  }
  svg+='<text x="12" y="'+(H/2)+'" font-size="11" fill="#5A6A78" transform="rotate(-90 12 '+(H/2)+')" text-anchor="middle">bits</text>';
  svg+='</svg>';
  $("#logo").innerHTML=svg;
  var names={RING_start:"ZNF598 RING increased start-site pauses (first 5 codons)",RING_internal:"ZNF598 RING increased internal pauses",KD_all:"ZNF598 knockdown increased pauses"};
  $("#logo-src").innerHTML="Information-content logo (bits) from "+n+" deposited nucleotide contexts: <b>"+names[cur]+"</b> (Supplementary Table 4). The first three positions resolve to A, T, G, the conserved start codon. Logo convention after Schneider &amp; Stephens (1990).";
 }
 $$('#motif .chip[data-lg]').forEach(function(c){c.onclick=function(){$$('#motif .chip[data-lg]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");cur=c.getAttribute("data-lg");drawLogo()}});
 drawLogo();
 // pause scatter
 var C={},rows=P.rows;P.cols.forEach(function(c,i){C[c]=i});
 var histRe=/^H[1-4][-A-Z0-9]*$|^H2A|^H2B|^HIST/;
 var pc="RING",pf="all";
 function g(r,k){return r[C[k]]}
 function pscatter(){
  var r=rows.filter(function(x){return g(x,"cond")===pc&&g(x,"pausing")==="increased"});
  if(pf==="start")r=r.filter(function(x){return g(x,"pos")<=5});
  if(pf==="hist")r=r.filter(function(x){return histRe.test(g(x,"sym")||"")});
  var x=r.map(function(e){return g(e,"pos")}),y=r.map(function(e){return Math.log2(g(e,"or"))}),t=r.map(function(e){return g(e,"sym")+" ("+g(e,"codon")+" @ codon "+g(e,"pos")+")"});
  var col=r.map(function(e){var st=g(e,"pos")<=5,h=histRe.test(g(e,"sym")||"");return h?OI.orange:(st?OI.verm:OI.grey)});
  var sz=r.map(function(e){return histRe.test(g(e,"sym")||"")?10:(g(e,"pos")<=5?6:4)});
  var tr=[{type:"scattergl",mode:"markers",x:x,y:y,text:t,marker:{size:sz,color:col,opacity:.75},hovertemplate:"<b>%{text}</b><br>log2 OR %{y:.2f}<extra></extra>"}];
  if(SEL){var m=r.filter(function(e){return (g(e,"sym")||"").toUpperCase()===SEL});if(m.length)tr.push({type:"scatter",mode:"markers",x:m.map(function(e){return g(e,"pos")}),y:m.map(function(e){return Math.log2(g(e,"or"))}),marker:{size:14,color:"#0B1F2A",symbol:"circle-open",line:{width:2}},showlegend:false,hovertemplate:"<b>"+SEL+"</b> codon %{x}<extra></extra>"})}
  Plotly.newPlot("px-plot",tr,Object.assign({},PBASE,{height:420,xaxis:gax("codon position along ORF (log)",{type:"log"}),yaxis:gax("log2 odds ratio"),
   annotations:[{x:0.01,y:0.98,xref:"paper",yref:"paper",xanchor:"left",showarrow:false,bgcolor:"rgba(245,249,250,.85)",font:{size:11.5,color:"#40505F"},
    text:(pc==="RING"?"ZNF598 RING: "+r.filter(function(e){return g(e,"pos")<=5}).length+" of "+r.length+" pauses at codons 1-5":"ZNF598 KD: pauses spread along the ORF")}]}),PCFG);
 }
 $$('#motif .chip[data-pc]').forEach(function(c){c.onclick=function(){$$('#motif .chip[data-pc]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");pc=c.getAttribute("data-pc");pscatter()}});
 $$('#motif .chip[data-pf]').forEach(function(c){c.onclick=function(){$$('#motif .chip[data-pf]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");pf=c.getAttribute("data-pf");pscatter()}});
 pscatter();
 onSel(function(){pscatter()});
 // GO table
 var go=DATA.figs&&DATA.figs.f5h;if(go){var ci={};go.cols.forEach(function(c,i){ci[c]=i});
  var h='<table class="dt"><tr><th style="text-align:left">GO term</th><th>Genes</th><th>Fold</th></tr>';
  go.rows.forEach(function(r){h+='<tr><td style="text-align:left;white-space:normal">'+r[ci.Description]+'</td><td>'+r[ci.Count]+'</td><td>'+fmt(r[ci.FoldEnrichment],1)+'</td></tr>'});
  $("#px-go").innerHTML=h+'</table>'}
 (function(){ // real feature: codon frequency at RING-increased pause sites, start vs internal
  var inc=rows.filter(function(e){return g(e,"cond")==="RING"&&g(e,"pausing")==="increased"});
  function tally(sub){var m={};sub.forEach(function(e){var c=g(e,"codon");if(!c)return;m[c]=(m[c]||0)+1});return m}
  var startM=tally(inc.filter(function(e){return g(e,"pos")<=5})),intM=tally(inc.filter(function(e){return g(e,"pos")>5}));
  var ns=Object.keys(startM).reduce(function(a,k){return a+startM[k]},0)||1,ni=Object.keys(intM).reduce(function(a,k){return a+intM[k]},0)||1;
  var cods=Object.keys(startM).map(function(c){return [c,(startM[c]/ns)*100]}).sort(function(a,b){return b[1]-a[1]}).slice(0,10).map(function(x){return x[0]});
  Plotly.newPlot("px-feat",[
   {type:"bar",name:"start pauses (codon 1-5)",x:cods,y:cods.map(function(c){return (startM[c]||0)/ns*100}),marker:{color:OI.verm}},
   {type:"bar",name:"internal pauses",x:cods,y:cods.map(function(c){return (intM[c]||0)/ni*100}),marker:{color:OI.grey}}
  ],Object.assign({},PBASE,{height:260,barmode:"group",legend:{orientation:"h",y:1.14,font:{size:11}},margin:{l:48,r:10,t:30,b:46},
   yaxis:gax("% of pause sites"),xaxis:gax("codon at pause site")}),PCFG);
  var fs=$("#px-feat-src");if(fs)fs.innerHTML="A-site codon composition at ZNF598-RING pause sites (Supplementary Table 4). Start-site pauses (first five codons) carry a distinct codon profile, rich in alanine (GCN) codons of nascent N-termini, versus the broader spread at internal pauses. The initiator AUG itself is shown in the sequence logo above.";
 })()
}

/* ========= SCREEN TABLE ========= */
function initScreens(){
 var S=DATA.screens,scr=S.screens,genes=S.genes;
 var st={cl:"all",ess:false,sort:0,asc:true};
 var tbl=$("#sx-tbl");
 $$('#screens .chip[data-sv]').forEach(function(c){c.onclick=function(){$$('#screens .chip[data-sv]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");var v=c.getAttribute("data-sv");$("#sv-table-wrap").style.display=v==="table"?"":"none";$("#sv-map-wrap").style.display=v==="map"?"":"none";if(v==="map"&&window.__cmpRender)window.__cmpRender()}});
 function rows(){
  var out=[];
  genes.forEach(function(g){
   if(st.cl!=="all"&&g.cl!==st.cl)return;
   if(st.ess){if(!(g.p[0]!==null&&g.p[0]<=0.1&&g.fc[0]<0))return}
   out.push(g)});
  out.sort(function(a,b){var av,bv;if(st.sort==="g"){return st.asc?a.g.localeCompare(b.g):b.g.localeCompare(a.g)}if(st.sort==="cl"){return st.asc?(a.cl||"").localeCompare(b.cl||""):(b.cl||"").localeCompare(a.cl||"")}av=a.fc[st.sort];bv=b.fc[st.sort];if(av===null)av=99;if(bv===null)bv=99;return st.asc?av-bv:bv-av});
  return out}
 function render(){
  var r=rows();
  var h='<tr><th data-c="g">Gene</th><th data-c="cl">Group</th>'+scr.map(function(s,i){return '<th data-c="'+i+'" title="'+s[1]+'">'+s[0].replace("_"," ")+'</th>'}).join("")+'</tr>';
  r.slice(0,400).forEach(function(g){
   h+='<tr data-g="'+g.g+'"><td class="g">'+g.g+'</td><td style="text-align:left"><span class="pill" style="background:'+(CLR[g.cl]||"#ccc")+'22;color:'+(CLR[g.cl]||"#555")+'">'+g.cl+'</span></td>';
   g.fc.forEach(function(v,i){var sig=g.p[i]!==null&&g.p[i]<=0.1;h+='<td class="'+(v<0?"lfc-neg":"lfc-pos")+'" style="'+(sig?"":"opacity:.42")+'">'+fmt(v)+'</td>'});
   h+='</tr>'});
  tbl.innerHTML=h;
  $("#sx-count").innerHTML=r.length+" genes"+(r.length>400?" (first 400)":"");
  $$("th",tbl).forEach(function(t){var c=t.getAttribute("data-c");c=(c==="g"||c==="cl")?c:+c;t.classList.toggle("sorted",c===st.sort);t.classList.toggle("asc",c===st.sort&&st.asc);t.onclick=function(){if(st.sort===c)st.asc=!st.asc;else{st.sort=c;st.asc=(c==="g"||c==="cl")}render()}});
  $$("tr[data-g]",tbl).forEach(function(tr){tr.onclick=function(){selectGene(tr.getAttribute("data-g"))}});
  markSel(SEL);
 }
 function detail(name){
  var g=genes.filter(function(x){return x.g===name})[0];if(!g){$("#sx-det").classList.remove("on");return}
  var d=$("#sx-det");d.classList.add("on");
  var ess=g.ess?('<span class="pill">DepMap common-essential: '+(g.ess.DepMap?"yes":"no")+'</span> <span class="pill">WTC11 hiPS: '+(g.ess.WTC11?"hit":"no")+'</span>'+(g.ess.i3N!==undefined?' <span class="pill">i3Neuron: '+(g.ess.i3N?"hit":"no")+'</span>':'')):'';
  d.innerHTML='<h3>'+g.g+' <span class="pill" style="background:'+(CLR[g.cl]||"#ccc")+'22;color:'+(CLR[g.cl]||"#555")+'">'+CLN[g.cl]+'</span></h3><div class="muted" style="margin-bottom:8px">Gene-level log2 fold-change across all eight screens (Fig. 1d). Bold bars significant at P &le; 0.1. '+ess+'</div><div id="sx-bar" class="plot" style="min-height:300px"></div>';
  var x=scr.map(function(s){return s[1]}),y=g.fc,col=y.map(function(v,i){var sig=g.p[i]!==null&&g.p[i]<=0.1;return v<0?(sig?DOWN:DOWN+"66"):(sig?UP:UP+"66")});
  Plotly.newPlot("sx-bar",[{type:"bar",x:x,y:y,marker:{color:col},hovertemplate:"%{x}<br>LFC %{y:.2f}<extra></extra>"}],
   Object.assign({},PBASE,{xaxis:gax("",{tickangle:-28}),yaxis:gax("log2 fold-change"),margin:{l:58,r:14,t:10,b:96},shapes:[{type:"line",x0:-0.5,x1:x.length-0.5,y0:0,y1:0,line:{color:"#8aa",width:1}}]}),PCFG);
 }
 function markSel(g){$$("tr[data-g]",tbl).forEach(function(tr){tr.classList.toggle("sel",tr.getAttribute("data-g")===g)});
  var row=g?$('tr[data-g="'+g+'"]',tbl):null;}
 $$('#screens .chip[data-cl]').forEach(function(c){c.onclick=function(){$$('#screens .chip[data-cl]').forEach(function(x){x.classList.remove("on")});c.classList.add("on");st.cl=c.getAttribute("data-cl");render()}});
 $("#sx-ess").onclick=function(){st.ess=!st.ess;this.classList.toggle("on",st.ess);render()};
 onSel(function(g){markSel(g);if(g){detail(g);if(SEL_USER){var row=$('tr[data-g="'+g+'"]',tbl);if(row)row.scrollIntoView({block:"nearest"})}}});
 render();
 setTimeout(function(){selectGene("ZNF598",false)},80);
}

/* ========= CELL-TYPE MAP ========= */
function initCompare(){
 var S=DATA.screens,scr=S.screens,genes=S.genes,hl=["ZNF598","HBS1L","PELO","ASCC3","N4BP2","EDF1","EEF1A2","EIF4G2"];
 var xs=$("#cmp-x"),ys=$("#cmp-y");
 var opt=scr.map(function(s,i){return '<option value="'+i+'">'+s[1]+'</option>'}).join("");
 xs.innerHTML=opt;ys.innerHTML=opt;xs.value="1";ys.value="0";
 function render(){
  var xi=+xs.value,yi=+ys.value;
  var pts=genes.filter(function(g){return g.fc[xi]!==null&&g.fc[yi]!==null});
  var traces=[];
  Object.keys(CLR).forEach(function(cl){var sub=pts.filter(function(g){return g.cl===cl});
   traces.push({type:"scattergl",mode:"markers",name:CLN[cl],x:sub.map(function(g){return g.fc[xi]}),y:sub.map(function(g){return g.fc[yi]}),text:sub.map(function(g){return g.g}),marker:{size:6,color:CLR[cl],opacity:.72},hovertemplate:"<b>%{text}</b><br>"+scr[xi][1]+" %{x:.2f}<br>"+scr[yi][1]+" %{y:.2f}<extra></extra>"})});
  var sub=pts.filter(function(g){return hl.indexOf(g.g)>=0||g.g===SEL});
  traces.push({type:"scatter",mode:"markers+text",x:sub.map(function(g){return g.fc[xi]}),y:sub.map(function(g){return g.fc[yi]}),text:sub.map(function(g){return g.g}),textposition:"top center",textfont:{size:11,color:"#0B1F2A"},marker:{size:9,color:"#0B1F2A",symbol:"circle-open",line:{width:2}},hoverinfo:"skip",showlegend:false});
  var all=pts.map(function(g){return g.fc[xi]}).concat(pts.map(function(g){return g.fc[yi]}));
  var mn=Math.min.apply(null,all)-0.5,mx=Math.max.apply(null,all)+0.5;
  Plotly.newPlot("cmp-plot",traces,Object.assign({},PBASE,{height:520,showlegend:true,legend:{orientation:"h",y:1.08,font:{size:12}},xaxis:gax(scr[xi][1]+" (log2 FC)"),yaxis:gax(scr[yi][1]+" (log2 FC)"),shapes:[{type:"line",x0:mn,y0:mn,x1:mx,y1:mx,line:{color:"#8aa",width:1,dash:"dash"}}]}),PCFG);
  $("#cmp-leg").innerHTML='<span>Points off the diagonal diverge between contexts. Labeled: rescue factors'+(SEL?" and "+SEL:"")+".</span>";
  $("#cmp-plot").on("plotly_click",function(ev){var t=ev.points[0].text;if(t)selectGene(t)});
 }
 window.__cmpRender=render;
 xs.onchange=render;ys.onchange=render;
 onSel(function(){if($("#sv-map-wrap").style.display!=="none")render()});
 render();
}

/* ========= ASK ========= */
var ENDPOINT=(function(){try{return window.ARTEMIS_QA_ENDPOINT||localStorage.getItem("artemis_qa_endpoint")||""}catch(e){return ""}})();
function initAsk(){
 var ex=["Why are stem cells more sensitive to ZNF598 loss than HEK293 cells?","What is a start-site ribosome collision and how does ZNF598 detect it?","Which stress response is triggered when ribosome rescue fails, and how was it reversed?","Why are histone mRNAs especially affected?"];
 $("#qa-ex").innerHTML=ex.map(function(q){return "<button>"+q+"</button>"}).join("");
 $$("#qa-ex button").forEach(function(b){b.onclick=function(){$("#qa-in").value=b.textContent;ask()}});
 $("#qa-go").onclick=ask;
 function ask(){
  var q=$("#qa-in").value.trim();if(!q)return;
  var ans=$("#qa-ans"),body=$("#qa-body"),cites=$("#qa-cites");
  ans.classList.add("on");cites.innerHTML="";
  if(!ENDPOINT){body.innerHTML="The question-and-answer service is not connected yet (the host is still being decided). Every number on this page is already computed from the paper's deposited data, so you can explore all five tools above in the meantime.";return}
  body.innerHTML='<span class="spin"></span>Reading the paper and its data...';
  fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q})})
   .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})
   .then(function(d){body.textContent=d.answer||"No answer returned.";if(d.sources&&d.sources.length)cites.innerHTML="<b>Grounded in:</b> "+d.sources.join("; ");if(d.model)cites.innerHTML+=(cites.innerHTML?"<br>":"")+'<span class="muted">Answered by '+d.model+".</span>"})
   .catch(function(e){body.innerHTML="The question-and-answer service is not reachable right now ("+e.message+"). You can still explore every tool on this page; all numbers come from the paper's deposited data."});
 }
}
