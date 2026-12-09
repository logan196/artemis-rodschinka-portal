# Artemis Biolabs reanalysis portal: human stem-cell dependence on ribosome rescue

An interactive companion to:

> Rodschinka G, Forcelloni S, Kuhner FM, Wani S, Riemenschneider H, Edbauer D, Behrens A, Nedialkova DD. **Comparative CRISPRi screens reveal a human stem cell dependence on mRNA translation-coupled quality control.** *Nature Structural & Molecular Biology* 32, 1932-1946 (2025). DOI [10.1038/s41594-025-01616-3](https://doi.org/10.1038/s41594-025-01616-3). Open access, CC BY 4.0.

Built by Artemis Biolabs from the paper and its deposited data (GEO GSE246419, PRIDE PXD044928). All findings belong to the original authors.

This is a static site. Every number is computed from the paper's deposited supplementary data; nothing is invented.

## Five bioinformatics tools, run on the deposited data

1. **Mol* 3D viewer** of the collided-disome collision interface (PDB 7QVP / EMD-14181) and AlphaFold models of the rescue factors (ZNF598, ASCC3, HBS1L, PELO), colored by pLDDT confidence.
2. **STRING functional-association network** of the screen hits (STRING v12, combined score >= 0.7), rendered with Cytoscape.js and colored by stem-vs-HEK293 dependency.
3. **decoupleR** transcription-factor activity (ULM over CollecTRI) and pathway activity (MLM over PROGENy) on the knockdown RNA-seq log2 fold-changes.
4. **GSEApy** preranked GSEA (Reactome 2022, GO Biological Process 2021) on the stem-minus-HEK293 screen difference, with running enrichment scores and leading-edge genes.
5. **Sequence-logo and pause-site analysis** of ZNF598-dependent ribosome pauses, showing the conserved start codon and A-site codon composition.

Select any gene to highlight it across the table, the network, the structure, and the plots.

## Tools and data sources

- Mol* viewer: Sehnal et al., Nucleic Acids Res 2021.
- Cytoscape.js: Franz et al., Bioinformatics 2016.
- STRING: Szklarczyk et al., Nucleic Acids Res 2023.
- decoupleR: Badia-i-Mompel et al., Bioinformatics Advances 2022. CollecTRI; PROGENy (Schubert et al., Nat Commun 2018).
- GSEApy: Fang et al., Bioinformatics 2023. GSEA: Subramanian et al., PNAS 2005.
- Plotly.js, Inter / Source Serif 4 / JetBrains Mono fonts.

Served as a static site (GitHub Pages). No server-side secrets ship in this repository.
