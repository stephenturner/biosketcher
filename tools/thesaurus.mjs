// Topics and a small biology thesaurus used to tag icons at build time (tools/tag-library.mjs).
//
// Two kinds of concept line:
//
//   TOPIC[,TOPIC]: a, b, c
//     Synonyms. An icon whose name or upstream tags contain any term (whole words, after
//     stemming) gets all of them as search words, plus the line's topics.
//
//   TOPIC[,TOPIC]: a / a2, b, c / c2 | parent, parent2
//     Siblings. Each comma item is its own concept ("/" separates its synonyms), and each also
//     gets the parent words. So "ant" finds ants, "insect" finds ants and bees, and "ant" does
//     not find bees. The parent words on their own form one more synonym concept.
//
// "-word" at the end of a line skips icons that contain "word" (e.g. "mouse ... -computer").
// Keep terms specific: very general words ("cell", "base", "stem", "model") cause false matches.

export const TOPICS = {
  CELL: 'Cells',
  IMM: 'Immune system',
  MICRO: 'Microbes & viruses',
  MOL: 'Proteins & molecules',
  DNA: 'DNA, RNA & genes',
  ORG: 'Organelles & membranes',
  ANAT: 'Anatomy & organs',
  ANIM: 'Animals',
  PLANT: 'Plants & fungi',
  LAB: 'Lab equipment',
  METH: 'Methods & experiments',
  CHEM: 'Chemistry',
  MED: 'Medicine & health',
  PEOP: 'People',
  DATA: 'Data & computing',
  SYM: 'Symbols & signs',
  OTHER: 'Other',
};

// Source categories that say something about content. Categories missing here (emoji,
// silhouettes, general items) get topics from concepts only, or OTHER.
export const CATEGORY_TOPICS = {
  // originals
  'Cells': 'CELL', 'Immune': 'IMM', 'Microbes': 'MICRO', 'Molecules': 'MOL', 'Organelles': 'ORG',
  'Lab Equipment': 'LAB', 'Organisms': 'ANIM', 'Anatomy': 'ANAT', 'Data Computing': 'DATA',
  // Bioicons
  'Machine Learning': 'DATA', 'Amino Acids': 'MOL', 'Animals': 'ANIM', 'Blood Immunology': 'IMM',
  'Cell culture': 'CELL,METH', 'Cell membrane': 'ORG', 'Cell types': 'CELL', 'Chemistry': 'CHEM',
  'Chemo and Bioinformatics': 'DATA', 'Epigenetics': 'DNA', 'Extracellular matrix': 'MOL',
  'Genetics': 'DNA', 'Genomics': 'DNA', 'Human physiology': 'ANAT', 'Imaging': 'METH',
  'Intracellular components': 'ORG', 'Lab apparatus': 'LAB', 'Microbiology': 'MICRO',
  'Molecular modelling': 'MOL', 'Nanotechnology': 'CHEM', 'Nucleic acids': 'DNA', 'People Other': 'PEOP',
  'Peptides': 'MOL', 'Plants Algae': 'PLANT', 'Safety symbols': 'SYM', 'Scientific graphs': 'DATA',
  'Tissues': 'ANAT', 'Viruses': 'MICRO', 'Oncology': 'MED', 'Parasites': 'MICRO',
  'Receptors channels': 'MOL', 'Cell lines': 'CELL', 'Computer hardware': 'DATA', 'Neuroscience': 'ANAT',
  'Procedures': 'METH', 'Molecular Biology': 'DNA',
  // Health Icons
  'Health places': 'MED', 'Health medications': 'MED', 'Health contraceptives': 'MED',
  'Health diagnostics': 'MED', 'Health devices': 'MED', 'Health blood': 'MED', 'Health body': 'ANAT',
  'Health nutrition': 'MED', 'Health zoonoses': 'MED', 'Health conditions': 'MED', 'Health people': 'PEOP',
  'Health specialties': 'MED', 'Health ppe': 'MED', 'Health graphs': 'DATA', 'Health exercise': 'MED',
  'Medical symbols': 'MED',
};

