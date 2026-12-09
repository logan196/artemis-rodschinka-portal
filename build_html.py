loader=open('/tmp/loader.html').read()
heroart=open('/tmp/heroart.svg').read()
HEAD='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ribosome rescue in human stem cells | Artemis Biolabs interactive companion</title>
<meta name="description" content="An interactive, data-driven Artemis Biolabs companion to Rodschinka et al. (Nat Struct Mol Biol 2025): comparative CRISPRi screens reveal why human stem cells depend on mRNA translation-coupled quality control. Explore the screen hits, a 3D collided disome, a STRING network, TF and pathway activity, GSEA and the start-codon sequence logo, all from the paper's deposited data.">
<link rel="icon" href="assets/artemis_mark.svg">
<link rel="stylesheet" href="vendor/molstar.css">
<link rel="stylesheet" href="loader.css">
<link rel="stylesheet" href="portal.css">
<script>
// decide loader state immediately (once per session; respect reduced motion / skip)
(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search),r=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,seen=sessionStorage.getItem("artemis_rod_load");if(r||seen||q.has("skip"))d.classList.add("noload");}catch(e){document.documentElement.classList.add("noload");}})();
</script>
</head><body id="top">
'''
NAV='''<header class="top"><a class="lock" href="#top" aria-label="Artemis Biolabs"><img src="assets/artemis_lockup.svg" alt="Artemis Biolabs"></a>
<span class="tag">Interactive companion to a published paper</span>
<nav aria-label="Sections">
<a href="#abstract">Abstract</a>
<a href="#findings"><b>1</b>Findings</a>
<a href="#structure"><b>2</b>3D structure</a>
<a href="#network"><b>3</b>Network</a>
<a href="#screens"><b>4</b>Screens</a>
<a href="#stress"><b>5</b>Stress</a>
<a href="#enrich"><b>6</b>Enrichment</a>
<a href="#motif"><b>7</b>Start codon</a>
<a href="#ask"><b>8</b>Ask</a>
<a href="#methods">Methods</a>
</nav></header>
'''
HERO='''<section class="hero">
<div class="wrap">
 <div>
  <div class="eyebrow">Artemis Biolabs reanalysis portal</div>
  <h1>Why human stem cells live or die by ribosome rescue</h1>
  <p class="lede">Every cell runs the same protein-making machinery, yet a quality-control system that clears collided ribosomes is life or death for stem cells and barely matters elsewhere. Explore the real data behind that result: the 3D collision, the dependency network, the stress response, and the start-codon signature.</p>
  <div class="cta"><a class="btn" href="#structure">Explore the data</a><a class="btn ghost" href="https://doi.org/10.1038/s41594-025-01616-3" target="_blank" rel="noopener">Read the paper</a></div>
 </div>
 <div class="hero-art">%s</div>
</div>
<div class="wrap">
 <div class="stats">
  <div class="stat"><b>262</b><span>translation genes tested by inducible CRISPRi</span></div>
  <div class="stat"><b>8</b><span>cell contexts compared head to head</span></div>
  <div class="stat"><b>200</b><span>genes essential in stem cells, the most of any context</span></div>
  <div class="stat"><b>704</b><span>mRNAs where ZNF598 loss stalls ribosomes at the start</span></div>
  <div class="stat"><b>41</b><span>histone mRNAs among them, tying rescue to the cell cycle</span></div>
 </div>
 <p class="cite-line">Interactive companion to: Rodschinka G, Forcelloni S, Kuhner FM, Wani S, Riemenschneider H, Edbauer D, Behrens A, Nedialkova DD. <b>Comparative CRISPRi screens reveal a human stem cell dependence on mRNA translation-coupled quality control.</b> Nature Structural &amp; Molecular Biology 32, 1932-1946 (2025). DOI <a href="https://doi.org/10.1038/s41594-025-01616-3" target="_blank" rel="noopener">10.1038/s41594-025-01616-3</a>. Open access, CC BY 4.0. Built by Artemis Biolabs from the paper and its deposited data (GEO GSE246419, PRIDE PXD044928); the findings belong to the original authors.</p>
