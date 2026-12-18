# Scientific diagrams

Open **Figure → Scientific diagrams**. Choose a diagram, then use **Load example** to try it. You can also open **Templates** and filter to **Interactive examples**. Each preview opens editable input. For example, [try the tree](../index.html?template=diagram-tree).

1. Paste text or choose a local file. The editor reads it in this tab. Selecting **Load example** overwrites your input.
2. Set options for the chosen diagram. Use **View figure code** to inspect the drawing instructions, validate them or download a [JSON recipe](data-and-code.md).
3. Choose **Build figure**. This replaces the current canvas in one undo step. You can now move labels, change colors, group related marks or set up a [lesson](presenting.md).
4. Check scales, direction, labels and connections against the input. The generated recipe records the drawing, so keep your original input separately for future analysis. Use **Save project** to retain manual changes.

There are 11 layouts across eight diagram families. The examples use illustrative values. The importer accepts up to two million characters. The resulting recipe must fit 400 objects, 400 connections and 12,000 pixels per side. Large or crowded inputs may need to be split into panels.

## Annotation maps

For **Circular plasmid map** or **Linear plasmid map**, use one existing [GenBank record](https://www.ncbi.nlm.nih.gov/genbank/samplerecord/) with a LOCUS name and length in bp, followed by FEATURES in standard column positions. The editor reads up to 48 annotations, skipping the source feature and sequence data. Labels come from the first label, gene or product qualifier, falling back to the feature key. Locations must be contiguous, one-based inclusive ranges such as `20..90` or `complement(20..90)`. Compound locations, partial boundaries and origin-spanning joins are unsupported.

## Phylogenetic trees

Paste one [Newick tree](https://phylipweb.github.io/phylip/newicktree.html) with 2 to 60 leaves and a terminal semicolon. Include nonnegative lengths on every branch or omit all lengths. With lengths, horizontal distance represents accumulated length. Without them, each edge contributes one unit. Use single quotes for names with spaces and double any internal apostrophes.

```text
((Mouse:0.3,Rat:0.4):0.4,(Frog:0.5,Zebrafish:0.7):0.3);
```

Choose color icons, silhouettes or text alone. Matching uses the local original organism icons. Unmatched leaves keep their labels. Silhouettes use the branch color. Check the identity of every matched organism.

## Gene structures, protein domains and chromosomes

Use tab-separated rows with up to 155 intervals. The examples show where tabs belong.

| Diagram | Input and coordinate system |
|---|---|
| Gene structure | [BED](https://genome.ucsc.edu/FAQ/FAQformat.html) with 3 to 6 columns or BED12 blocks, zero-based start and exclusive end. A shared name groups exons on a track. BED3 groups by chromosome. GFF3 uses one-based inclusive exon coordinates and groups by Parent or ID. Use one chromosome. Displayed axis bounds use BED coordinates. |
| Protein domains | Use `name`, `start`, `end` and optionally `color` as columns. The header is optional. Positions are one-based inclusive. Use hex colors such as `#0072b2`. Supply total protein length to show a tail beyond the last domain. |
| Chromosome ideograms | Five columns without a header give chromosome, zero-based start, exclusive end, band and stain. Supported stains are gneg, gpos25, gpos50, gpos75, gpos100, acen, stalk and gvar. Highlight individual bands with a comma-separated list such as `chr1:q1,chr1:p2`. |

## Pedigrees

Use one family with up to 60 people. The first six [PED](https://www.cog-genomics.org/plink/1.9/formats) fields are family ID, person ID, father ID, mother ID, sex and phenotype. Separate fields with spaces or tabs. Additional genotype columns are ignored. Use anonymous identifiers. Each nonzero parent ID must refer to someone in the same file.

Sex codes 1, 2 and 0 draw squares, circles and diamonds. Phenotype 2 fills a symbol, 1 leaves it open, and 0 or -9 adds a question mark. Inspect crossings in complex families.

## Study flowcharts

Choose **CONSORT** or **PRISMA** for sample stage labels. Both use the same hierarchical CSV layout. Use one root with a blank parent, a unique ID per row and nonnegative integer counts. Other rows reference their parent by ID. The layout supports up to 32 terminal branches. Check totals, exclusions and required reporting fields yourself. The editor checks the tree structure only.

```csv
id,label,count,parent
start,Reviewed,90,
keep,Included,70,start
drop,Excluded,20,start
```

## Venn diagrams and UpSet plots

For plain lists, give each set a line with its name followed by a colon and comma-separated items.

```text
A: one, two
B: two, three
```

For CSV, use two columns named `set` and `item`. Repeat an item across sets to indicate membership. Duplicate pairs count once. Both layouts show exclusive counts. For example, the input below has one item unique to A, one unique to B and one shared.

```csv
set,item
A,one
A,two
B,two
B,three
```

Venn diagrams support two or three sets. Circle areas are fixed. UpSet supports two to eight sets and up to 32 observed intersections. Each column counts items in exactly the marked sets. The [CSV limits](data-and-code.md#import-a-csv-file), including 96 data rows, apply to CSV set and flowchart imports. Plain lists can be longer.