export const CONCEPTS = `
CELL: stem cell, pluripotent, ipsc, induced pluripotent stem cell, progenitor, hematopoietic stem cell, hsc
CELL: neuron / nerve cell / neural cell, motor neuron, interneuron, pyramidal neuron, purkinje cell, sensory neuron | neuron
CELL: astrocyte, oligodendrocyte, microglia, schwann cell | glia, glial cell
CELL: red blood cell, erythrocyte, rbc
CELL: platelet, thrombocyte
CELL: epithelial cell, epithelium, epithelia, enterocyte, squamous, cuboidal, columnar, pseudostratified
CELL: fibroblast, fibrocyte
CELL: adipocyte, fat cell
CELL: hepatocyte, liver cell
CELL: cardiomyocyte / heart muscle cell, myocyte / muscle cell / muscle fiber, myotube, myoblast | muscle cell
CELL: keratinocyte, melanocyte | skin cell
CELL: osteoblast, osteoclast, osteocyte, chondrocyte | bone cell
CELL: endothelial cell, endothelium
CELL: beta cell, pancreatic islet, islet of langerhans
CELL: sperm, spermatozoon, spermatozoa, sperm cell
CELL: oocyte, egg cell, ovum
CELL: zygote, blastocyst, morula, blastula, gastrula, cell stage, fold stage | embryo, embryonic, early embryo
CELL: embryo, embryonic
CELL,MED: cancer cell, tumor cell, cancerous cell, malignant cell
CELL: mitosis, meiosis, cytokinesis, dividing cell | cell division, cell cycle
CELL: apoptosis / apoptotic, necrosis / necrotic | cell death
CELL: organoid, spheroid | 3d culture
CELL: hela, hek293, cho, mdck, vero, sf9, c2c12 | cell line
CELL: animal cell, eukaryotic cell, eukaryote, empty cell
CELL: goblet cell, paneth cell
CELL: photoreceptor, rod cell, cone cell
CELL: hair cell
IMM: t cell / t lymphocyte, cd4 / helper t cell, cd8 / cytotoxic t cell / killer t cell, treg / regulatory t cell | t cell, lymphocyte, white blood cell
IMM: b cell / b lymphocyte, plasma cell / plasmacyte, plasmablast | b cell, lymphocyte, white blood cell
IMM: lymphocyte | white blood cell
IMM: nk cell / natural killer | lymphocyte, white blood cell
IMM: macrophage, monocyte, monoblast | phagocyte, white blood cell
IMM: neutrophil, eosinophil, basophil, myeloblast, myelocyte, promyelocyte | granulocyte, white blood cell
IMM: mast cell
IMM: dendritic cell, langerhans cell, antigen presenting cell
IMM: white blood cell, leukocyte, wbc
CELL,IMM: erythroblast, reticulocyte, proerythroblast, megakaryocyte, megakaryoblast | blood cell formation, hematopoiesis
IMM: hematopoiesis, hematopoietic, blood cell formation
IMM,MOL: antibody, immunoglobulin, igg, igm, iga, ige, igd, fab fragment, nanobody
IMM: antigen, epitope
IMM: mhc, hla, major histocompatibility complex, antigen presentation
IMM: t cell receptor, tcr
IMM: b cell receptor, bcr
IMM,MOL: interleukin, chemokine, interferon, tnf | cytokine
IMM: complement system
IMM: inflammation, inflammatory, inflamed
IMM,MED: vaccine, vaccination, immunization
IMM: immune, immunity, immune system, immune cell, immunology
IMM,ANAT: lymph node, spleen, thymus, bone marrow, lymphatic | immune organ
IMM: phagocytosis
IMM,MED: car t, chimeric antigen receptor
IMM: germinal center
IMM,MED: foam cell, atherosclerosis
MICRO: bacillus / rod bacterium, coccus, spirillum | bacterium, bacterial, microbe
MICRO: bacterium, bacterial, microbe, microbial, prokaryote, prokaryotic, germ
MICRO: e coli, escherichia coli, escherichia
MICRO,MED: staphylococcus / staph, streptococcus, salmonella, mycobacterium / tuberculosis, listeria, vibrio / cholera, pseudomonas, clostridium, helicobacter | bacterium, pathogen
MICRO: virus, viral, virion, virus particle
MICRO: bacteriophage, phage
MICRO,MED: coronavirus / sars cov 2 / covid / covid 19 / sars, influenza / flu virus, hiv / aids, retrovirus, herpes, adenovirus, adeno associated virus / aav, lentivirus / lentiviral, ebola, zika, dengue, hepatitis, measles, polio, rotavirus, norovirus, papillomavirus / hpv, polyomavirus, poxvirus / smallpox / mpox | virus
MICRO: capsid, spike protein, viral envelope
MICRO,PLANT: fungus, fungal, mold, mycelium, hypha
MICRO: yeast, saccharomyces, cerevisiae, budding yeast, fission yeast, pombe, candida
MICRO,MED: plasmodium / malaria, trypanosoma / trypanosome, leishmania, toxoplasma, giardia, amoeba / ameba, paramecium, euglena, trichomonas, gametocyte, merozoite, sporozoite, oocyst | parasite, protozoan, protist
MICRO,ANIM: tapeworm / taenia, roundworm / ascaris, hookworm / ancylostoma, schistosoma / bilharzia, trichinella, trichuris, echinococcus / hydatid cyst, liver fluke, cercaria | parasitic worm, helminth, parasite
MICRO,MED: louse, scabies, tick, mite | parasite
MICRO: parasite, parasitic
MICRO: archaea, archaeon
MICRO: biofilm, bacterial colony
MICRO: microbiome, gut flora, gut bacteria, microbiota
MICRO,MED: pathogen, infection, infectious
MICRO,MED: antibiotic, antimicrobial, penicillin, antibiotic resistance
MICRO: spore, sporulation
MICRO: pilus, fimbria
MOL: protein, polypeptide, peptide
MOL: kinase, protease, polymerase, ligase, nuclease, phosphatase | enzyme
MOL: enzyme, active site
MOL: gpcr / g protein coupled receptor, receptor tyrosine kinase / rtk | receptor
MOL: receptor, ligand
MOL,ORG: aquaporin, sodium potassium pump, exchanger protein, ion channel | channel, transporter, membrane protein
MOL,MED: insulin, glucagon, estrogen, testosterone, cortisol, adrenaline / epinephrine | hormone
MOL: dopamine, serotonin, acetylcholine, gaba, glutamate | neurotransmitter
MOL: alanine, arginine, asparagine, aspartate, cysteine, glutamine, glycine, histidine, isoleucine, leucine, lysine, methionine, phenylalanine, proline, serine, threonine, tryptophan, tyrosine, valine, selenocysteine, pyrrolysine | amino acid
MOL: fatty acid, phospholipid, cholesterol, triglyceride, lipoprotein, ldl, hdl, vldl, chylomicron | lipid
MOL: glucose, sucrose, fructose, glycogen, starch, cellulose, polysaccharide, glycan | carbohydrate, sugar
MOL: atp / adenosine triphosphate, nadh, nadph | energy molecule
MOL,ORG: actin / actin filament / actine, myosin, tubulin, microtubule, intermediate filament, kinesin, dynein | cytoskeleton, motor protein
MOL: collagen, elastin, fibronectin, laminin, proteoglycan | extracellular matrix, ecm
MOL,MED: fibrin, fibrinogen, blood clot, clot, coagulation, thrombus
MOL: hemoglobin, myoglobin
MOL: ubiquitin, proteasome
MOL,MED: small molecule, drug molecule, inhibitor, agonist, antagonist
MOL: metabolite, metabolism, metabolic
MOL,CHEM: molecule, molecular
MOL: egf, vegf | growth factor
MOL: signaling, signal transduction, signaling pathway, cascade
DNA,METH: crispr, cas9, guide rna, grna, sgrna, gene editing
MOL: vitamin
MOL,MED: toxin, venom
MOL: alpha helix, beta sheet, protein structure
DNA: dna, deoxyribonucleic acid, double helix, dna helix
DNA: mrna / messenger rna, trna, rrna, mirna / microrna, sirna / rnai, lncrna / noncoding rna | rna
DNA: rna, ribonucleic acid
DNA: gene, genetic, genetics, allele, locus
DNA: chromatid, karyotype, centromere, telomere | chromosome
DNA: chromosome
DNA: chromatin, nucleosome, histone
DNA: methylation / dna methylation, acetylation | epigenetic, epigenetics
DNA: genome, genomic, genomics
DNA: adenine / adenosine, thymine / thymidine, guanine, cytosine, uracil | nucleotide, base pair, nucleobase
DNA: mutation, snp, polymorphism, mutant, genetic variant
DNA: deletion, duplication, insertion, inversion, translocation, isochromosome | structural variant, chromosomal abnormality, structural abnormality
DNA: transcription, translation, replication, splicing, gene expression, central dogma
DNA: intron, exon, promoter | gene structure
DNA: plasmid, cloning vector, cloning
DNA: primer, oligonucleotide, oligo
DNA: transcription factor
DNA: codon, genetic code
DNA: heredity, inheritance, pedigree, family tree
ORG: nucleus, nuclear envelope, nucleolus, nuclear pore, cell nucleus
ORG: mitochondrion, mitochondrial, mito
ORG: endoplasmic reticulum, rough er, smooth er, reticulum
ORG: golgi, golgi apparatus, golgi body
ORG: lysosome, endosome, peroxisome, vacuole, vesicle / extracellular vesicle / exosome, autophagosome | organelle
ORG: autophagy
ORG: ribosome, ribosomal
ORG,PLANT: chloroplast, thylakoid, plastid
ORG: centrosome, centriole, mitotic spindle
ORG: cilium, flagellum, flagellar
ORG: cell membrane, plasma membrane, lipid bilayer, bilayer, membrane, phospholipid bilayer, lipid raft
ORG: endocytosis, exocytosis, membrane pore, toroidal pore, barrel stave, carpet model | membrane trafficking
ORG,PLANT: cell wall
ORG: cytoplasm, cytosol
ORG: organelle
ORG,CHEM: micelle, liposome, lipid nanoparticle / lnp
ORG: tight junction, gap junction, desmosome | cell junction
ANAT: heart, cardiac, cardiovascular, heart valve, aorta, ventricle, atrium -symbol -love -broken -shape -emblem -earrings -necklace -wings -locked -chained -glass -half -paw
ANAT: brain, cerebral, cortex, cerebellum, hippocampus, nervous system, spinal cord, cns, neuroscience -dump -leak
ANAT: lung, pulmonary, alveolus, bronchus, trachea, respiratory, airway
ANAT: liver, hepatic, gallbladder
ANAT: kidney, renal, nephron, glomerulus, bladder, urinary, ureter -bean
ANAT: stomach, gastric, intestine, gut, bowel, colon, small intestine, large intestine, digestive, gastrointestinal, esophagus, rectum, villus
ANAT: pancreas, pancreatic
ANAT: skin, dermis, epidermis, hair follicle, sweat gland
ANAT: bone, skeleton, skeletal, skull, spine, vertebra, femur, rib, joint, cartilage, ligament, tendon, pelvis, radius and ulna -mace -gnawer -dinosaur
ANAT: muscle, muscular, skeletal muscle, smooth muscle, sarcomere
ANAT: blood vessel, artery, vein, capillary, vascular, vasculature, circulation, bloodstream, blood flow
ANAT: eye, retina, ocular, cornea, eyeball -target -evil -horus -sheikah -templar -warlock -cyber -third -beast -brass -burning -bolt -sunken -tired -falling -octagonal -surrounded -semi -egg -seeing
ANAT: ear, cochlea, inner ear, hearing
ANAT: nose, nasal, nasal cavity, olfactory
ANAT: mouth, oral, tongue, tooth, dental, jaw -saber -frog -worm
ANAT,MED: uterus, ovary, testis, placenta, prostate, breast / mammary | reproductive
ANAT: thyroid, adrenal, pituitary | endocrine, gland
ANAT: tissue, histology, organ, anatomy, human body, internal organ -pipe
ANAT: hand, foot, leg, hair, finger, arm | body part -bat -duck -cut -frog -cricket -ping
MED: tumor, oncology, carcinoma, metastasis, neoplasm, malignant, cancer -zodiac
MED: lymphoma, leukemia, melanoma, adenoma, polyp / polyposis | cancer, tumor
MED: angiogenesis, dissemination, metastasis
MED: medicine, medical, clinic, clinical, hospital, healthcare
MED,PEOP: doctor / physician, nurse, patient | medical staff
MED: drug, medication, pill, tablet, capsule, pharmaceutical -apollo
MED: diabetes, obesity / excess weight, hypertension, stroke, heart attack / infarction, alzheimer, parkinson, dementia, asthma, cataract, glaucoma, conjunctivitis, bronchitis, emphysema, cirrhosis, hernia, hemorrhoids, cough, gallstone / calculi / lithiasis, hepatomegaly, embolism, phlebitis, varicose | disease
MED: disease, illness, sick, symptom, syndrome, disorder
MED: surgery, surgical, operation
MED: blood test, blood sample, blood draw, blood bag, transfusion, blood donation
MED: blood drop, drop of blood, blood type
MED,METH: x ray, mri, ct scan, ultrasound / ultrasonic, electrocardiogram / ecg, echocardiography, endoscopy, colonoscopy | medical imaging
MED: stethoscope, thermometer, wheelchair, bandage, first aid, ambulance, cast, crutch, sling, stitches
MED: intravenous, iv bag, infusion, iv administration, drip
MED: anesthesia, cardiology, dermatology, hematology, intensive care, emergency, physical therapy | medical specialty
MED: pain, burn, wound, wound healing
MED,PEOP: pregnancy, pregnant, birth, baby, infant, newborn, fetus
MED: diagnosis, diagnostic, rapid test, test kit
MED: epidemiology, pandemic, epidemic, outbreak, public health
MED: mental health, depression, anxiety
MED: bread, cheese, burger, cake, cereal, milk, juice, tea, coffee, french fries, butter, flour | food, nutrition, diet
MED: food, nutrition, diet, dietetics
PLANT,MED: banana, carrot, lemon, peach, pear, strawberry, cabbage, pepper / paprika, olive, eggplant, radish, leek, raspberry, pineapple / ananas, beans, tomato, potato | fruit, vegetable, food
ANIM: mouse / murine / mus musculus / lab mouse, rat / rattus, hamster, guinea pig, gerbil | rodent, mammal, animal -computer -cursor -click
ANIM: zebrafish / danio / danio rerio, carp, dogfish, shark | fish, animal
ANIM: fruit fly / drosophila, mosquito / anopheles, bee / honey bee, ant, butterfly / swallowtail, moth, beetle, mayfly, firefly, dobsonfly, snakefly, sandfly, cockroach, cricket, thrips, silkworm, caterpillar, planthopper | insect, arthropod, animal -bat
ANIM: fly | insect
ANIM: spider, scorpion, tick, mite | arachnid, arthropod, animal
ANIM: c elegans / caenorhabditis elegans / caenorhabditis, earthworm, planaria, leech | worm, animal
ANIM: nematode, worm
ANIM: frog / toad, xenopus, tadpole | amphibian, animal
ANIM: chicken / hen / chick / rooster, sparrow, finch | bird, animal
ANIM: pig / swine / porcine / piglet, cow / cattle / bovine / ox, sheep / ovine / lamb, goat, horse / equine / pony | livestock, mammal, animal
ANIM: dog / canine / puppy, cat / feline / kitten, rabbit / bunny | pet, mammal, animal
ANIM: monkey, macaque / rhesus, chimpanzee, ape | primate, mammal, animal
ANIM: bat, alpaca, llama, camel, deer, elephant, giraffe, kangaroo, koala, panda, hedgehog, mammoth, seal, whale, dolphin | mammal, animal -cricket -ping -spiked -leth -wing -mask -evil -swamp
ANIM: snake, lizard, turtle / tortoise, crocodile | reptile, animal
ANIM: octopus, squid, jellyfish, starfish / sea star, coral, crab, shrimp / prawn, lobster, clam, oyster, nautilus, sea cucumber, sea anemone / anemone, snail, hydra | marine animal, invertebrate, animal
ANIM: animal, model organism
PLANT: plant, flower, leaf, root, seed, seedling, tree, grass, botany
PLANT: wheat, rice, maize / corn, barley, soybean, tobacco / nicotiana | crop, plant
PLANT: arabidopsis, arabidopsis thaliana, thale cress
PLANT: seaweed, diatom, chlamydomonas, volvox | alga, microalga
MICRO,PLANT: cyanobacterium, cyanobacteria
PLANT: photosynthesis
PLANT: pollen, pollination
PLANT: mushroom, powdery mildew
PLANT: moss, fern, protonema
PLANT: cactus, clover, herb, rose, ginkgo, lemna / duckweed, utricularia | plant
LAB: pipette, micropipette, pipet, pipette tip, multichannel pipette, serological pipette
LAB: test tube, microtube / microcentrifuge tube / eppendorf, falcon tube / conical tube / falcon, pcr tube, cryovial, vial, tube rack | tube
LAB: tube
LAB: erlenmeyer, round bottom flask, volumetric flask, culture flask / t75 | flask
LAB: flask
LAB,CHEM: beaker, graduated cylinder / measuring cylinder, reagent bottle / bottle, dropper, burette, funnel / separating funnel, condenser, mortar, measuring jug | glassware
LAB,CHEM: distillation, fractional distillation, filtration
LAB: petri dish, culture dish, agar plate
LAB: well plate, microplate, 96 well plate, multiwell plate, 384 well plate, microtiter plate
LAB: centrifuge, microcentrifuge, ultracentrifuge
LAB,METH: microscope, confocal, light microscope, electron microscope, stereo microscope -telescope
LAB: incubator, shaker, water bath, heat block, autoclave, sonicator, agitator, vortex, hot plate, magnetic stirrer / stirrer / stir bar, bunsen burner | lab equipment
LAB,METH: thermocycler, pcr machine, thermal cycler, qpcr machine
LAB,METH: sequencer, sequencing machine, illumina, nanopore, pacbio, genome sequencer
LAB: spectrophotometer, plate reader, nanodrop, flow cytometer, cell sorter, mass spectrometer, hplc, chromatography column, calorimeter | lab instrument
LAB,METH: gel electrophoresis, electrophoresis, gel box, agarose gel
LAB: fume hood, biosafety cabinet, laminar flow hood, clean bench
LAB: freezer, fridge, refrigerator, liquid nitrogen / ln2 tank, dewar | cold storage
LAB: lab balance, analytical balance, weighing scale
LAB,MED: syringe, needle, injection
LAB: scalpel, forceps, tweezers, scissors, spatula, clamp | lab tool
LAB,MED: glove, lab coat, goggles, safety glasses, protective gown, face mask | ppe, protective equipment -bat -bird -spider
LAB: lab, laboratory, lab equipment, bench
LAB: cuvette, microscope slide / glass slide, coverslip, counting chamber / hemocytometer / neubauer, cell scraper | lab consumable
LAB: robot, liquid handler, lab automation
METH: pcr, qpcr, rt pcr, polymerase chain reaction, dna amplification, amplicon
METH: rna seq / rnaseq, single cell sequencing / scrnaseq, chip seq, atac seq, whole genome sequencing, short read, long read | sequencing, ngs, next generation sequencing
METH: sequencing, ngs, next generation sequencing
METH: western blot, immunoblot, northern blot, southern blot, blot
METH: elisa, immunoassay
METH: flow cytometry, facs
METH: microscopy, fluorescence, immunofluorescence, staining, stain, fluorescent bead, microsphere
METH: transfection, transformation, transduction
METH: knockout, knockdown
METH: dissection
METH: assay, experiment, screening, high throughput
METH,MED: microarray, gene chip
METH: mass spectrometry, proteomics, metabolomics, lipidomics
METH: centrifugation, purification, extraction, chromatography
METH: crystallography, cryo em, nmr
ANIM,METH: maze, open field test, three chambers test / sociability, novel tank test / tank test, operant conditioning, pull task, forced swim test, tail suspension test, light dark test, pheromone | behavioral test
METH,MED: biopsy, sample collection, sampling
METH,MED: transplant, transplantation, xenograft, graft
CHEM: chemistry, chemical, atom, chemical bond, compound, chemical reaction, solution, solvent, acid, ph, buffer, salt, ion, element, periodic table, crystal, polymer, catalyst
CHEM: emulsion, foam, smoke, suspension, particles, alloy, colloid | mixture
CHEM: nanoparticle, nanotechnology, nanotech
CHEM: water, oxygen, carbon, nitrogen, hydrogen, carbon dioxide / co2 | chemical element
PEOP: person, human, man, woman, child, adult, elderly, scientist, researcher, student, family, crowd, face, worker -horse
PEOP: meeting, teaching, presentation, desk job, counseling, call center | work, people
PEOP,MED: yoga, exercise, gym, cyclist | exercise, fitness
DATA: computer, laptop, server, server rack, cloud computing, database, storage, hard drive | computing
DATA: python, pytorch, tensorflow, jupyter, colab, julia, rust, gromacs, openmm, galaxy | software, programming, code
DATA: code, programming, software, algorithm
DATA: machine learning, deep learning, neural network, artificial intelligence, ai
DATA: bar chart, pie chart / pie, scatter plot / scatter, violin plot / violin, box plot / box whisker, donut chart / donut, radar chart / radar, waterfall chart, column chart, area chart, bubble chart, line chart, histogram, heatmap, volcano plot, gauss curve / bell curve, venn diagram, population pyramid, stacked bar, dendrogram | chart, graph, plot, data visualization
DATA: chart, graph, plot, data visualization
DATA: umap, tsne, pca, dimensionality reduction, clustering
DATA: phylogenetic tree, phylogeny, evolution
DATA: fastq, bam, vcf, sequence alignment, blosum, smith waterman | bioinformatics, sequence data
DATA: statistics, analysis, bioinformatics, pipeline, workflow, nf core, nextflow
DATA: precision, recall, confusion matrix, outlier | statistics
DATA,DNA: gwas, manhattan plot
DATA: table, spreadsheet, document, report, publication
DATA: internet, smartphone, screen, monitor
SYM: biohazard, radioactive / radiation, toxic / poison / acute toxicity, flammable, corrosive, explosive, oxidizer / oxidizing, irritant, cryogenic, laser, uv / ultraviolet, electrical, ecotoxic / hazardous environment, harmful, hot surface, gas cylinder / gas under pressure | hazard, warning, safety, ghs
SYM: warning, hazard, danger, caution, safety
SYM: arrow, plus, minus, check mark, question mark, exclamation
SYM: question, info / information, magnifying glass / search, lightbulb / idea, checkmark, badge, award, trophy | symbol
SYM: recycle, trash, waste, bin
SYM: clock, timer, calendar, hourglass
SYM: location, map, globe, earth, world
SYM: home / house, city, village, church, temple, mosque, market, building | place
SYM: money, coins, credit card, money bills, payment
SYM: cloud, rain, snow, lightning, sun | weather
OTHER: triangle, square, circle, polygon, star | shape
`;