</div>
</section>
'''%heroart
GENEBAR='''<div class="wrap" style="padding-top:22px"><div class="genebar">
<span class="gb-l">Track a gene</span>
<input id="gb-in" type="text" placeholder="e.g. ZNF598, HBS1L, ATF4, H1-5" autocomplete="off">
<span class="gb-cur" id="gb-cur" style="display:none"></span>
<button class="gb-clear" id="gb-clear" title="clear" style="display:none">&times;</button>
</div><p class="muted" style="text-align:center;margin-top:8px">Selecting a gene highlights it in the table, the network, the structure and the plots below.</p></div>
'''
def sec(id,ch,sub,title,body,tool=None,cls=""):
    tb=f'<span class="toolbadge">{tool}</span>' if tool else ''
    return f'<section id="{id}" class="{cls}"><div class="wrap">{tb}<div class="eyebrow"><span class="ch">{ch}</span>{sub}</div><h2>{title}</h2>{body}</div></section>'
ABS=sec('abstract','A','Structured abstract','What the study asked, and what it found','''<div class="abs">
<div class="c"><h4>Objective</h4><p>Ask whether genes that build and safeguard the protein-synthesis machinery are needed equally across human cell types, or whether identical perturbations have cell-type-specific consequences.</p></div>
<div class="c"><h4>Methods</h4><p>Inducible CRISPR interference screens of 262 translation-related genes in human iPS cells, HEK293, neural progenitors, neurons and cardiomyocytes, with RNA-seq, ribosome profiling, proteomics and reporter assays.</p></div>
<div class="c"><h4>Results</h4><p>Core ribosomal proteins and factors are broadly essential, but ribosome-rescue factors (ZNF598, HBS1L, PELO, ASCC3) are critical only in stem cells. Their loss triggers a cytotoxic integrated stress response; a dead ZNF598 stalls ribosomes at start codons on highly initiated mRNAs, including histones.</p></div>
<div class="c"><h4>Conclusion</h4><p>Cell identity shapes which translation quality-control pathways are essential. Human stem cells depend on ZNF598-mediated detection of ribosome collisions during translation initiation.</p></div>
</div>''')
FIND=sec('findings','1','Key findings','Six results, in plain language','''<div class="findings">
<div class="fc rv"><div class="pl"><i>a</i>Comparative screens</div><h3>Stem cells are the most sensitive to translation perturbations</h3><p>Across eight contexts, 200 of 262 genes (76%) scored as essential in stem cells, versus 176 (67%) in HEK293 and 175 (67%) in neural progenitors.</p><p class="take"><b>Takeaway.</b> The same genetic hit lands hardest where protein demand is highest.</p></div>
<div class="fc rv"><div class="pl"><i>b</i>Core vs quality control</div><h3>Core machinery is universal; rescue factors are not</h3><p>76 of 79 ribosomal-protein genes were essential in dividing cells and 63 across all contexts, while ribosome-rescue factors were essential only in specific contexts.</p><p class="take"><b>Takeaway.</b> Divergence comes from the repair crew, not the assembly line.</p></div>
<div class="fc rv"><div class="pl"><i>c</i>Not redundancy</div><h3>Stem cell sensitivity is not from backup pathways</h3><p>Knockdown of ZNF598, ASCC3, HBS1L or PELO crippled stem cells but spared HEK293, yet stalling-reporter readthrough rose similarly in both.</p><p class="take"><b>Takeaway.</b> HEK293 tolerance reflects its own chronic stress state.</p></div>
<div class="fc rv"><div class="pl"><i>d</i>Cytotoxic stress</div><h3>Losing rescue factors sets off a lethal stress response</h3><p>ZNF598 or HBS1L loss cut protein synthesis, raised cytotoxicity and switched on ATF4 stress genes in stem cells only; blocking GCN2, PERK or the ISR rescued growth.</p><p class="take"><b>Takeaway.</b> The damage is the stress response itself, and it is reversible.</p></div>
<div class="fc rv"><div class="pl"><i>e</i>Start-site collisions</div><h3>A dead ZNF598 freezes ribosomes at the start codon</h3><p>A catalytically inactive ZNF598 increased pausing at 1,362 codons across 704 mRNAs, 58% within the first five codons, enriched for AUG with strong Kozak motifs.</p><p class="take"><b>Takeaway.</b> ZNF598 polices collisions that happen as translation begins.</p></div>
<div class="fc rv"><div class="pl"><i>f</i>Histones and the cell cycle</div><h3>Highly loaded mRNAs, including histones, are vulnerable</h3><p>Affected mRNAs had short 5' UTRs, high abundance and efficient loading. 41 histone mRNAs showed start-site pauses and ZNF598 defects stalled cells in S phase.</p><p class="take"><b>Takeaway.</b> Fast-loading histone mRNAs tie ribosome rescue to DNA replication.</p></div>
</div>
<h3 style="margin-top:36px">The genes at the center of the story</h3>
<div class="gene-roles">
<div><b>ZNF598</b> E3 ubiquitin ligase that recognizes collided ribosomes and tags the 40S proteins uS10/eS10 to trigger disassembly. The paper's central player in stem cells.</div>
<div><b>ASCC3</b> Helicase of the RQT complex that splits the stalled ribosome once ZNF598 has flagged it. Near-universally essential.</div>
<div><b>HBS1L</b> With PELO, releases ribosomes stuck at the end of broken mRNAs. Essential in stem cells, dispensable in HEK293.</div>
<div><b>PELO</b> Partner of HBS1L in rescuing ribosomes stalled on truncated messages (no-go and non-stop decay).</div>
<div><b>ATF4</b> Master transcription factor of the integrated stress response; its targets switch on when rescue fails in stem cells.</div>
<div><b>GCN2 / PERK</b> Kinases that sense stalled translation and fire the ISR via eIF2-alpha. Inhibiting them rescues stem cell growth.</div>
<div><b>Histones (H1-5, H3C2 and more)</b> Made in a burst during S phase and loaded rapidly, making them prone to start-site collisions.</div>
<div><b>ASCC2 / TRIP4</b> The other two subunits of the human RQT complex that act with ASCC3 to dissociate collided ribosomes.</div>
</div>''')
# TOOL 1 Mol*
STRUCT=sec('structure','2','Tool 1 of 5 &middot; 3D structure','See the collision that ZNF598 detects','''<p>The paper's model centers on a physical object: two ribosomes jammed together. Here is the real cryo-EM structure of a human collided disome and AlphaFold models of the rescue machinery, in an interactive 3D viewer. Rotate, zoom, and switch between structures. The collided disome is a large file, so it loads on demand.</p>
<div class="ctrls">
<label>Show</label>
<span class="chip on" data-struct="AF-Q86UK7">ZNF598 (AlphaFold)</span>
<span class="chip" data-struct="AF-Q8N3C0">ASCC3</span>
<span class="chip" data-struct="AF-Q9Y450">HBS1L</span>
<span class="chip" data-struct="AF-Q9BRX2">PELO</span>
<span class="chip" data-struct="pdb-7QVP">Collided disome 7QVP (20 MB)</span>
</div>
<div id="molstar"><div class="msg-wait" id="ms-wait">Loading the 3D viewer...</div></div>
<div class="src" id="struct-src">Structure: AlphaFold DB model for human ZNF598 (UniProt Q86UK7), colored by per-residue confidence (pLDDT). Mol* viewer (Sehnal et al., Nucleic Acids Res 2021). Disome: PDB 7QVP / EMD-14181, Denk, Tesina & Beckmann, Nat Commun 2022, the human collided disome stalled on XBP1 mRNA that ZNF598 ubiquitinates.</div>
<p class="muted" style="margin-top:12px">Why it matters: ZNF598 reads the composite interface formed only when a trailing ribosome crashes into a stalled leading one. Mutating its RING domain lets that collision persist, which is what the screens show stem cells cannot tolerate.</p>''',
tool="Mol* 3D macromolecular viewer")
# TOOL 2 STRING network
NET=sec('network','3','Tool 2 of 5 &middot; Interaction network','The dependency network of the screen hits','''<p>How do the stem-cell-essential genes relate to one another? This is a STRING functional-association network of the screen hits, laid out as a force-directed graph. Node color shows how much more essential each gene is in stem cells than in HEK293; the ribosome-rescue module sits together. Drag nodes, hover for scores, and click a node to track that gene across every section.</p>
<div class="ctrls">
<label>Color by</label>
<span class="chip on" data-netc="div">Stem-cell selectivity</span>
<span class="chip" data-netc="cl">Functional group</span>
<label style="margin-left:8px">Min confidence</label>
<select id="net-cut"><option value="0.7" selected>0.70 (high)</option><option value="0.9">0.90 (highest)</option><option value="0.4">0.40 (medium)</option></select>
</div>
<div class="legend" id="net-leg"></div>
<div id="cyto"></div>
<div class="src">Network: STRING v12 (Szklarczyk et al., Nucleic Acids Res 2023), Homo sapiens, physical and functional edges at combined score &ge; 0.7. Node set: ribosome-rescue and quality-control genes plus the most stem-cell-selective hits from Supplementary Table 1 / Fig. 1d. Rendered with Cytoscape.js (Franz et al., Bioinformatics 2016).</div>''',
tool="STRING-db + Cytoscape.js")
# SCREENS (table + map)
SCREENS=sec('screens','4','Explore every gene','The full screen, gene by gene','''<p>Each of the 262 genes was scored in eight screens as a log2 fold-change in sgRNA abundance (more negative means more essential). Search, filter and sort the table, or switch to the cell-type map to plot any screen against another. Click a gene anywhere to track it everywhere.</p>
<div class="ctrls">
<span class="chip on" data-sv="table">Gene table</span><span class="chip" data-sv="map">Cell-type map</span>
</div>
<div class="panel" id="sv-table-wrap">
<div class="ctrls">
<label>Group</label><span class="chip on" data-cl="all">All</span><span class="chip" data-cl="RP">Ribosomal</span><span class="chip" data-cl="TF">Factors</span><span class="chip" data-cl="Protein">Protein-assoc</span><span class="chip" data-cl="RNA">RNA-assoc</span>
<span class="chip" id="sx-ess" style="margin-left:6px">Only stem-essential</span>
</div>
<div class="src">Source: Fig. 1d / Supplementary Table 1. LFC = mean of top three sgRNAs; significance by two-sided Mann-Whitney vs non-targeting controls (P &le; 0.1; faint = not significant). <span id="sx-count"></span></div>
<div class="tw"><table class="dt" id="sx-tbl"></table></div>
<div class="gdetail" id="sx-det"></div>
</div>
<div class="panel" id="sv-map-wrap" style="display:none">
<div class="ctrls"><label>X</label><select id="cmp-x"></select><label>Y</label><select id="cmp-y"></select></div>
<div class="legend" id="cmp-leg"></div>
<div id="cmp-plot" class="plot"></div>
<div class="src">Source: Fig. 1d / Supplementary Table 1. Dashed line is y = x; points off the diagonal diverge between the two contexts. Rescue factors are labeled.</div>
</div>''')
# TOOL 3 decoupler
STRESS=sec('stress','5','Tool 3 of 5 &middot; TF and pathway activity','The stress response, inferred from expression','''<p>When rescue fails, stem cells mount an ATF4-driven integrated stress response. Rather than read single genes, we infer regulator activity from the whole knockdown transcriptome with decoupleR: transcription-factor activity from CollecTRI and pathway activity from PROGENy. The ISR transcription factors light up in stem cells but not HEK293.</p>
<div class="ctrls">
<span class="chip on" data-dv="tf">Transcription-factor activity (CollecTRI)</span>
<span class="chip" data-dv="prog">Pathway activity (PROGENy)</span>
<span class="chip" data-dv="isr">ISR genes (RNA-seq)</span>
<label style="margin-left:8px">Find gene</label><input type="text" id="rx-q" placeholder="e.g. ATF4">
</div>
<div id="dc-plot" class="plot"></div>
<div class="src" id="dc-src">Activity scores by decoupleR 2.2 (Badia-i-Mompel et al., Bioinform Adv 2022): univariate linear model (ULM) over CollecTRI (Muller-Dott et al., Nucleic Acids Res 2023), multivariate linear model over PROGENy (Schubert et al., Nat Commun 2018), run on the DESeq2 log2 fold-changes from Supplementary Table 2. Positive = activated.</div>
<p class="muted" style="margin-top:12px">Why it matters: the readout is cell-type-specific activation of ATF4 and the ISR, the exact signature the paper links to stem-cell death when ribosome rescue is lost.</p>''',
tool="decoupleR (CollecTRI + PROGENy)")
# TOOL 4 GSEA
ENRICH=sec('enrich','6','Tool 4 of 5 &middot; Gene-set enrichment','What is selectively essential in stem cells','''<p>Ranking all 262 genes by how much more essential they are in stem cells than in HEK293, we run GSEA (preranked) against Reactome and GO Biological Process. Pathways enriched at the stem-cell end are the processes stem cells uniquely cannot do without. Click a bar to see its running enrichment score and leading-edge genes.</p>
<div class="ctrls">
<label>Gene sets</label>
<span class="chip on" data-gl="Reactome_2022">Reactome</span>
<span class="chip" data-gl="GO_Biological_Process_2021">GO Biological Process</span>
</div>
<div class="cols-37">
<div><div id="gsea-bars" class="plot" style="min-height:420px"></div></div>
<div><div id="gsea-run" class="plot" style="min-height:300px"></div><div id="gsea-lead" class="muted" style="margin-top:10px"></div></div>
</div>
<div class="src">GSEA preranked by GSEApy 1.3 (Fang et al., Bioinformatics 2023), 1000 permutations, rank = hiPSC minus HEK293 screen LFC (Supplementary Table 1). Negative NES = enriched among stem-cell-selective dependencies. Gene sets from Enrichr (Reactome 2022, GO BP 2021). FDR shown per term; a 262-gene list is small, so treat weak FDRs as exploratory.</div>''',
tool="GSEApy preranked GSEA")
# TOOL 5 seqlogo + pauses
MOTIF=sec('motif','7','Tool 5 of 5 &middot; Sequence and pause analysis','The start-codon signature','''<p>Ribosome profiling pinpoints where ribosomes stall. A dead ZNF598 causes a burst of pausing right at start codons. We built a sequence logo from the real nucleotide contexts of those pause sites: the AUG start codon stands out, fully conserved, with the Kozak context around it. Below, every significant pause is plotted by its position along the mRNA.</p>
<h3>Sequence logo of pause-site contexts</h3>
<div class="ctrls">
<span class="chip on" data-lg="RING_start">ZNF598 RING, start-site pauses</span>
<span class="chip" data-lg="RING_internal">ZNF598 RING, internal pauses</span>
<span class="chip" data-lg="KD_all">ZNF598 knockdown</span>
</div>
<div class="seqlogo"><div id="logo" style="min-height:170px"></div></div>
<div class="src" id="logo-src">Information-content sequence logo (bits) built from the deposited nucleotide-context strings in Supplementary Table 4. Logo convention after Schneider &amp; Stephens (Nucleic Acids Res 1990).</div>
<h3 style="margin-top:30px">Where the ribosomes get stuck</h3>
<div class="ctrls">
<label>Condition</label><span class="chip on" data-pc="RING">ZNF598 RING</span><span class="chip" data-pc="KD">ZNF598 knockdown</span>
<label style="margin-left:8px">Show</label><span class="chip on" data-pf="all">All</span><span class="chip" data-pf="start">Start-site</span><span class="chip" data-pf="hist">Histones</span>
</div>
<div id="px-plot" class="plot"></div>
<div class="src" id="px-src">Differential pausing by two-sided Fisher exact test with Benjamini-Hochberg correction (adjusted P &le; 0.01), Supplementary Table 4 / Fig. 5d,f. Orange = histone, dark orange = other start-site pause.</div>
<div class="cols2" style="margin-top:8px">
<div><h4 style="font-family:var(--sans);font-size:14px;color:var(--teal);margin:8px 0">GO processes of start-site pause genes (Fig. 5h)</h4><div id="px-go" class="tw" style="max-height:240px"></div></div>
<div><h4 style="font-family:var(--sans);font-size:14px;color:var(--teal);margin:8px 0">5' UTR length of paused mRNAs (Fig. 6a)</h4><div id="px-feat" class="plot" style="min-height:240px"></div></div>
</div>''',
tool="Custom sequence-logo + pause-site analysis")
ASK=sec('ask','8','Ask the paper','Question and answer, grounded in the data','''<p>Ask a question in plain English. The assistant retrieves relevant passages and data rows, then answers with a current language model and cites the figure or table it draws on, refusing rather than inventing numbers. The Q&A host is still being decided, so this panel degrades gracefully if the endpoint is offline. Every number elsewhere on this page is computed from the paper's deposited data.</p>
<div class="qa">
<div class="ask"><textarea id="qa-in" placeholder="e.g. Why are stem cells more sensitive to ZNF598 loss than HEK293 cells?"></textarea><button class="btn" id="qa-go" style="background:var(--teal);color:#fff;border-color:var(--teal)">Ask</button></div>
<div class="ex" id="qa-ex"></div>
<div class="ans" id="qa-ans"><div class="body" id="qa-body"></div><div class="cites" id="qa-cites"></div></div>
<div class="disc">This panel would send your question and relevant paper excerpts to a rate-limited proxy holding the model key server-side. It is a companion to the paper, not a substitute, and does not represent the original authors.</div>
</div>''')
METHODS=sec('methods','M','How the data were made','Tools and methods','''<p class="muted" style="max-width:82ch">The five interactive tools above were run by Artemis Biolabs on the paper's deposited data. Original wet-lab protocols are in Rodschinka et al. (2025).</p>
<div class="methods">
<div class="m"><h4>Source data</h4><p>CRISPRi screens (Fig. 1d, Supplementary Table 1), RNA-seq differential expression (Supplementary Table 2-3), ribosome pause sites (Supplementary Table 4), and figure source data, all downloaded from the article (CC BY 4.0). Sequencing: GEO <a href="https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE246419" target="_blank" rel="noopener">GSE246419</a>; MS: PRIDE <a href="https://www.ebi.ac.uk/pride/archive/projects/PXD044928" target="_blank" rel="noopener">PXD044928</a>.</p></div>
<div class="m"><h4>Tool 1 &middot; Mol*</h4><p>Mol* web viewer (Sehnal et al., Nucleic Acids Res 49:W431, 2021). Models: AlphaFold DB (Varadi et al., NAR 2024) for ZNF598, ASCC3, HBS1L, PELO; PDB 7QVP / EMD-14181 (Denk et al., Nat Commun 2022) for the human collided disome.</p></div>
<div class="m"><h4>Tool 2 &middot; STRING + Cytoscape.js</h4><p>STRING v12 API (Szklarczyk et al., NAR 51:D638, 2023), Homo sapiens, combined score &ge; 0.7. Rendered as a force-directed graph with Cytoscape.js (Franz et al., Bioinformatics 32:309, 2016).</p></div>
<div class="m"><h4>Tool 3 &middot; decoupleR</h4><p>decoupleR 2.2 (Badia-i-Mompel et al., Bioinform Adv 2:vbac016, 2022). TF activity by ULM over CollecTRI (Muller-Dott et al., NAR 2023); pathway activity by MLM over PROGENy (Schubert et al., Nat Commun 9:20, 2018), on DESeq2 log2 fold-changes.</p></div>
<div class="m"><h4>Tool 4 &middot; GSEApy</h4><p>GSEApy 1.3 preranked GSEA (Fang et al., Bioinformatics 39:btac757, 2023), 1000 permutations, rank = hiPSC minus HEK293 screen LFC. Gene sets: Reactome 2022 and GO BP 2021 via Enrichr.</p></div>
<div class="m"><h4>Tool 5 &middot; Sequence logo</h4><p>Position frequency matrices and information content (bits, small-sample corrected) computed from the deposited nucleotide contexts in Supplementary Table 4; logo convention after Schneider &amp; Stephens (NAR 18:6097, 1990). Pause statistics are the authors' Fisher exact tests.</p></div>
<div class="m"><h4>Build</h4><p>Static site; Plotly.js for charts, Mol* and Cytoscape.js for 3D and network. All values precomputed from the deposited data; no numbers are invented. No emojis, no em dashes, Okabe-Ito palette throughout.</p></div>
<div class="m"><h4>Independence</h4><p>This is an independent interactive companion. The research and all findings belong to Rodschinka et al., Nat Struct Mol Biol (2025), CC BY 4.0. Artemis Biolabs does not claim authorship.</p></div>
</div>''')
FOOT='''<footer><div class="wrap">
<div class="big">Artemis Biolabs</div>
<p>Independent interactive companion to an open-access paper. All findings, figures and data are the work of Rodschinka et al., Nature Structural &amp; Molecular Biology (2025), under CC BY 4.0. DOI <a href="https://doi.org/10.1038/s41594-025-01616-3" target="_blank" rel="noopener">10.1038/s41594-025-01616-3</a>.</p>
<p class="muted">All plots and numbers are generated from the paper's deposited data. No values are invented.</p>
</div></footer>'''
SCRIPTS='<script src="vendor/plotly-cartesian-2.35.2.min.js"></script><script src="vendor/cytoscape.min.js"></script><script src="vendor/molstar.js"></script><script src="app.js"></script></body></html>'
html=HEAD+loader+NAV+HERO+GENEBAR+ABS+FIND+STRUCT+NET+SCREENS+STRESS+ENRICH+MOTIF+ASK+METHODS+FOOT+SCRIPTS
open('index.html','w').write(html)
print('index.html',len(html)//1024,'KB')
