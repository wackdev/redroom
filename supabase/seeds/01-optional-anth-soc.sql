DELETE FROM public.optional_subjects WHERE code NOT IN ('ANTH', 'SOC');
INSERT INTO public.optional_subjects (id, name, code, paper_1_syllabus, paper_2_syllabus, total_marks, is_popular, strategy_notes, recommended_books)
VALUES ('opt-anthropology', 'Anthropology', 'ANTH', '[{"unitCode":"P1-1","title":"1.1–1.8 Foundations, Scope & Prehistoric Archaeology","weightage":"High","gsOverlap":"GS-1 History","subtopics":["1.1 Meaning, Scope and Development of Anthropology","1.2 Relationships with other disciplines (Social Sciences, Behavioural Sciences, Life Sciences, Medical Sciences, Earth Sciences, Humanities)","1.3 Main branches: Social-Cultural, Biological, Archaeological & Linguistic Anthropology","1.4 Human Evolution and emergence of Man: Biological and Cultural factors, Synthetic Theory of Evolution, Micro vs Macro evolution","1.5 Primates: Classification, Characteristics, Skeletal changes due to erect posture, Primate behaviour","1.6 Phylogenetic status & features: Australopithecines, Homo erectus (Java/Peking), Neanderthal, Rhodesian, Cro-Magnon, Grimaldi, Chancelade","1.7 Biological basis of life: Cell, DNA, RNA, Protein synthesis, Mutation, Gene expression","1.8 Principles of Prehistoric Archaeology: Chronology (Relative & Absolute dating — C14, K-Ar, Dendrochronology), Palaeolithic, Mesolithic, Neolithic, Chalcolithic, Copper-Bronze & Iron Age"]},{"unitCode":"P1-2","title":"2.1–2.5 Culture, Society, Marriage, Family & Kinship","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["2.1 Nature of Culture & Civilization; Ethnocentrism vs Cultural Relativism","2.2 Nature of Society; Social Institutions, Groups, Stratification & Status/Role","2.3 Marriage: Definition, Universality, Incest taboo, Preferential/Prescriptive forms (Monogamy, Polygamy), Bride-price/Dowry, Marriage regulations","2.4 Family: Definition, Universality, Functions, Types, Impact of urbanization/industrialization & feminist movements","2.5 Kinship: Consanguinity & Affinity, Descent rules (Unilineal, Bilineal, Ambilineal), Lineage & Clan, Kinship terminology & behaviour (Avoidance, Joking, Avunculate, Teknonymy)"]},{"unitCode":"P1-3","title":"3. Economic Organization","weightage":"Medium","gsOverlap":"GS-3 Rural Economy","subtopics":["Meaning, scope & relevance of Economic Anthropology; Formalist vs Substantivist debate (Polanyi, Dalton)","Modes of production: Hunting-gathering, Fishing, Pastoralism, Horticulture, Shifting cultivation, Settled agriculture","Exchange systems: Reciprocity (Sahlins), Redistribution (Potlatch), Barter, Market & Ceremonial exchange (Kula ring)"]},{"unitCode":"P1-4","title":"4. Political Organization & Social Control","weightage":"Medium","gsOverlap":"GS-2 Polity","subtopics":["Band, Tribe, Chiefdom, Kingdom & State (Elman Service typology)","Power, Authority & Legitimacy; Stateless societies & segmentary lineage systems","Law and justice in simple societies; Oaths, Ordeals & Customary mechanisms of social control"]},{"unitCode":"P1-5","title":"5. Religion & Magic","weightage":"Medium","gsOverlap":"GS-1 Culture","subtopics":["Anthropological approaches to Religion: Evolutionary (Tylor, Frazer), Psychological (Freud, Malinowski), Functional (Radcliffe-Brown, Durkheim)","Monotheism vs Polytheism, Animism, Animatism, Totemism, Taboo, Sacred vs Profane","Magic vs Religion vs Science; Witchcraft & Sorcery (Evans-Pritchard''s Azande); Magico-religious functionaries (Shaman, Priest, Witch-doctor)"]},{"unitCode":"P1-6","title":"6. Anthropological Theories","weightage":"High","gsOverlap":"GS-1 / Essay","subtopics":["Classical Evolutionism (Tylor, Morgan, Frazer) & Neo-Evolutionism (White, Steward, Sahlins-Service)","Historical Particularism (Franz Boas) & Diffusionism (British, German, American)","Functionalism (Malinowski) & Structural-Functionalism (Radcliffe-Brown)","Structuralism (Lévi-Strauss, Edmund Leach)","Culture & Personality (Ruth Benedict, Margaret Mead, Linton, Kardiner, Cora Du Bois)","Symbolic & Interpretive Theories (Victor Turner, Clifford Geertz, Schneider)","Cognitive Theories (Tyler, Conklin) & Post-modernism in Anthropology"]},{"unitCode":"P1-7","title":"7. Culture, Language & Communication","weightage":"Low","gsOverlap":"GS-1 Culture","subtopics":["Nature, origin & characteristics of human language; Verbal & non-verbal communication","Sapir-Whorf Hypothesis (linguistic relativity); Social context of language use"]},{"unitCode":"P1-8","title":"8. Research Methods in Anthropology","weightage":"High","gsOverlap":"GS-4 Ethics","subtopics":["Fieldwork tradition in Anthropology (Boas, Malinowski); Distinction between Technique, Method & Methodology","Tools of data collection: Observation (Participant/Non-participant), Interview, Schedules, Questionnaires, Case Study, Genealogy, Life-history, Oral history","Data analysis, interpretation, Emic vs Etic approaches & Ethics in fieldwork"]},{"unitCode":"P1-9","title":"9.1–9.8 Human Genetics, Variation & Ecological Adaptation","weightage":"High","gsOverlap":"GS-3 SciTech","subtopics":["9.1–9.2 Human Genetics methods: Pedigree, Twin, Foster-child, Cytogenetics, Recombinant DNA, DNA sequencing","9.3 Mendelian Genetics: Single-factor, multi-factor, lethal, polygenic inheritance","9.4 Population Genetics: Hardy-Weinberg equilibrium, Genetic drift, Selection, Migration, Inbreeding, Genetic load","9.5 Chromosomal aberrations: Numerical (Down, Turner, Klinefelter) & Structural (Deletion, Translocation, Inversion)","9.6 Concept of Race & Racism; Genetic polymorphism (ABO, Rh, Sickle-cell, PTC)","9.7 Ecological Anthropology: Allen''s, Bergmann''s & Gloger''s rules; High-altitude, Cold & Hot adaptation","9.8 Epidemiological Anthropology: Health, disease, infectious vs non-communicable & nutritional deficiencies"]},{"unitCode":"P1-10","title":"10. Concept of Human Growth & Development","weightage":"Medium","gsOverlap":"GS-2 Health","subtopics":["Stages of growth (Prenatal to Senescence); Factors affecting growth (Genetic, Environmental, Socio-economic, Nutritional)","Aging & Senescence; Secular trend in growth; Somatotypes (Sheldon''s Endomorph/Mesomorph/Ectomorph)"]},{"unitCode":"P1-11","title":"11. Demography & Fertility","weightage":"Medium","gsOverlap":"GS-1 Society","subtopics":["Relevance of Menarche, Menopause & bio-events to fertility; Fertility patterns & differentials","Demographic theories (Biological, Social, Cultural); Factors influencing fecundity, fertility, natality & mortality"]},{"unitCode":"P1-12","title":"12. Applications of Anthropology","weightage":"High","gsOverlap":"GS-3 SciTech & Defence","subtopics":["Anthropology of Sports, Nutritional Anthropology, Forensic Anthropology (Personal identification, Dental, Dermatoglyphics)","Anthropology in designing defence/ergonomic equipment","Applied genetics: Genetic counselling, Paternity testing, DNA fingerprinting, Eugenics & Gene therapy"]}]'::jsonb, '[{"unitCode":"P2-1","title":"1.1–1.3 Evolution of Indian Culture & Palaeoanthropology","weightage":"High","gsOverlap":"GS-1 Ancient History","subtopics":["1.1 Evolution of Indian Culture: Prehistoric (Palaeolithic, Mesolithic, Neolithic, Chalcolithic) & Indus Valley Civilization (Decline theories)","1.2 Palaeoanthropological evidences from India: Siwaliks (Ramapithecus, Sivapithecus), Narmada Man (Hathnora), Bhimbetka","1.3 Ethno-archaeology in India: Concept & surviving hunter-gatherer/craft traditions"]},{"unitCode":"P2-2","title":"2. Demographic Profile of India","weightage":"Medium","gsOverlap":"GS-1 Society","subtopics":["Ethnic & linguistic elements in Indian population (Risley, Guha, Sarkar classifications)","Demographic factors & diversity influencing population growth in India"]},{"unitCode":"P2-3","title":"3.1–3.4 Structure & Nature of Traditional Indian Social System","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["3.1 Varnashrama, Purushartha, Karma, Rina & Rebirth","3.2 Caste system: Structure, features, origin theories (Dumont, Risley, Hutton, Nesfield); Dominant Caste (Srinivas), Caste mobility","3.3 Sacred Complex (Vidyarthi — Gaya), Nature-Man-Spirit Complex (Maler tribe)","3.4 Impact of Buddhism, Jainism, Islam & Christianity on Indian society"]},{"unitCode":"P2-4","title":"4. Emergence & Growth of Anthropology in India","weightage":"Medium","gsOverlap":"GS-1 History","subtopics":["Three phases (Formative, Constructive, Analytical — Vidyarthi)","Contributions of Indian scholars: S.C. Roy, D.N. Majumdar, N.K. Bose, M.N. Srinivas, L.P. Vidyarthi, Irawati Karve, Verrier Elwin, B.S. Guha"]},{"unitCode":"P2-5","title":"5.1–5.3 Indian Village & Agrarian Systems","weightage":"High","gsOverlap":"GS-1 Society / GS-3","subtopics":["5.1 Significance of Village Studies in India; Little Republic debate (Metcalfe vs Srinivas/Beteille); Great & Little Tradition (Redfield, McKim Marriott — Universalization & Parochialization)","5.2 Linguistic & religious minorities and their social/political status","5.3 Indigenous & exogenous processes of socio-cultural change: Sanskritization, Westernization, Modernization, Globalization & Panchayati Raj"]},{"unitCode":"P2-6","title":"6.1–6.3 Tribal Situation in India","weightage":"High","gsOverlap":"GS-2 Vulnerable","subtopics":["6.1 Bio-genetic variability, linguistic & socio-economic characteristics of tribes across India","6.2 Problems of tribal communities: Land alienation, Debt, Indebtedness, Loss of forest access, Education, Health, Displacement & Rehabilitation","6.3 Developmental projects & impact on tribal displacement; Forest policies (1865–FRA 2006) & tribes"]},{"unitCode":"P2-7","title":"7.1–7.3 Problems of Exploitation & Constitutional Safeguards","weightage":"High","gsOverlap":"GS-2 Polity","subtopics":["7.1 Problems of exploitation & deprivation of SCs, STs & OBCs; Constitutional safeguards (Arts. 15, 16, 17, 46, 244, 275, 330, 332, 338, 338A, 342)","7.2 Social change & contemporary tribal societies: Impact of industrialization, urbanization & democratic politics","7.3 Concept of Ethnicity, Regionalism, Tribal Unrest & Ethno-nationalism (NE India, Central India)"]},{"unitCode":"P2-8","title":"8.1–8.2 Impact of Religions on Tribal Societies","weightage":"Medium","gsOverlap":"GS-1 Culture","subtopics":["8.1 Impact of Hinduism, Buddhism, Christianity, Islam & other religions on tribal societies","8.2 Tribe-Caste Continuum (Surajit Sinha, F.G. Bailey, N.K. Bose — Hindu Method of Tribal Absorption)"]},{"unitCode":"P2-9","title":"9.1–9.3 Tribal Administration, Policy & Role of Anthropology","weightage":"High","gsOverlap":"GS-2 Governance","subtopics":["9.1 History of Tribal Administration: Isolation (Elwin''s National Park), Assimilation (Ghurye) & Integration (Nehru''s Tribal Panchsheel); Fifth & Sixth Schedules, PESA 1996, TSP","9.2 Role of Anthropology in tribal & rural development; Participatory Rural Appraisal (PRA) & Action Anthropology (Sol Tax)","9.3 Contribution of Anthropology to understanding Regionalism, Communalism, Ethnic & Political Movements; PVTG welfare (PM-JANMAN)"]}]'::jsonb, 500, true, 'Anthropology rewards diagram precision (skulls, pedigrees, kinship charts), crisp definitions, thinker citations, and grounded Indian tribal case studies (e.g., Baiga, Chenchus, Jarawas, Todas, Dongria Kondh). Paper 1 delivers high biological accuracy; Paper 2 connects directly with GS-1 Society, GS-2 Vulnerable Sections, and GS-4 Ethics.', '[{"paper":"Paper 1","title":"Physical Anthropology","author":"P. Nath (Selective chapters)","purpose":"Human evolution, fossils, primates & skeletal anatomy"},{"paper":"Paper 1","title":"An Introduction to Social Anthropology","author":"D.N. Majumdar & T.N. Madan","purpose":"Marriage, family, kinship, religion, economic & political systems"},{"paper":"Paper 1","title":"Anthropological Theories","author":"Upadhyay & Pandey / Makhan Jha","purpose":"Evolutionism, Diffusionism, Functionalism, Structuralism, Post-modernism"},{"paper":"Paper 1 & 2","title":"e-PG Pathshala & IGNOU Anthropology Modules","author":"UGC / IGNOU (Free PDFs)","purpose":"Authoritative definitions, research methods & Indian ethnography"},{"paper":"Paper 2","title":"Indian Anthropology","author":"Nadeem Hasnain","purpose":"Caste, village studies, Sanskritization, Sacred Complex, Indian prehistory"},{"paper":"Paper 2","title":"Tribal India & Xaxa Committee Report (2014)","author":"Nadeem Hasnain / Ministry of Tribal Affairs","purpose":"Tribal policy, PESA, FRA, PVTG status & official Government data"}]'::jsonb)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  paper_1_syllabus = EXCLUDED.paper_1_syllabus,
  paper_2_syllabus = EXCLUDED.paper_2_syllabus,
  total_marks = EXCLUDED.total_marks,
  is_popular = true,
  strategy_notes = EXCLUDED.strategy_notes,
  recommended_books = EXCLUDED.recommended_books;
INSERT INTO public.optional_subjects (id, name, code, paper_1_syllabus, paper_2_syllabus, total_marks, is_popular, strategy_notes, recommended_books)
VALUES ('opt-sociology', 'Sociology', 'SOC', '[{"unitCode":"S1-1","title":"1. Sociology — The Discipline","weightage":"Medium","gsOverlap":"Essay / GS-1","subtopics":["Modernity & social changes in Europe (Enlightenment, French & Industrial Revolutions) and emergence of Sociology","Scope of the subject & comparison with other social sciences (Anthropology, History, Economics, Political Science, Psychology)","Sociology and common sense"]},{"unitCode":"S1-2","title":"2. Sociology as Science","weightage":"Medium","gsOverlap":"GS-4 / Methodology","subtopics":["Science, scientific method & critique; Major theoretical strands of research methodology","Positivism & its critique (Comte, Durkheim vs Dilthey, Weber, Phenomenology, Ethnomethodology)","Fact, Value & Objectivity (Weber''s value-neutrality); Non-positivist methodologies"]},{"unitCode":"S1-3","title":"3. Research Methods & Analysis","weightage":"Medium","gsOverlap":"GS-3 / Governance","subtopics":["Qualitative & Quantitative methods; Triangulation","Techniques of data collection: Survey, Observation, Interview, Questionnaire, Case Study, Content Analysis","Variables, Sampling (Probability & Non-probability), Hypothesis, Reliability & Validity"]},{"unitCode":"S1-4","title":"4. Sociological Thinkers","weightage":"High","gsOverlap":"GS-1 / GS-4 / Essay","subtopics":["Karl Marx: Historical materialism, Mode of production, Alienation, Class struggle","Émile Durkheim: Division of labour, Social fact, Suicide, Religion & society","Max Weber: Social action, Ideal types, Authority, Bureaucracy, Protestant ethic & spirit of capitalism","Talcott Parsons: Social system, Pattern variables, AGIL scheme","Robert K. Merton: Latent & manifest functions, Conformity & deviance (Strain Theory), Reference groups","G.H. Mead: Self and identity (''I'', ''Me'', Significant Others, Generalized Other)"]},{"unitCode":"S1-5","title":"5. Stratification & Mobility","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["Concepts: Equality, Inequality, Hierarchy, Exclusion, Poverty & Deprivation","Theories: Structural-Functionalist (Davis-Moore, Parsons), Marxist, Weberian (Class, Status, Party)","Dimensions: Class, Status groups, Gender, Ethnicity & Race","Social mobility: Open vs closed systems, Types, Sources & causes of mobility (Sorokin, Goldthorpe)"]},{"unitCode":"S1-6","title":"6. Works & Economic Life","weightage":"Medium","gsOverlap":"GS-3 Economy","subtopics":["Social organization of work in different societies: Slave, Feudal, Industrial/Capitalist","Formal & Informal organization of work (Taylorism, Fordism, Post-Fordism, Gig economy)","Labour and society; Alienation & trade unions"]},{"unitCode":"S1-7","title":"7. Politics & Society","weightage":"High","gsOverlap":"GS-2 Polity","subtopics":["Sociological theories of power: Pluralist (Dahl), Elite (Pareto, Mosca, C. Wright Mills), Marxist","Power elite, Bureaucracy, Pressure groups & Political parties","Nation, State, Citizenship, Democracy, Civil society, Ideology; Protest, Agitation, Social movements & Revolution"]},{"unitCode":"S1-8","title":"8. Religion & Society","weightage":"High","gsOverlap":"GS-1 Secularism","subtopics":["Sociological theories of religion (Durkheim, Marx, Weber, Malinowski, Parsons)","Types of religious practices: Animism, Monism, Pluralism, Sects, Cults","Religion in modern society: Secularization, Religious revivalism, Fundamentalism"]},{"unitCode":"S1-9","title":"9. Systems of Kinship","weightage":"Medium","gsOverlap":"GS-1 Society","subtopics":["Family, Household, Marriage; Types & forms of family; Lineage & Descent","Patriarchy and sexual division of labour; Contemporary trends (Live-in, single-parent, LGBTQ+, DINK)"]},{"unitCode":"S1-10","title":"10. Social Change in Modern Society","weightage":"High","gsOverlap":"Essay / GS-1","subtopics":["Sociological theories of social change: Evolutionary, Functional, Conflict, Cyclical","Development & Dependency theories (Rostow vs Wallerstein/Frank)","Agents of social change; Education & social change; Science, Technology & social change"]}]'::jsonb, '[{"unitCode":"S2-A1","title":"A.1 Perspectives on the Study of Indian Society","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["Indology / Textual perspective: G.S. Ghurye","Structural-Functionalism: M.N. Srinivas","Marxist Sociology: A.R. Desai"]},{"unitCode":"S2-A2","title":"A.2 Impact of Colonial Rule on Indian Society","weightage":"High","gsOverlap":"GS-1 Modern History","subtopics":["Social background of Indian nationalism","Modernization of Indian tradition (Yogendra Singh)","Protests & movements during colonial period; Social reforms"]},{"unitCode":"S2-B1","title":"B.1 Rural & Agrarian Social Structure","weightage":"High","gsOverlap":"GS-1 / GS-3","subtopics":["Idea of Indian village & village studies (Metcalfe, Srinivas, Dube, Béteille)","Agrarian social structure & evolution of land tenure systems, Land reforms"]},{"unitCode":"S2-B2","title":"B.2 Caste System","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["Perspectives: G.S. Ghurye, M.N. Srinivas, Louis Dumont, André Béteille","Features of caste system; Untouchability — forms & perspectives (Ambedkar, Gandhi, Lohia)"]},{"unitCode":"S2-B3","title":"B.3 Tribal Communities in India","weightage":"Medium","gsOverlap":"GS-2 Vulnerable","subtopics":["Definitional problems; Geographical spread; Colonial policies & tribes","Issues of integration & autonomy (Elwin vs Ghurye vs Nehru); Xaxa Committee"]},{"unitCode":"S2-B4","title":"B.4 Social Classes in India","weightage":"Medium","gsOverlap":"GS-1 Society","subtopics":["Agrarian class structure in India (Daniel Thorner, Utsa Patnaik, Andre Béteille)","Industrial class structure & working-class formation","Middle classes in India (B.B. Misra, Leela Fernandes)"]},{"unitCode":"S2-B5","title":"B.5–B.6 Kinship, Religion & Society in India","weightage":"High","gsOverlap":"GS-1 Society","subtopics":["Lineage & descent; Types of kinship systems (Irawati Karve: North/South/Central/East); Family & marriage; Household dimensions (A.M. Shah); Patriarchy & entitlements","Religious communities in India; Problems of religious minorities; Communalism & Secularism"]},{"unitCode":"S2-C1","title":"C.1 Visions of Social Change in India","weightage":"Medium","gsOverlap":"GS-1 / GS-3","subtopics":["Idea of development planning & mixed economy","Constitution, law & social change","Education & social change in independent India"]},{"unitCode":"S2-C2","title":"C.2 Rural & Agrarian Transformation","weightage":"High","gsOverlap":"GS-3 Agriculture","subtopics":["Programmes of rural development (CDP, Cooperatives, Poverty alleviation, MGNREGA)","Green Revolution & social change; Changing modes of production (Rudra, Patnaik); Problems of rural labour, bondage, migration & suicides"]},{"unitCode":"S2-C3","title":"C.3 Industrialization & Urbanization in India","weightage":"Medium","gsOverlap":"GS-1 Urbanization","subtopics":["Evolution of modern industry; Growth of urban settlements; Working class structure, growth & mobilization","Informal sector, Child labour; Slums & deprivation in urban areas"]},{"unitCode":"S2-C4","title":"C.4 Politics & Society in India","weightage":"High","gsOverlap":"GS-2 Polity","subtopics":["Nation, democracy & citizenship; Political parties, pressure groups, social & political elite","Regionalism & decentralization of power; Secularization & communal politics"]},{"unitCode":"S2-C5","title":"C.5 Social Movements in Modern India","weightage":"High","gsOverlap":"GS-1 / GS-2","subtopics":["Peasants & farmers movements; Women''s movement; Backward classes & Dalit movement","Environmental movements (Chipko, NBA, Silent Valley); Ethnicity & identity movements"]},{"unitCode":"S2-C6","title":"C.6–C.7 Population Dynamics & Challenges of Social Transformation","weightage":"High","gsOverlap":"GS-1 / GS-2 / GS-3","subtopics":["Population size, growth, composition & distribution; Age-sex ratio, rural-urban migration; Population policy & family welfare","Crisis of development: Displacement, Environmental problems & sustainability; Poverty, deprivation & inequalities","Violence against women; Caste conflicts; Ethnic conflicts, communalism & religious revivalism; Illiteracy & disparities in education"]}]'::jsonb, 500, true, 'Sociology offers one of UPSC''s most concise, high-ROI syllabi with massive overlap across GS-1 Society, GS-2 Social Justice, GS-4 Ethics, and Essays. The difference between 230 and 300+ lies in seamlessly weaving Western thinkers (Paper 1) into Indian social realities and empirical studies (Paper 2), avoiding pure generalist GS prose.', '[{"paper":"Paper 1","title":"Sociology: Themes and Perspectives","author":"Haralambos & Holborn (Selective)","purpose":"Core concepts, stratification, family, religion, work & politics"},{"paper":"Paper 1","title":"Sociological Theory","author":"George Ritzer (Chapters on Marx, Durkheim, Weber, Parsons, Merton, Mead)","purpose":"High-clarity thinker mastery & critical evaluation"},{"paper":"Paper 1 & 2","title":"NCERT Class XI & XII Sociology + IGNOU BA/MA","author":"NCERT / IGNOU (Free PDFs)","purpose":"Crisp foundational definitions, methods & Indian case studies"},{"paper":"Paper 2","title":"Indian Society: Themes & Social Issues","author":"Nadeem Hasnain","purpose":"Caste, tribe, agrarian change, secularism & social movements"},{"paper":"Paper 2","title":"Modernization of Indian Tradition","author":"Yogendra Singh","purpose":"Great/Little tradition, Sanskritization, Westernization & orthogenetic change"},{"paper":"Paper 2","title":"Social Background of Indian Nationalism","author":"A.R. Desai","purpose":"Marxist critique of colonial rule, agrarian classes & nationalism"}]'::jsonb)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  paper_1_syllabus = EXCLUDED.paper_1_syllabus,
  paper_2_syllabus = EXCLUDED.paper_2_syllabus,
  total_marks = EXCLUDED.total_marks,
  is_popular = true,
  strategy_notes = EXCLUDED.strategy_notes,
  recommended_books = EXCLUDED.recommended_books;

DELETE FROM public.optional_pyqs;
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 1, 1, 'P1-1', 15, 250, 'Compare the skeletal and cultural features of Neanderthal Man with Homo sapiens sapiens. Critically examine the reasons proposed for Neanderthal disappearance.', '*Homo neanderthalensis* (c. 400–40 ka) inhabited glacial Europe and West Asia, overlapping significantly with early anatomically modern humans (*Homo sapiens sapiens*).

**Skeletal Comparison:**
• **Cranium:** Neanderthals had equal or larger cranial capacity (~1,450–1,600 cc) housed in a long, low vault (*platycephalic*), pronounced **supraorbital torus (brow ridge)**, **occipital bun**, prognathous mid-face, and **absent chin**. *H. sapiens* displays a high globular skull, vertical forehead, reduced brow ridge, flat face, and distinct **mental eminence (chin)**.
• **Post-Cranial:** Neanderthals had short, stocky, cold-adapted limbs (*Allen''s/Bergmann''s rules*) and heavy musculature; modern humans have gracile, long-limbed proportions suited to endurance mobility.

**Cultural Comparison:** Neanderthals mastered **Mousterian flake tools** (Levallois technique), fire control, cooperative big-game hunting, care for the disabled (e.g., *La Chapelle*, *Shanidar 1*), and intentional burial. *H. sapiens* innovated **Upper Palaeolithic** specialized blade/bone/antler tools, symbolic cave art (Lascaux, Chauvet), personal ornaments, and wide social exchange networks.

**Disappearance Hypotheses:**
1. **Competitive Exclusion:** Broader diets and flexible social networks gave *H. sapiens* demographic edges.
2. **Climatic Volatility:** Rapid MIS-3 freeze–thaw swings fragmented small, isolated Neanderthal bands, raising inbreeding load.
3. **Genetic Assimilation:** Palaeogenomic sequencing (**Svante Pääbo**) revealed **1–4% Neanderthal DNA** in present-day non-African populations—proving interbreeding rather than abrupt extinction.

**Conclusion:** Neanderthals neither vanished cleanly nor evolved linearly into us; they were partially absorbed into the expanding human gene pool.', ARRAY['La Chapelle-aux-Saints, Shanidar Cave (Iraq), Kebara', 'Mousterian vs Upper Palaeolithic tools']::text[], ARRAY['P1-1', 'Foundations & Prehistory']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 1, 2, 'P1-2', 20, 300, 'Define Kinship. Discuss how descent rules, alliance theory, and kinship terminology shape social organization in simple and complex societies.', '**Kinship** denotes the culturally structured network of social ties derived from **consanguinity** (real or fictive blood descent) and **affinity** (marriage). In simple societies without formal courts or welfare states, kinship functions as the total scaffolding organizing economy, law, religion, and polity.

**1. Descent Rules & Corporate Groups:**
• **Unilineal:** Patrilineal descent (e.g., *Nuer*, North Indian castes) transmits name/land along male lines; Matrilineal descent (e.g., **Khasi**, **Garo**, traditional **Nayar**) anchors property and residence through women.
• **Double & Cognatic:** Double descent (e.g., *Yako*) divides rights between both lines; Bilateral descent predominates in industrial urban families.

**2. Descent vs. Alliance Theory:**
• **Descent Theory** (Radcliffe-Brown, Meyer Fortes) prioritizes internal solidarity of unilineal lineages maintaining property and authority across generations.
• **Alliance Theory** (**Claude Lévi-Strauss**, *The Elementary Structures of Kinship*, 1949) emphasizes the universal **incest taboo** forcing exogamy—treating marriage as *reciprocity/exchange* binding distinct groups through symmetric or asymmetric cross-cousin alliances.

**3. Kinship Terminology:** **L.H. Morgan** separated *Classificatory* (merging lineal and collateral kin, common in tribal clans) from *Descriptive* systems. **G.P. Murdock** classified six global patterns—*Eskimo* (modern nuclear focus), *Hawaiian* (generational), *Iroquois*, *Crow*, *Omaha*, and *Sudanese*.

**Conclusion:** While industrial economies weaken corporate clan control, kinship continues shaping emotional security, inheritance, and social capital worldwide.', ARRAY['Radcliffe-Brown & Fortes (Descent Theory)', 'Claude Lévi-Strauss (Alliance Theory)', 'L.H. Morgan & G.P. Murdock (Terminologies)']::text[], ARRAY['P1-2', 'Culture, Marriage, Family & Kinship']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 1, 3, 'P1-3', 15, 250, 'Examine the Formalist–Substantivist debate in Economic Anthropology, illustrating with the Kula Ring and Potlatch.', 'The **Formalist–Substantivist debate** asks whether neoclassical economic tools (utility maximization under scarcity) can explain non-market tribal economies.

**Formalist Position** (*Raymond Firth, Robbins Burling, Harold Schneider*): Defines economics *formally* as allocating scarce means among competing ends. Even where cash is absent, people rationally maximize culturally valued goals—prestige, wives, security, or spiritual favour.

**Substantivist Position** (*Karl Polanyi, George Dalton, Paul Bohannan*): Argues neoclassical theory fits only modern market societies. In tribal societies, the economy is **''embedded''** inside kinship, religion, and politics—operating via **Reciprocity** (generalized, balanced, negative — *Sahlins*), **Redistribution**, and limited market exchange.

**Classic Ethnographic Illustrations:**
• **Kula Ring (Malinowski, Trobriand Islanders):** Men sail dangerous open seas trading *Soulava* (red shell necklaces, clockwise) for *Mwali* (white shell armshells, counter-clockwise). Objects yield zero material profit yet forge lifelong political alliances, prestige, and inter-island peace—supporting *embedded reciprocity*.
• **Potlatch (Franz Boas, Kwakiutl of NW America):** Chiefs lavishly distribute or destroy blankets, canoes, and coppers—redistributing surplus ecologically while fiercely competing for social rank (blending *redistribution* with *prestige maximization*).

**Conclusion:** Rather than mutually exclusive, Formalism illuminates *individual agency* while Substantivism illuminates *institutional context*.', ARRAY['Karl Polanyi, George Dalton (Substantivists)', 'Raymond Firth, Robbins Burling (Formalists)', 'Malinowski (Kula), Franz Boas (Potlatch)']::text[], ARRAY['P1-3', 'Economic Organization']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2022, 1, 4, 'P1-4', 10, 150, 'Distinguish between stateless and state societies in simple populations, highlighting the role of segmentary lineage systems and customary law.', 'In *African Political Systems (1940)*, **Fortes and Evans-Pritchard** contrasted **centralized state societies** (e.g., Zulu, Ankole)—featuring kings, courts, taxes, and coercive monopoly—with **acephalous (stateless) societies** (e.g., *Nuer*, *Tallensi*, !Kung bands) lacking permanent rulers or prisons.

**Segmentary Lineage System (The Nuer):** Without centralized police, the pastoral Nuer maintain order through **complementary opposition**—nested lineage segments that feud internally yet automatically unite when facing a wider outside segment or rival tribe. Homicide disputes are settled through sacred mediation by the **Leopard-Skin Chief** negotiating cattle compensation (*blood-wealth*) rather than violent escalation.

**Customary Law & Social Control:** Order is maintained via internalized moral **taboos**, public ridicule, supernatural fear of witchcraft/ancestors, village panchayat restitution, **oaths**, and ritual **ordeals**.

**Conclusion:** Acephalous societies demonstrate that social harmony rests fundamentally on moral consensus and restorative kinship reciprocity—not solely on state coercion.', ARRAY['Meyer Fortes & E.E. Evans-Pritchard (*African Political Systems*, 1940)', 'Nuer (Sudan) & Leopard-Skin Chief']::text[], ARRAY['P1-4', 'Political Organization & Social Control']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 1, 5, 'P1-5', 15, 250, 'Critically evaluate functionalist and psychological theories of religion and magic in anthropology.', 'Unlike 19th-century evolutionists (**Tylor**, **Frazer**) who speculated on religion''s intellectual *origins*, 20th-century functionalists examined its **living psychological and social roles**.

**1. Malinowski (Bio-Psychological Functionalism):** Studying **Trobriand Islanders**, Malinowski noted fishermen skipped magic in calm, predictable *lagoons*, yet performed elaborate rituals before risky *open-sea fishing*. Magic thus plugs gaps of **individual uncertainty and anxiety**, while religion sacralizes life crises (death, marriage) and restores emotional equilibrium.

**2. Radcliffe-Brown (Structural-Functionalism):** Inverting Malinowski, he argued rituals actually *create* anxiety if neglected—keeping collective social sentiments alive (e.g., **Andaman Islander** ceremonial weeping reinforcing community ties).

**3. Émile Durkheim:** Analyzing Australian **Arunta totemism** (*Elementary Forms of Religious Life*, 1912), Durkheim separated the **Sacred** from the **Profane**—holding that the totem symbolizes society''s collective moral power over individuals.

**Critique:** Functionalism struggles to explain **religious schisms, persecution, ideological manipulation, and rapid conversion**; it also borders on circularity (*ritual exists because it maintains order*).

**Conclusion:** Pairing functional insight with **Clifford Geertz''s** symbolic interpretation offers a richer lens on both faith''s solidarity and its capacity for conflict.', ARRAY['Malinowski (Trobriand deep-sea vs lagoon fishing)', 'Radcliffe-Brown (Andaman Islanders)', 'Émile Durkheim (Arunta Totemism)']::text[], ARRAY['P1-5', 'Religion & Magic']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 1, 6, 'P1-6', 20, 300, 'Trace the shift from Classical Evolutionism to Historical Particularism and Clifford Geertz''s Interpretive Anthropology.', 'Anthropological theory evolved from grand 19th-century armchair schemes to nuanced, meaning-centred ethnography.

**1. Classical Evolutionism (Late 19th Century):** **E.B. Tylor**, **L.H. Morgan**, and **J.G. Frazer** posited the *psychic unity of mankind*—arguing all societies ascend fixed **unilinear stages** (*Savagery → Barbarism → Civilization*). Relying on secondary missionary reports (*armchair anthropology*) and the *comparative method*, it suffered from severe **Eurocentric ethnocentrism** and ignored diffusion.

**2. Historical Particularism (Franz Boas, Early 20th Century):** Rebelling against unilinear laws, Boas advocated **inductive, first-hand fieldwork**, native-language mastery, and strict **cultural relativism**. Each society must be studied through its own unique historical, geographical, and ecological trajectory—never ranked on a Western ladder.

**3. Interpretive Anthropology (Clifford Geertz, 1970s):** Rejecting both rigid positivism and structuralist binary codes, Geertz defined culture as **''webs of significance''** spun by humans themselves. Using **''thick description''** (distinguishing an involuntary twitch from a conspiratorial wink), his famous *Deep Play: Notes on the Balinese Cockfight* read rituals like literary texts illuminating status, honour, and worldview.

**Critique & Synthesis:** Interpretive approaches can appear overly subjective and underplay material power structures—yet together with Boasian relativism, they cured anthropology of ethnocentrism and placed human meaning at the discipline''s core.', ARRAY['Tylor/Morgan', 'Franz Boas', 'Clifford Geertz (*Balinese Cockfight*)']::text[], ARRAY['P1-6', 'Anthropological Theories']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2022, 1, 7, 'P1-8', 15, 250, 'Explain the significance of Participant Observation in Anthropology. Contrast Emic and Etic perspectives and key ethical dilemmas in fieldwork.', '**Participant Observation**—pioneered systematically by **Bronisław Malinowski** in the Trobriand Islands (1915–18)—is anthropology''s hallmark research method: living within a community over extended periods, learning the vernacular, and balancing *participation* with *analytical observation*.

**Why It Is Irreplaceable:** Unlike snap surveys, immersion reveals **tacit norms**, emotional nuance, and the gap between *ideal culture* (what people claim) and *real culture* (what they practice).

**Emic vs. Etic Perspectives (Kenneth Pike):**
• **Emic (Insider):** Captures phenomena through the native''s own categories, symbols, and worldview (e.g., understanding *pollution* or *mana* as locals experience it).
• **Etic (Outsider):** Applies standardized, cross-cultural scientific categories enabling comparison across societies (e.g., *caloric yield* or *patrilocal residence*).
Sound ethnography captures *emic* depth first, then translates rigorously into *etic* theory.

**Core Ethical Dilemmas:**
• Obtaining genuine **informed consent** across language/literacy divides.
• Protecting **anonymity** and vulnerable communities from state/commercial exploitation (echoed in historical misuse controversies).
• Upholding **''Do No Harm''** and ensuring **reciprocity**—returning research insights and benefits rather than practising extractive fieldwork.

**Conclusion:** Rigorous participant observation guided by transparent ethics delivers both scientific accuracy and human dignity.', ARRAY['Malinowski (Trobriand Islands)', 'Kenneth Pike (Emic/Etic coinage)', 'AAA Code of Ethics']::text[], ARRAY['P1-8', 'Research Methods in Anthropology']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 1, 8, 'P1-9', 15, 250, 'Explain the Hardy–Weinberg Principle and discuss the evolutionary forces that disturb genetic equilibrium in human populations.', 'Proposed independently by **G.H. Hardy and Wilhelm Weinberg (1908)**, the **Hardy–Weinberg Equilibrium** states that in a large, randomly mating population free from evolutionary pressures, allele and genotype frequencies stay mathematically constant across generations.

**Equations:** For two alleles (*p* and *q*):
`p + q = 1`  and  `p² (AA) + 2pq (Aa) + q² (aa) = 1`

**Five Equilibrium Assumptions:** Infinite size, panmictic (random) mating, zero mutation, zero migration, and zero selection.

**Forces Disrupting Equilibrium (Drivers of Evolution):**
1. **Mutation:** Introduces brand-new alleles—slowly shifting frequencies yet providing raw evolutionary variation.
2. **Natural Selection:** Differential survival alters gene pools. *Balancing selection* preserves deleterious alleles where heterozygotes gain advantage—e.g., **Sickle-cell trait (HbAS)** conferring malaria resistance in Central India and West Africa.
3. **Genetic Drift:** Random sampling fluctuations in *small populations* (**Bottleneck Effect** after disasters; **Founder Effect**, e.g., high Ellis–van Creveld frequency among Old Order Amish or island isolates).
4. **Gene Flow (Migration):** Admixture homogenizes populations while introducing novel variants.
5. **Non-Random Mating / Inbreeding:** Consanguinity raises homozygosity (*q²*), exposing rare recessive disorders without directly shifting *p/q*.

**Conclusion:** Though real populations rarely meet ideal assumptions, Hardy–Weinberg acts as the crucial *null baseline* quantifying active human evolution and clinical carrier screening.', ARRAY['G.H. Hardy & W. Weinberg (1908)', 'Sickle-Cell heterozygote advantage (Africa/India)', 'Founder Effect (Amish/Island isolates)']::text[], ARRAY['P1-9', 'Human Genetics & Ecological Adaptation']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 1, 9, 'P1-9', 10, 150, 'Discuss human physiological and cultural adaptations to high-altitude hypoxia, illustrating with Tibetan, Andean, and Ethiopian populations.', 'Above 2,500–3,000 m, reduced barometric pressure induces **hypoxia** (low inspired oxygen) alongside cold, aridity, and intense UV radiation. Human populations survive through **acclimatization**, **genetic adaptation**, and **cultural buffering**.

**Three Distinct Biological Pathways:**
• **Tibetans / Sherpas:** Rather than thickening blood, they exhibit elevated resting **ventilation**, higher **nitric oxide** vasodilation, and a favourable **EPAS1 gene variant** (linked to ancient Denisovan introgression)—maintaining lower, healthier haemoglobin levels and avoiding altitude sickness.
• **Andeans (Quechua/Aymara):** Rely heavily on **elevated haemoglobin concentration (polycythemia)**, expanded lung volume, and a *barrel-shaped chest* developed through high-altitude childhood.
• **Ethiopian Highlanders (Amhara):** Sustain near-sea-level haemoglobin with unusually efficient arterial oxygen saturation—suggesting yet another evolutionary pathway.

**Cultural Adaptations:** Layered woollen garments, windproof stone housing, high-calorie diets (*tsampa*, yak-butter tea), seasonal transhumance, and pacing labour during thin-air exertion.

**Conclusion:** Convergent evolution across the Himalayas, Andes, and Ethiopian highlands illustrates the extraordinary synergy of **genetic diversity and cultural ingenuity**.', ARRAY['EPAS1 gene (Tibetan Denisovan introgression)', 'Andean polycythemia', 'Bergmann''s & Allen''s rules']::text[], ARRAY['P1-9', 'Ecological Adaptation']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2022, 1, 10, 'P1-12', 10, 150, 'Outline the major applications of Forensic Anthropology in criminal investigations, mass disasters, and human rights identification.', '**Forensic Anthropology** applies human osteology, skeletal biology, and archaeological excavation techniques to legal investigations involving decomposed, burned, or skeletonized remains.

**Core Applications:**
1. **Establishing the Biological Profile:**
   • **Sex:** Best judged from the **pelvis** (wider greater sciatic notch, broader sub-pubic angle in females) and skull (prominent brow ridge/mastoid in males).
   • **Age:** Estimated via dental eruption/wear, epiphyseal fusion of long bones, cranial sutures, and pubic symphysis morphology.
   • **Stature & Ancestry:** Reconstructed via femur/tibia regression equations (Trotter–Gleser) and craniofacial landmarks.
2. **Individualization & Identification:** Facial superimposition, dental records (**forensic odontology**), healed bone implants, and **STR DNA fingerprinting**.
3. **Trauma & Taphonomy:** Distinguishing *antemortem*, *perimortem* (sharp/blunt/ballistic force), and *postmortem* scavenging damage, plus estimating **Post-Mortem Interval (PMI)**.
4. **Disaster Victim Identification (DVI) & Human Rights:** Identifying victims of earthquakes, plane crashes, war crimes, and mass graves.

**Conclusion:** Beyond solving crimes, Forensic Anthropology serves a profound humanitarian purpose—delivering justice and restoring identity to families.', ARRAY['Krogman (*The Human Skeleton in Forensic Medicine*)', 'Disaster Victim Identification (DVI)']::text[], ARRAY['P1-12', 'Applications of Anthropology']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 2, 11, 'P2-1', 15, 250, 'Examine the evolutionary significance of Narmada Man (Hathnora) and the Siwalik hominoid fossils in reconstructing South Asian human evolution.', 'Although tropical humidity and soil acidity limit fossil preservation across India, two discoveries anchor South Asian palaeoanthropology:

**1. Siwalik Hominoids (Miocene, ~12–7 Ma):** Discovered across Himachal Pradesh, Punjab, and Pakistan''s Potwar Plateau, **Ramapithecus** and **Sivapithecus** reshaped ape evolution studies. Early scholars considered *Ramapithecus* the earliest hominid ancestor due to its thick enamel and parabolic jaw. Later cranial finds and molecular clocks (**David Pilbeam**, 1970s–80s) established *Ramapithecus* as likely the female/synonym of **Sivapithecus**—ancestral to the **orangutan clade**, not humans.

**2. Narmada Man (Hathnora, MP — Arun Sonakia, 1982):** Found alongside late **Acheulian stone handaxes** and extinct fauna, this partial calvarium (plus later clavicle finds) represents India''s **sole undisputed Pleistocene hominin fossil** (estimated ~250–300 ka). Its intermediate cranial capacity (~1,200–1,400 cc), thick vault, and curved parietal sparked debate classifying it as either *evolved Homo erectus* or **archaic Homo sapiens** (sometimes *H. heidelbergensis*).

**Evolutionary Significance:** Both finds disprove the myth of South Asia as an evolutionary backwater, revealing deep Miocene diversity and long-term Pleistocene hominin habitation across the Narmada corridor.

**Conclusion:** Renewed excavations across Narmada, Son, and Godavari basins remain vital to clarify South Asia''s exact role in modern human dispersal.', ARRAY['Arun Sonakia (1982 — Hathnora cranium)', 'Ramapithecus & Sivapithecus (Siwaliks, Pilgrim/Pilbeam)']::text[], ARRAY['P2-1', 'Indian Palaeoanthropology & Prehistory']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 2, 12, 'P2-3', 20, 300, 'Critically analyze Louis Dumont''s ''Homo Hierarchicus'' perspective on the Indian caste system and contrast it with M.N. Srinivas''s Dominant Caste and empirical village studies.', 'Few debates illuminate Indian anthropology more sharply than the contrast between **Louis Dumont''s** ideological structuralism and **M.N. Srinivas''s** empirical fieldwork.

**Dumont''s *Homo Hierarchicus* (1966):** Drawing on Indological texts and structuralism, Dumont argued Western society is *Homo Aequalis* (individual equality), whereas traditional Indian society is ***Homo Hierarchicus*** organized around one overarching binary: **Pure vs. Impure**. Crucially, ritual **status** (Brahmin) *encompasses* temporal **power** (Kshatriya), making hierarchy a consensual cultural principle rather than mere inequality.

**Major Critiques of Dumont:**
• **Brahminical ''Book-View'':** Critics like **Gerald Berreman** showed oppressed castes experienced hierarchy as coercion, not cheerful consensus.
• **Ahistorical & Rigid:** Treats caste as frozen, ignoring mobility, Buddhism/Bhakti rebellions, and modern democratic change.
• **Separate Power:** **André Béteille** (*Sripuram* study) proved caste, class, and power no longer neatly overlap.
• **Single-Hierarchy Myth:** **Dipankar Gupta** demonstrated every *jati* holds its own pride narrative—rejecting universal acceptance of Brahmin superiority.

**Srinivas''s Empirical Counter:** From his Mysore (**Rampura**) fieldwork, **M.N. Srinivas** coined **Dominant Caste**—proving real village authority rests on **landownership, numerical strength, local political muscle, education, and jobs**, often held by non-Brahmin middle castes. Through **Sanskritization**, groups actively contest and ascend the hierarchy.

**Conclusion:** While Dumont sharpened sensitivity to cultural symbolism, **field-view empiricism** reveals caste as a fluid, contested nexus of identity, land, and modern democratic politics.', ARRAY['Louis Dumont (*Homo Hierarchicus*, 1966)', 'M.N. Srinivas (Rampura study)', 'Gerald Berreman, André Béteille, Dipankar Gupta']::text[], ARRAY['P2-3', 'Indian Social System & Caste']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 2, 13, 'P2-3', 10, 150, 'Explain L.P. Vidyarthi''s concepts of ''Sacred Complex'' and ''Nature–Man–Spirit Complex'' and assess their enduring relevance in Indian Anthropology.', '**L.P. Vidyarthi** pioneered indigenous analytical frameworks capturing both India''s civilizational pilgrimage towns and forest tribal ecosystems.

**1. Sacred Complex (*The Sacred Complex in Hindu Gaya*, 1961):** Built around three interconnected elements:
• **Sacred Geography:** Specific shrines, rivers, and hills (*kshetras*).
• **Sacred Performances:** Rites like *pindadaan*, festivals, and baths.
• **Sacred Specialists:** Priests and ritual guides (*Gayawals*) bridging Sanskritic **Great Tradition** texts with village **Little Tradition** pilgrims.
It demonstrated how pilgrimage networks forged India''s cultural unity across linguistic borders.

**2. Nature–Man–Spirit Complex (*The Maler*, 1963):** Studying the Pahariya (**Maler**) hill tribe of Rajmahal Hills (Jharkhand), Vidyarthi modeled an indivisible ecological triad: **Nature** (forests supporting *Khallu* shifting cultivation), **Man** (family, village *Manjhi*, livelihood), and **Spirit** (*Gossaiyan* deities and ancestors regulating taboo and gratitude). Disturbing one corner—such as forest eviction—fractures the whole society.

**Enduring Relevance:** Both tools remain vital—guiding sensitive pilgrim-town planning (e.g., Varanasi, Puri) and explaining why tribal opposition to mining (e.g., Dongria Kondh on **Niyamgiri Hills**) is simultaneously ecological, social, and sacred.', ARRAY['L.P. Vidyarthi — *The Sacred Complex in Hindu Gaya* (1961) & *The Maler* (1963)', 'Makhan Jha (Ratanpur/Janakpur)']::text[], ARRAY['P2-3', 'Sacred Complex & Nature-Man-Spirit']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 2, 14, 'P2-5', 15, 250, 'Examine the significance of Indian Village Studies in dispelling colonial myths of the ''unchanging little republic''.', 'In 1830, British administrator **Charles Metcalfe** famously portrayed Indian villages as *''little republics''*, timeless, isolated, and largely independent of outside empires. Starting in the 1950s, intensive **Indian Village Studies** systematically dismantled that colonial stereotype.

**How Fieldwork Refuted Isolation & Stagnation:**
1. **External Kinship & Marriage:** Studying *Kishan Garhi* and *Rampur*, **McKim Marriott** and **Oscar Lewis** proved **village exogamy** constantly weaves hundreds of villages into regional affinal webs.
2. **Cultural & Trade Integration:** Through **Universalization and Parochialization**, local deities interacted with pan-Indian Sanskritic epics, while weekly *haats* and pilgrimage circuits integrated villages into wider economies.
3. **Internal Hierarchy vs. Romanticism:** **André Béteille** (*Sripuram*) and **Kathleen Gough** (*Kumbapettai*) exposed deep caste-land-power inequities—dispelling myths of harmonious egalitarian republics.
4. **Ongoing Change:** **M.N. Srinivas** (*Rampura*) and **S.C. Dube** (*Shamirpet*) documented active shifts driven by land reforms, cash crops, adult franchise, education, and migration.

**Contemporary Value:** Though rural India is today deeply networked via roads, remittances, and smartphones, village studies laid the empirical foundation for realistic **Panchayati Raj**, livelihood missions, and inclusive agrarian policy.', ARRAY['Charles Metcalfe', 'M.N. Srinivas (Rampura)', 'McKim Marriott (Kishan Garhi)', 'Kathleen Gough (Kumbapettai)', 'S.C. Dube (Shamirpet)']::text[], ARRAY['P2-5', 'Indian Village Studies']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 2, 15, 'P2-6', 15, 250, 'Analyze the socio-cultural and economic impacts of development-induced displacement on Scheduled Tribes in India. Suggest rights-based rehabilitation safeguards.', 'As highlighted by the **Xaxa Committee Report (2014)**, Scheduled Tribes—just **8.6%** of India''s population (Census 2011)—have borne roughly **40%+** of total post-Independence displacement caused by mega-dams, mines, industrial corridors, and wildlife reserves.

**Impacts (Michael Cernea''s IRR Model):**
• **Economic Impoverishment:** Cash compensation fails landless and forest-dependent communities lacking formal titles (*patta*). Loss of **Common Property Resources (CPRs)**—minor forest produce, grazing, fuelwood—pushes families into chronic debt and precarious urban labour.
• **Social Disarticulation:** Scattering tight-knit clan hamlets breaks reciprocal labour, customary dispute bodies, and elder care.
• **Cultural & Sacred Loss:** Uprooting disrupts *Nature–Man–Spirit* bonds, mother tongues, and ancestral burial/sacred groves.
• **Gender & Health Stress:** Tribal women lose independent forest livelihoods; relocated camps see higher anaemia, mental distress, and substance abuse.

**Rights-Based Safeguards:**
1. Enforce **Free, Prior, and Informed Consent (FPIC)** through empowered Gram Sabhas under **PESA, 1996** and the **Samatha Judgment (1997)** spirit.
2. Strictly complete **Forest Rights Act (2006)** individual and community titles *before* project diversion.
3. Deliver **land-for-land rehabilitation**, transparent Social Impact Assessments (SIAs) under **RFCTLARR Act, 2013**, and direct livelihood equity via **District Mineral Foundations (DMF)**.

**Conclusion:** Humane, rights-aligned rehabilitation ensures national infrastructure respects constitutional dignity (**Articles 21, 244, Fifth & Sixth Schedules**).', ARRAY['Xaxa Committee Report (2014)', 'Narmada/Polavaram/Kalinganagar contexts', 'RFCTLARR Act 2013 & FRA 2006']::text[], ARRAY['P2-6', 'Tribal Problems & Displacement']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 2, 16, 'P2-9', 20, 300, 'Trace the debate between Isolation, Assimilation, and Integration approaches to Indian tribal policy, and evaluate the effectiveness of Nehru''s Tribal Panchsheel and contemporary PVTG missions.', 'Independent India''s tribal policy emerged out of an iconic intellectual debate among anthropologists, administrators, and constitutional framers.

**1. Isolation (*Early Verrier Elwin*, 1939):** Witnessing brutal exploitation of the **Baiga** by contractors and moneylenders, Elwin proposed temporary protective *''National Parks''* restricting outside entry. *Critique:* Dismissed as romantic stasis turning vibrant communities into *''museum specimens''*.

**2. Assimilation (*G.S. Ghurye*, 1943):** Viewing tribes as **''Backward Hindus''**, Ghurye argued isolation kept them poor and urged seamless absorption into mainstream Hindu agrarian life. *Critique:* Undervalued distinct tribal identities, matrilineal freedoms, and languages—risking forced detribalization.

**3. Integration (*Nehru''s Tribal Panchsheel*, 1957):** Synthesized with a later, moderated Elwin, Nehru''s five principles became India''s guiding ethos:
1. Tribes should develop along lines of their **own genius**.
2. **Land and forest rights** must be respected.
3. Train **tribal teams** to administer themselves.
4. Avoid **over-administering** or overwhelming schemes.
5. Judge results by **human character evolved**, not funds spent.

**Evaluation Today:** Constitutional safeguards (**Fifth & Sixth Schedules, Art. 244, NCST Art. 338A**), **PESA (1996)**, **FRA (2006)**, Eklavya schools, **Sickle Cell Elimination Mission**, and **PM-JANMAN** (targeting **75 PVTGs**) mark major advances. Yet poor state PESA framing, mining displacement, healthcare deficits, and top-down bureaucratic targets keep Panchsheel partially unfulfilled.

**Conclusion:** Pairing empathetic **integration** with genuine **Gram Sabha self-determination** fulfils India''s constitutional promise of equality with dignity.', ARRAY['Verrier Elwin (National Park)', 'G.S. Ghurye (''Backward Hindus'')', 'Jawaharlal Nehru (Tribal Panchsheel)', 'PM-JANMAN (75 PVTGs)']::text[], ARRAY['P2-9', 'Tribal Policy & Constitutional Safeguards']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2021, 1, 17, 'P1-6', 15, 250, 'Critically examine the Culture and Personality school with reference to Ruth Benedict and Margaret Mead.', 'Emerging from **Franz Boas''s** American circle in the 1920s–40s, the **Culture and Personality school** merged anthropology with psychoanalysis to investigate how child-rearing and cultural norms shape shared adult temperament.

**Ruth Benedict (*Patterns of Culture*, 1934):** Argued each culture selects a dominant psychological ethos (*''personality writ large''*): **Zuni** Pueblo (*Apollonian*—calm, cooperative), **Kwakiutl** (*Dionysian*—competitive, ecstatic Potlatch), and **Dobu** (*paranoid/suspicious*).

**Margaret Mead:** In ***Coming of Age in Samoa (1928)***, she concluded adolescent turmoil is culturally produced rather than biologically inevitable. In ***Sex and Temperament (1935)***, comparing three New Guinea tribes (*Arapesh*—both gentle; *Mundugumor*—both fierce; *Tchambuli*—reversed Western stereotypes), she demonstrated gender traits are largely socially learned.

**Major Critiques:**
• **Derek Freeman (1983)** challenged Mead''s Samoan fieldwork as romanticized.
• Tended to **homogenize** entire societies into single labels—ignoring internal class, rebel, and subcultural variation (*Ruth Benedict''s* wartime *Chrysanthemum and the Sword* risked national stereotyping).

**Conclusion:** Despite methodological flaws, the school delivered a decisive blow against rigid biological determinism of gender, youth, and race.', ARRAY['Ruth Benedict (*Patterns of Culture*, 1934)', 'Margaret Mead (*Coming of Age in Samoa*, 1928; *Sex & Temperament*, 1935)', 'Derek Freeman critique']::text[], ARRAY['P1-6', 'Anthropological Theories']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 1, 18, 'P1-10', 10, 150, 'What is meant by the ''secular trend'' in human growth? Discuss the genetic and environmental factors driving human growth and senescence.', 'In human auxology (**J.M. Tanner**), the **secular trend** refers to sustained, multi-generational changes in physical maturation—chiefly **taller adult stature**, increased average birth weight, and **earlier age at menarche** observed globally over the past century.

**Interaction of Genetics & Environment:**
• **Genetics** sets the *reaction range* (maximum growth ceiling, e.g., polygenic height loci, hormonal axis).
• **Environment** determines how much of that potential is realized: protein-energy nutrition, micronutrients (iron, zinc, calcium), safe drinking water/sanitation (**curbing diarrhoeal stunting**), vaccination, reduced child labour, and maternal health. Where deprivation persists, secular trends stall or reverse.

**Senescence:** Post-peak physiological decline reflects cumulative oxidative stress, telomere shortening, reduced bone density, and sarcopenia—strongly modulated by diet, physical activity, and healthcare access.

**Indian Relevance:** Persistent stunting flagged in NFHS surveys underscores why **POSHAN Abhiyaan** and sanitation directly unlock India''s genetic human-capital potential.', ARRAY['J.M. Tanner (human auxology)', 'W.H. Sheldon somatotypes', 'NFHS-5 child stunting insights']::text[], ARRAY['P1-10', 'Human Growth & Development']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2022, 2, 19, 'P2-1', 15, 250, 'Critically evaluate the various theories proposed for the decline of the Indus Valley Civilization from an anthropological and ecological perspective.', 'Around **1900 BCE**, the Mature Harappan urban system fractured—abandoning planned citadels, uniform seals, and long-distance trade. Modern archaeology treats this not as abrupt biological annihilation, but as **phased de-urbanization**.

**Critique of Single-Cause Theories:**
• **Aryan Invasion (*Mortimer Wheeler*):** Pointing to Mohenjo-daro skeletons, Wheeler blamed violent invasion. Bio-archaeological audits (**Kenneth Kennedy**, **George Dales**) refuted this—finding no battle wounds, unaligned strata, and no contemporaneous massacre.
• **Tectonic Floods (*Robert Raikes*):** Explains localized siltation at Mohenjo-daro, not dry-zone collapse in Rajasthan or Gujarat.

**Modern Multi-Causal Ecological Consensus:**
1. **Monsoon Weakening (4.2 ka Event):** Palaeoclimatic lake-core data (**Gurdip Singh**, *Kotla Dahar*) confirm prolonged aridification weakening summer monsoons.
2. **Fluvial Re-organization:** Shift/drying of the **Ghaggar–Hakra** river system forced agricultural retreat eastward toward the Ganga–Yamuna doab.
3. **Trade Contraction & Salinization:** Declining Mesopotamian demand reduced urban surplus while over-irrigation hurt soils.

**Conclusion:** People did not disappear; they **adapted regionally** into smaller farming villages (*Late Harappan*), preserving agricultural and craft lineages that nourished later Indian civilization.', ARRAY['Mortimer Wheeler (Aryan invasion)', 'Robert Raikes & G.F. Dales (tectonic/flooding)', 'Gurdip Singh & R. Possehl (aridity/monsoon shift)']::text[], ARRAY['P2-1', 'Indus Valley Civilization']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 2, 20, 'P2-2', 10, 150, 'Critically examine the racial classifications of the Indian population proposed by H.H. Risley and B.S. Guha in light of modern population genetics.', 'During the early 20th century, colonial administrators and anthropologists classified India''s diverse population using **anthropometry** (stature, cephalic, and nasal indices).

**1. H.H. Risley (1901 Census):** Proposed **7 racial types** (*Turko-Iranian, Indo-Aryan, Scytho-Dravidian, Aryo-Dravidian, Mongolo-Dravidian, Mongoloid, Dravidian*). **Severe Critique:** Risley notoriously claimed caste hierarchy matched racial purity (*''nasal index inversely tracks social rank''*), feeding colonial divisions and scientific racism.

**2. B.S. Guha (1931 Census):** Offered a more rigorous **6-type classification** (*Negrito, Proto-Australoid, Mongoloid, Mediterranean, Western Brachycephals, Nordic*). Though free of Risley''s overt caste-purity dogma, it still treated populations as **static, discrete ''types''** rather than dynamic admixtures (also disputed by **S.S. Sarkar**).

**Modern Genomic Reality:** Ancient and population DNA studies (**Reich et al., CCMB**) establish that nearly all South Asian groups descend from deep, centuries-long admixture of **Ancestral South Indians (ASI)**, **Ancestral North Indians (ANI)**, plus Austro-Asiatic and Tibeto-Burman lineages—making biological ''pure races'' scientifically obsolete.

**Conclusion:** Typological schemes remain historically instructive, yet modern anthropology recognizes Indian diversity as a **continuous genetic mosaic**, shaped by millennia of migration and unity.', ARRAY['H.H. Risley (1901 Census — 7 types)', 'B.S. Guha (1931 Census — 6 main types)', 'ASI People of India / Reich et al. (ASI & ANI ancestry)']::text[], ARRAY['P2-2', 'Demographic Profile of India']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2024, 2, 21, 'P2-7', 10, 150, 'What are Particularly Vulnerable Tribal Groups (PVTGs)? Discuss their key socio-economic and health challenges along with targeted interventions under PM-JANMAN.', 'Following the **Dhebar Commission (1960–61)**, India identified the most vulnerable sub-set of Scheduled Tribes as Primitive Tribal Groups—renamed **Particularly Vulnerable Tribal Groups (PVTGs)** in 2006. Today **75 PVTGs** reside across 18 states and Andaman & Nicobar Islands (Odisha hosting the largest share: 13).

**Four Criteria:** (1) Pre-agricultural technology, (2) Stagnant or declining population, (3) Extremely low literacy, and (4) Subsistence-level economy.

**Key Challenges:**
• **Health Crisis:** Disproportionately high **sickle-cell anaemia**, malaria, tuberculosis, maternal mortality, and childhood wasting.
• **Habitat & Rights Gaps:** Exclusion from formal land titles, forest access restrictions, and climate shocks harming foraging livelihoods.
• **Connectivity Deficit:** Remote hamlets lacking all-weather roads, electricity, safe water, and mother-tongue schooling.

**Targeted Interventions:** Launched in 2023, **PM-JANMAN** converges **11 mission-mode interventions** across 9 ministries—housing, piped water, mobile medical units, solar power, roads, *Van Dhan* livelihood centres, and hostel education—complemented by the **National Sickle Cell Anaemia Elimination Mission (2047)**.

**Conclusion:** Effective PVTG welfare requires *culturally respectful, participatory execution*—especially strict **non-interference** for uncontacted groups like the Sentinelese.', ARRAY['Dhebar Commission (1960–61)', '75 PVTGs across 18 States & 1 UT (Odisha highest: 13)', 'Jarawa, Sentinelese, Onge, Baiga, Birhor, Toda']::text[], ARRAY['P2-7', 'Tribal Health & PVTGs']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2022, 2, 22, 'P2-8', 15, 250, 'Explain the concept of ''Tribe–Caste Continuum'' with reference to F.G. Bailey, Surajit Sinha, and N.K. Bose''s ''Hindu Method of Tribal Absorption''.', 'Colonial ethnography drew a sharp line between *''isolated egalitarian tribes''* and *''hierarchical Hindu castes.''* Post-Independence Indian anthropologists revealed that in practice both sit along a fluid **Tribe–Caste Continuum**.

**1. F.G. Bailey (*Tribe, Caste and Nation*, 1960):** Studying the **Kondh** and Oriya caste villages of Odisha, Bailey defined the poles structurally: the *tribal pole* features segmentary egalitarianism with direct land access; the *caste pole* features organic interdependence and hierarchy. Most communities occupy intermediate points.

**2. Surajit Sinha (*State Formation & Rajput Myth*, 1962):** Studying the **Bhumij** of central/eastern India, Sinha showed how settled plough agriculture, kingship, and land surplus turned tribal chiefs into *Kshatriya/Rajput* lineages—bridging tribe and caste over centuries.

**3. N.K. Bose (*Hindu Method of Tribal Absorption*, 1941):** Observing **Juang** and **Bhumij** shifts, Bose argued economically pressured tribes willingly joined the caste system for craft-exchange security and famine protection—retaining native gods and customs inside plural Hinduism, albeit typically absorbed near lower ranks.

**Critique & Contemporary Twist:** Modern democratic incentives (**ST reservations, PESA, cultural pride**) increasingly drive **re-tribalization**—communities asserting distinct *Adivasi* identity rather than seeking Sanskritic absorption.

**Conclusion:** Indian social categories are never static; they shift continuously with land, state power, and political identity.', ARRAY['F.G. Bailey (*Tribe, Caste and Nation*, 1960 — Kondh/Oriya)', 'Surajit Sinha (Bhumij-Rajput continuum)', 'N.K. Bose (Juang/Bhumij)']::text[], ARRAY['P2-8', 'Tribe-Caste Continuum']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2023, 2, 23, 'P2-9', 15, 250, 'Compare the constitutional provisions of the Fifth and Sixth Schedules and critically evaluate the implementation of the PESA Act, 1996.', 'Under **Article 244**, the Indian Constitution establishes **two distinct asymmetric frameworks** protecting Scheduled Areas from exploitation and forced assimilation.

**Fifth Schedule vs. Sixth Schedule:**
• **Scope:** Fifth Schedule covers **10 mainland states** (MP, Chhattisgarh, Jharkhand, Odisha, Maharashtra, Gujarat, Rajasthan, Andhra Pradesh, Telangana, Himachal). Sixth Schedule covers **4 Northeastern states** (**AMTM**: Assam, Meghalaya, Tripura, Mizoram).
• **Autonomy Level:** Fifth Schedule relies on a *largely advisory* **Tribes Advisory Council (TAC)** plus Governor''s regulatory powers. Sixth Schedule establishes elected **Autonomous District Councils (ADCs)** wielding genuine legislative, judicial, civil-police, and taxation powers.

**PESA Act, 1996 (Based on Bhuriya Committee):** Extending Panchayati Raj to Fifth Schedule Areas, PESA crowns the **Gram Sabha** as the sovereign local pillar—granting rights over **minor forest produce (MFP)**, mandatory consultation on **land acquisition/rehabilitation**, approval of minor-mineral leases, moneylender control, and cultural preservation (powerfully affirmed in the ***Samatha (1997)*** and ***Niyamgiri (2013)*** verdicts).

**Critical Implementation Gaps:**
• Several states delayed framing PESA rules or diluted consent into mere *''non-binding consultation.''*
• Poor alignment between state Mining/Forest Acts and PESA creates bureaucratic friction.
• Weak digital/administrative capacity and limited independent funds hinder Gram Sabha enforcement.

**Conclusion:** True self-rule demands uniform enforcement of PESA rules, empowered TACs, and treating Gram Sabhas as constitutional partners rather than rubber stamps.', ARRAY['Article 244(1) & 244(2)', 'Bhuriya Committee (1995)', 'Samatha Judgment (1997)', 'Niyamgiri Gram Sabha Verdict (2013)']::text[], ARRAY['P2-9', 'Fifth vs Sixth Schedule & PESA']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2021, 2, 24, 'P2-5', 10, 150, 'Define Sanskritization. Discuss its limitations and contrast it with Westernization and Modernization in contemporary India.', 'Coined by **M.N. Srinivas** in his Coorg study (1952), **Sanskritization** describes the process by which a lower *jati*, tribe, or group alters its customs, rituals, diet, and pantheon in the direction of a higher—often *twice-born* or locally **Dominant Caste**—to claim upward status over one or two generations.

**Key Limitations:**
• **Positional, Not Structural:** Shifts a group''s rung without dismantling caste hierarchy itself.
• **Gender Cost:** Historically tightened patriarchal restrictions (dowry, seclusion, banning widow remarriage) in emulating upper-caste norms.
• **Counter-Currents:** Fails to explain **De-Sanskritization**—asserting tribal/Dalit/OBC pride and seeking affirmative-action classification.

**Contrast with Westernization & Modernization:**
• **Westernization** denotes institutional, technological, and value changes triggered directly by **British colonial contact** (secular law, print, education).
• **Modernization** represents broader global transitions toward **rationality, scientific temper, individual rights, and industrial democracy**.

**Conclusion:** While Sanskritization clarified pre-1970s cultural mobility, democratic reservations, education, and media today power far more assertive **egalitarian identity politics**.', ARRAY['M.N. Srinivas (Coorg & Rampura)', 'M.S.A. Rao', 'Yogendra Singh']::text[], ARRAY['P2-5', 'Sanskritization & Social Change']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2020, 1, 25, 'P1-1', 15, 250, 'Distinguish between relative and absolute dating methods in Prehistoric Archaeology, detailing Radiocarbon (C-14) and Potassium–Argon (K–Ar) techniques.', 'Accurate chronology turns isolated stone tools and bones into human history. Prehistoric archaeology deploys **relative** and **absolute (chronometric)** dating in tandem.

**Relative Dating** establishes *''older than / younger than''* order without exact years: **Stratigraphy** (Law of Superposition), **Typology** (seriation of tool styles), **Fluorine/Uranium uptake** in buried bone, and **Pollen analysis (palynology)**.

**Absolute Dating** yields numerical age ranges:
• **Radiocarbon (C-14, Willard Libby):** Living organisms absorb atmospheric C-14; after death it decays into N-14 with a **half-life of ~5,730 years**. Ideal for charcoal, wood, and bone up to **~50,000 years** (Neolithic, Harappan, Upper Palaeolithic), calibrated against **dendrochronology**.
• **Potassium–Argon (K–Ar):** Measures decay of radioactive K-40 to Ar-40 (**half-life ~1.25 billion years**) trapped in volcanic rocks/ash. Indispensable for early hominin sites like **Olduvai Gorge** and *Australopithecus afarensis* (**Lucy**, >3 Ma).
• **Other Key Tools:** Thermoluminescence (pottery), Uranium-series (cave calcite), and Electron Spin Resonance (tooth enamel).

**Conclusion:** Cross-checking relative context with multiple chronometric clocks ensures reliable reconstruction of human evolution.', ARRAY['Willard Libby (C-14, 1949)', 'Stratigraphy & Fluorine test', 'Olduvai Gorge K–Ar dating']::text[], ARRAY['P1-1', 'Prehistoric Dating & Archaeology']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2019, 1, 26, 'P1-1', 15, 250, 'Discuss the anatomical and skeletal changes associated with erect posture and habitual bipedalism in humans, along with evolutionary advantages.', 'Evidence such as the **3.6 Ma Laetoli footprints** confirms **habitual bipedalism** preceded brain expansion in hominin evolution.

**Major Skeletal Modifications:**
• **Skull:** *Foramen magnum* shifts centrally beneath the cranium to balance the head upright.
• **Spine & Ribcage:** Straight ape spine evolves into an **S-shaped curve** (cervical/lumbar lordosis) absorbing vertical shock; ribcage flattens.
• **Pelvis:** Elongated blade shortens into a **broad, basin-shaped bowl** supporting internal viscera and anchoring *gluteal abductors*.
• **Lower Limbs & Foot:** Longer femur angled inward (**valgus knee**), robust patella, **non-opposable hallux (big toe)**, and longitudinal/transverse **arches** acting as spring levers.

**Evolutionary Advantages:** Freed hands for carrying infants, food, and tools; cut midday solar heat load (**Peter Wheeler**); enhanced long-distance endurance efficiency; and widened horizon visibility across woodland–savanna mosaics.

**Trade-Offs:** Bipedalism carried biomechanical costs—chronic lower-back pain, knee wear, varicose veins, and the **obstetrical dilemma** (narrower pelvis vs large infant cranium).

**Conclusion:** Erect posture was the pivotal gateway enabling technological mastery and human global dispersal.', ARRAY['Laetoli footprints (3.6 Ma)', 'Australopithecus afarensis', 'Owen Lovejoy (provisioning) & Peter Wheeler (thermoregulation)']::text[], ARRAY['P1-1', 'Primate Erect Posture & Bipedalism']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2018, 1, 27, 'P1-2', 10, 150, 'Critically examine the major anthropological theories explaining the universality of the incest taboo.', 'The **incest taboo**—prohibiting sexual union between close primary kin—stands as one of humanity''s closest cultural universals.

**Major Explanations:**
1. **Biological / Inbreeding Avoidance:** Suppresses harmful recessive homozygosity—though early humans lacked explicit genetic awareness.
2. **Westermarck Effect:** Children raised closely together develop innate sexual aversion, corroborated by *Taiwanese minor-marriage* and *Israeli kibbutz* studies.
3. **Psychoanalytic (Freud):** Supposedly represses Oedipal desires—widely viewed as unprovable.
4. **Functional (Malinowski):** Protects nuclear-family role clarity, authority, and cooperation from sexual rivalry.
5. **Alliance Theory (Lévi-Strauss / E.B. Tylor):** The decisive social engine—compelling exogamy (*''marry out or die out''*) to forge peace, trade, and kinship alliances across bands.

**Conclusion:** Biological selection, childhood psychology, and alliance solidarity reinforce one another—making the incest taboo humanity''s foundational bridge from **nature to culture**.', ARRAY['Edward Westermarck', 'Sigmund Freud', 'Bronisław Malinowski', 'Claude Lévi-Strauss', 'Leslie White']::text[], ARRAY['P1-2', 'Marriage & Incest Taboo']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2017, 1, 28, 'P1-7', 10, 150, 'Critically examine the Sapir–Whorf Hypothesis (linguistic relativity) with ethnographic examples.', 'Formulated by **Edward Sapir** and **Benjamin Lee Whorf**, the **Sapir–Whorf Hypothesis** proposes that language is not a neutral pipe for thoughts—it actively shapes how humans categorize reality.

**Strong vs. Weak Forms:**
• *Linguistic Determinism (Strong):* Language rigidly restricts what speakers can think. Largely **discredited** today—people easily grasp ideas lacking a single native word (e.g., translating poetry or science).
• *Linguistic Relativity (Weak):* Language subtly **channels attention, memory, and spatial framing**.

**Ethnographic Evidence & Counter-Evidence:** Whorf cited the **Hopi** language''s cyclical view of time versus English past–present–future linearity. Modern cognitive studies show Australia''s **Guugu Yimithirr** speakers (using absolute N/S/E/W directions rather than left/right) display extraordinary spatial orientation. Conversely, **Berlin & Kay** showed universal focal-colour sequences across cultures, while **Noam Chomsky** emphasized innate *Universal Grammar*.

**Conclusion:** Language does not build a prison around the mind—it acts as a finely tuned **cultural lens**, highlighting why preserving endangered tribal tongues preserves irreplaceable ecological wisdom.', ARRAY['Edward Sapir', 'Benjamin Lee Whorf (Hopi time concepts)', 'Berlin & Kay (colour terms)', 'Noam Chomsky (Universal Grammar)']::text[], ARRAY['P1-7', 'Language & Sapir-Whorf Hypothesis']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2020, 1, 29, 'P1-9', 15, 250, 'Classify human chromosomal aberrations with clinical examples, and critically explain why modern biological anthropology rejects the concept of ''biological race''.', 'Normal human somatic cells carry **46 chromosomes (22 autosome pairs + XX/XY)**. Errors during meiosis or DNA repair produce **chromosomal aberrations**:

**1. Numerical (Aneuploidy — Non-disjunction):**
• *Autosomal Trisomies:* **Down Syndrome (47,+21)**—intellectual disability, epicanthic folds, hypotonia; **Edwards (18)** and **Patau (13)**.
• *Sex-Chromosome:* **Turner Syndrome (45,X)**—short stature, webbed neck, sterile females; **Klinefelter (47,XXY)**—tall males, hypogonadism.

**2. Structural Alterations:** **Deletion** (*Cri-du-chat*, 5p−), **Duplication**, **Inversion**, and **Translocation** (e.g., *Philadelphia chromosome*, t(9;22), driving chronic myeloid leukaemia).

**Why Biological ''Race'' Is Rejected:**
• **Within-Group Diversity (*Richard Lewontin, 1972*):** Roughly **85%** of human genetic variation occurs *within* any single local population—leaving minimal between-continent divergence.
• **Clinal & Discordant Traits:** Skin pigmentation (adaptive UV cline), ABO blood groups, and lactose tolerance do not cluster into neat racial boundaries.
• **No Subspecies:** All living humans share >99.9% DNA sequence identity.

**Conclusion:** Biological anthropology classifies **race as a social—not genetic—category**, while tracking social health disparities produced by racism.', ARRAY['Trisomy 21 (Down), 45,X (Turner), 47,XXY (Klinefelter)', 'Richard Lewontin (1972 — 85% within-group variation)', 'AAA Statement on Race']::text[], ARRAY['P1-9', 'Chromosomal Aberrations & Race']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2016, 1, 30, 'P1-11', 10, 150, 'Discuss the biological, social, and cultural factors influencing human fertility differentials in India.', 'While biology sets the outer boundary of human reproduction (**fecundity**—menarche to menopause, ovulation, gestation), actual birth rates (**fertility**) are powerfully steered by social and cultural institutions.

**Biological Determinants:** Maternal nutrition, lactational amenorrhea (extended breastfeeding spacing births), reproductive tract infections, and maternal age.

**Socio-Cultural Factors (*Davis & Blake Framework, 1956*):**
• **Intercourse Variables:** Mean age at marriage, widow-remarriage taboos, post-partum abstinence.
• **Conception Variables:** Literacy, awareness, cultural attitudes toward contraception, and **male vs. female sterilization** skew.
• **Gestation & Motivation:** High infant mortality prompting *insurance births*, **son preference**, and economic value of farm labour vs. rising urban child-rearing costs.

**Indian Reality (NFHS-5):** National TFR reached **2.0**—dropping steeply wherever **female secondary schooling, age at marriage, and salaried jobs** expanded.

**Conclusion:** Humane demographic stabilization rests firmly on **women''s agency, healthcare quality, and informed choice**.', ARRAY['Kingsley Davis & Judith Blake (Intermediate Variables Framework, 1956)', 'NFHS-5 TFR trends']::text[], ARRAY['P1-11', 'Demography & Fertility']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2020, 2, 31, 'P2-1', 15, 250, 'Highlight the distinguishing features of Indian Mesolithic and Neolithic cultures, citing key excavated sites and Bhimbetka rock art.', 'Following the Pleistocene Ice Age (~10,000 BCE), Indian prehistory transitioned from foraging to settled food production through two rich phases.

**Mesolithic Culture (Holocene Microliths):** Defined by tiny geometric **microlithic blades, crescents, and triangles** hafted onto wood/bone arrows. Sites like **Bagor** (Rajasthan) and **Adamgarh** (MP) reveal early animal domestication alongside hunting–gathering. UNESCO-listed **Bhimbetka** rock shelters preserve vibrant ochre paintings portraying group hunts, masked dances, childbirth, and harmony with fauna.

**Neolithic Revolution — Regional Mosaic:**
• **North-West (*Mehrgarh*):** Earliest South Asian farming (~7000 BCE)—wheat, barley, mud-brick granaries, and bead craft.
• **Northern (*Burzahom, Gufkral*):** Subterranean **pit dwellings** against Kashmir frost and unique human–dog burials.
• **Mid-Ganga (*Chirand, Koldihwa*):** Abundant **bone tools** and early rice cultivation evidence.
• **North-East (*Daojali Hading*):** Jadeite shouldered celts and cord-impressed pottery reflecting Southeast Asian links.
• **Southern (*Utnur, Piklihal, Brahmagiri*):** Signature **Ashmounds**—burnt cow-dung enclosures of mobile pastoralists.

**Conclusion:** Rather than one monolithic package, India''s Neolithic emerged as a **vibrant regional patchwork** grounding later Chalcolithic and Harappan civilizations.', ARRAY['Bhimbetka (V.S. Wakankar), Bagor, Langhnaj', 'Mehrgarh, Burzahom (pit dwellings), Chirand, Daojali Hading, Ashmound sites (Piklihal)']::text[], ARRAY['P2-1', 'Mesolithic & Neolithic Cultures of India']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2019, 2, 32, 'P2-3', 10, 150, 'Explain the interrelationship among Varnashrama, Purushartha, Karma, and Rina in traditional Indian social thought and note their contemporary shifts.', 'Classical Hindu social organization (**P.H. Prabhu**) wove four interconnected ideals linking personal fulfilment with civic duty:

• **Purusharthas (Four Life Aims):** *Dharma* (righteous duty), *Artha* (prosperity), *Kama* (pleasure), and *Moksha* (liberation)—ensuring wealth and desire remain ethically bounded by *Dharma*.
• **Ashramas (Four Stages):** *Brahmacharya* (learning), *Grihastha* (householder anchor), *Vanaprastha* (mentoring detachment), and *Sannyasa* (renunciation).
• **Rina (Three Debts):** *Deva Rina* (to nature/gods via sacrifice), *Rishi Rina* (to teachers via learning), and *Pitra Rina* (to ancestors via raising next generations)—institutionalizing **intergenerational reciprocity**.
• **Varna & Karma:** Intended theoretically as functional division; historically *Karma* and rebirth also functioned ideologically to normalize birth-based caste hierarchy.

**Modern Transformation:** India''s 1950 Constitution decisively repudiates hereditary *varna* inequality. Yet the spirit of **ethical balance (*Dharma–Artha*), lifelong learning, and ecological gratitude (*Deva Rina*)** remains widely resonant.', ARRAY['P.H. Prabhu (*Hindu Social Organization*)', 'Irawati Karve']::text[], ARRAY['P2-3', 'Varnashrama, Purushartha & Rina']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2018, 2, 33, 'P2-4', 15, 250, 'Trace the formative, constructive, and analytical phases in the growth of Anthropology in India, highlighting key pioneer scholars.', 'Following **L.P. Vidyarthi''s** landmark historiography, Indian Anthropology matured across three broad phases:

**1. Formative Phase (1774–1919):** Triggered by Sir William Jones''s **Asiatic Society (1784)** and colonial census needs (*Risley, Thurston, Crooke*). While largely descriptive and tied to administration, **S.C. Roy** (*''Father of Indian Ethnography''*) broke new ground with deeply empathetic monographs on *Mundas (1912)* and *Oraons (1915)*.

**2. Constructive Phase (1920–1949):** Anchored by the **University of Calcutta''s Anthropology Department (1920)** and S.C. Roy''s journal ***Man in India (1921)***. Scholars like **D.N. Majumdar**, **N.K. Bose**, **B.S. Guha** (founder-director, ASI 1945), **Irawati Karve**, and **Verrier Elwin** professionalized physical, prehistoric, and tribal fieldwork.

**3. Analytical Phase (1950–Present):** Moving beyond pure description into **theory building and policy**—village studies (**Srinivas**, **Dube**, **Béteille**), **Sacred Complex** (**Vidyarthi**), tribe-caste continuum (**Surajit Sinha**), and contemporary focus on displacement, gender, genomics, climate change, and **PVTG rights**.

**Conclusion:** Today, Indian anthropology blends global methodological rigour with grounded indigenous insight serving inclusive nation-building.', ARRAY['L.P. Vidyarthi''s 3-phase scheme', 'Asiatic Society (1784)', 'S.C. Roy, D.N. Majumdar, M.N. Srinivas, Irawati Karve, N.K. Bose']::text[], ARRAY['P2-4', 'Growth of Indian Anthropology']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2020, 2, 34, 'P2-6', 15, 250, 'Trace the evolution of India''s forest policies from 1865 to the Forest Rights Act, 2006, and assess how historical alienation fuelled tribal unrest.', 'Over 150 years, India''s forest governance swung dramatically from **colonial exclusion** to **statutory rights recognition**.

**Colonial Rupture (1865, 1878, 1927 Acts):** Driven by railway sleepers and timber revenue, British law turned ancestral forest commons into *Reserved, Protected, and Village Forests*. Labeling shifting cultivation destructive and criminalizing foraging triggered fierce uprisings—including **Birsa Munda''s *Ulgulan***, the **Bastar Rebellion (1910)**, and **Alluri Sitarama Raju''s Rampa revolt**.

**Post-Independence Shift:** The **1952 Policy** retained state primacy for industrial timber and dams. Only the **National Forest Policy, 1988** recognized symbiotic tribal–forest ties, launching *Joint Forest Management*.

**The Forest Rights Act (2006):** Explicitly acknowledging *''historical injustice,''* FRA grants **Individual Forest Rights (IFR)**, **Community Forest Resource (CFR)** management rights, and **habitat rights for PVTGs** via the Gram Sabha.

**Implementation Gaps:** High claim rejections without written reasons, weak CFR title delivery in central India, overlapping conservation evictions, and pressure for linear/mining clearances perpetuate alienation and LWE grievances.

**Conclusion:** Empowering Gram Sabhas under **FRA 2006** simultaneously restores constitutional justice and delivers stronger, community-guarded forests.', ARRAY['Indian Forest Acts (1865, 1878, 1927)', 'National Forest Policy (1952 & 1988)', 'Forest Rights Act (2006) — IFR & CFR']::text[], ARRAY['P2-6', 'Forest Policies & Tribal Rights']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2019, 2, 35, 'P2-7', 10, 150, 'Distinguish between ''ethnicity'' and ''regionalism'' in the context of Indian tribal movements across Northeast and Central India.', 'While **ethnicity** mobilizes solidarity around shared heritage, language, and ancestry, **regionalism** focuses on territorial autonomy, resource control, and administrative fairness.

**Central India vs. Northeast India:**
• **Central India (*Jharkhand, Bastar, Chotanagpur*):** Driven largely by **material deprivation**—industrial land loss, forest-rights denial, and outsider *diku* exploitation—culminating historically in democratic statehood demands (**Jharkhand, 2000**).
• **Northeast India (*Naga, Mizo, Bodo, Kuki-Zo contexts*):** Shaped by distinct ethno-linguistic identities, minimal pre-1947 integration, international borders, and anxieties over demographic change—ranging from cultural preservation to **Sixth Schedule** autonomy and historic peace accords (e.g., *Mizo Accord 1986*, *Bodo Accord 2020*).

**Way Forward:** India''s democratic toolkit succeeds when pairing **asymmetric constitutional flexibility** (Article 371, Sixth Schedule), genuine **PESA/FRA** empowerment, equitable infrastructure, and respectful dialogue.', ARRAY['L.K. Mahapatra & K.S. Singh (tribal movement typologies)', 'Naga/Mizo/Bodo vs Jharkhand/Gondwana movements']::text[], ARRAY['P2-7', 'Tribal Unrest & Ethnicity']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('ANTH', 2017, 2, 36, 'P2-9', 10, 150, 'Explain Sol Tax''s ''Action Anthropology'' and Participatory Rural Appraisal (PRA) and discuss their utility in tribal development programmes.', 'Traditional top-down tribal schemes often faltered because planners rarely listened to local needs. Two anthropological methodologies correct this flaw:

**1. Action Anthropology (*Sol Tax*, 1951):** Working with the **Fox Indians** of Iowa, Tax broke with detached neutrality *and* paternalistic *applied anthropology*. Instead, the anthropologist **learns *and* assists simultaneously**—helping communities clarify their *own* goals and expand options without dictating choices.

**2. Participatory Rural Appraisal (*Robert Chambers*):** Replaces rigid outside questionnaires with visual, egalitarian **field tools** accessible across literacy levels—**social/resource maps** drawn with chalk/stones, **transect walks**, **seasonal calendars** (capturing hunger/migration months), and **Venn diagrams** of trusted institutions.

**Utility in India:** Both methods directly strengthen **Gram Sabha micro-planning**, **PESA/FRA** boundary mapping, culturally suitable *PVTG* housing/health delivery, and *Van Dhan* livelihood planning—operationalizing Nehru''s **Tribal Panchsheel** in practice.', ARRAY['Sol Tax (Fox Indians project, 1951)', 'Robert Chambers (PRA)']::text[], ARRAY['P2-9', 'Action Anthropology & PRA']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 1, 1, 'S1-4', 20, 300, 'Compare Karl Marx''s theory of alienation with Émile Durkheim''s concept of anomie. How do both illuminate modern gig-economy and urban work?', 'Both **Karl Marx''s alienation** and **Émile Durkheim''s anomie** diagnose the human cost of modern industrial transition—yet locate its root causes differently.

**Karl Marx — Alienation (*1844 Manuscripts*):**
Under capitalist private property, labour becomes a commodity stripped of creative control. Workers suffer **four-fold alienation**: from the **product** (appropriated by capital), the **process** (repetitive, externally dictated tasks), **species-being** (human creative essence), and **fellow workers** (pitted into competition).

**Émile Durkheim — Anomie (*Division of Labour*, 1893; *Suicide*, 1897):**
Rather than capitalism itself, Durkheim blames **normlessness** when rapid industrial or economic shifts outpace shared moral regulation—creating infinite unguided desires, isolation, and abnormal *anomic division of labour*.

**Key Contrast:**
• *Root:* Economic exploitation (Marx) vs. weak moral/normative integration (Durkheim).
• *Remedy:* Abolishing private ownership of production via proletarian revolution (Marx) vs. building moral **occupational guilds**, education, and civic solidarity (Durkheim).

**Relevance to Gig Economy & Urban Work:** Delivery riders and IT freelancers experience **Marxian alienation**—governed by opaque algorithms with zero say over rates or deactivation—alongside **Durkheimian anomie**, working atomized without unions, stable routines, or safety nets.

**Conclusion:** Humane 21st-century labour policy requires merging fair worker agency (Marx) with robust portable security and solidarity (Durkheim).', ARRAY['Karl Marx (*1844 Manuscripts*)', 'Émile Durkheim (*Division of Labour*, *Suicide*)', 'George Ritzer (McDonaldization)']::text[], ARRAY['S1-4', 'Sociological Thinkers']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 1, 2, 'S1-4', 15, 250, 'Critically evaluate Max Weber''s thesis in ''The Protestant Ethic and the Spirit of Capitalism''. Does it apply to Indian entrepreneurial communities?', 'In ***The Protestant Ethic and the Spirit of Capitalism (1905)***, **Max Weber** challenged pure Marxist materialism by demonstrating how religious *ideas* fostered modern rational capitalism.

**Core Thesis:** Calvinist **predestination** generated deep psychological *salvation anxiety*. Believers looked for worldly signs of grace by treating honest labour as a sacred **''calling''** while rejecting luxury (**this-worldly asceticism**). Earning rationally without wasteful consumption inevitably yielded reinvested capital—birthing modern capitalism.

**Major Critiques:**
• **Historical Timing (*R.H. Tawney*):** Mercantile capitalism flourished earlier in *Catholic* Venice and Florence—suggesting religion adapted to capitalism, not solely vice versa.
• **Missing Material Factors:** Underplayed overseas colonialism, enclosure movements, science, and trade institutions (*Kurt Samuelsson*).

**Application to India:** Weber argued Hindu *dharma, karma, and caste* promoted *other-worldly* fatalism hindering indigenous capitalism. However, empirical scholars proved him wrong: **Milton Singer** (Madras industrialists) showed entrepreneurs compartmentalize traditional ritual and modern factory rationality; historically **Parsis, Marwaris, Jains, Sindhis, and Nattukottai Chettiars** practised frugal *asceticism*, credit trust (*hundi*), and vigorous capital reinvestment.

**Conclusion:** Weber brilliantly illuminated elective affinities between culture and economics, yet Indian and East Asian (*Robert Bellah*) trajectories confirm no single religion monopolizes enterprise.', ARRAY['Max Weber (1905)', 'R.H. Tawney, Kurt Samuelsson (critics)', 'Milton Singer (Madras industrialists), Robert Bellah (Tokugawa Japan)']::text[], ARRAY['S1-4', 'Sociological Thinkers']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 1, 3, 'S1-4', 15, 250, 'Explain Robert K. Merton''s Strain Theory of deviance and evaluate its usefulness in understanding modern youth aspiration, corruption, and digital scams.', 'Refining Durkheim''s concept of anomie, **Robert K. Merton** argued deviance is not merely biological failure—it is a **structural response** when society strongly glorifies universal success goals (*wealth, prestige*) while blocking legitimate means (*quality schooling, capital, networks*) for many.

**Merton''s 5 Modes of Adaptation:**
1. **Conformity (+Goals / +Means):** Pursuing success via lawful education and jobs.
2. **Innovation (+Goals / –Means):** Embracing success via illegitimate shortcuts—theft, bribery, insider trading.
3. **Ritualism (–Goals / +Means):** Abandoning high ambition yet mechanically obeying rules (defensive clerk).
4. **Retreatism (–Goals / –Means):** Dropping out entirely (substance addiction, vagrancy).
5. **Rebellion (±Goals / ±Means):** Rejecting existing order to forge a new society (revolutionaries).

**Contemporary Illustrations:** Hyper-visible consumerism on social media magnifies *relative deprivation*. This drives **innovative deviance** such as online cyber-phishing gangs, paper-leak mafias, and Ponzi apps—while intense exam burnout pushes some youth toward *retreatism*.

**Critique:** Merton assumes everyone chases one single goal and struggles to explain *crimes of the powerful* (billionaire corporate fraud where means aren''t blocked) or *subcultural peer gangs* (*Cloward & Ohlin*).

**Conclusion:** Broadening equitable educational and employment pathways addresses deviance at its structural root.', ARRAY['Robert K. Merton (*Social Structure and Anomie*, 1938)', 'Cloward & Ohlin (differential opportunity)', 'Albert Cohen']::text[], ARRAY['S1-4', 'Sociological Thinkers']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2022, 1, 4, 'S1-5', 15, 250, 'Critically examine the Davis–Moore Functionalist Theory of social stratification and contrast it with Melvin Tumin''s critique.', 'In *Some Principles of Stratification (1945)*, **Kingsley Davis and Wilbert E. Moore** presented the landmark functionalist defence of inequality.

**Core Thesis:** Every society must place capable people into vital positions and motivate them to perform diligently. Roles combining high **functional importance** with **scarcity of talent/training** (e.g., surgeons, engineers) require higher prestige, income, and leisure—making stratification *universal and functionally indispensable*.

**Melvin Tumin''s (1953) Critique:**
1. **Subjective ''Importance'':** Who decides a speculative banker is functionally more vital than a nurse, teacher, or sanitation worker?
2. **Myth of Equal Opportunity:** Existing privilege restricts training access—creating *artificial scarcity* rather than true merit discovery.
3. **Dysfunctions Ignored:** Extreme inequality breeds resentment, alienation, and **wasted human potential** among marginalized groups.
4. **Power & Ideology:** Rewards often reflect inherited property, lobbying power, and caste/gender privilege—not utility.

**Indian Context:** Ascribed inequalities of caste and patriarchy historically blocked millions from training altogether—flatly contradicting functionalist meritocracy.

**Conclusion:** While fair, transparent incentives reward effort, societies thrive best when **strong public education and social mobility** prevent advantage from hardening into hereditary privilege.', ARRAY['Kingsley Davis & Wilbert E. Moore (1945)', 'Melvin Tumin (1953)', 'Karl Marx & Max Weber']::text[], ARRAY['S1-5', 'Stratification & Mobility']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 1, 5, 'S1-7', 10, 150, 'Compare the Elite and Pluralist theories of power in modern democracies, referring to C. Wright Mills and Robert Dahl.', 'Does universal suffrage guarantee genuinely diffused power? **Elite** and **Pluralist** theorists offer sharply contrasting answers.

**Elite Theory (*C. Wright Mills*, *The Power Elite*, 1956):** Building on Pareto and Mosca, Mills argued key American decisions concentrate inside an interlocking triad of **corporate executives, top military commanders, and political leaders**. Shared elite schools, social clubs, and *revolving-door* careers forge cohesive class consciousness—reducing citizens largely to manipulated consumers of mass media.

**Pluralist Theory (*Robert Dahl*, *Who Governs?*, 1961):** Studying New Haven, Dahl countered that modern democracies function as **polyarchies**—no single elite dominates *all* issues. Power is fragmented across competing interest groups (unions, business, environmental NGOs, courts, voters), and electoral competition compels governments to bargain across shifting coalitions.

**Contemporary Assessment:** Critics note Pluralists ignore *agenda-setting* (**Steven Lukes'' 3rd dimension of power**)—where corporate media prevents radical issues from even reaching debate. In India, vibrant competitive elections and farmer/civil-society mobilizations illustrate *pluralism*, while opaque corporate funding and dynastic networks reflect *elite concentration*.

**Conclusion:** Robust free press, RTI, and transparent campaign finance are vital to tilt democracies decisively toward pluralism.', ARRAY['Pareto, Mosca, C. Wright Mills (*The Power Elite*, 1956)', 'Robert Dahl (*Who Governs?*, 1961)']::text[], ARRAY['S1-7', 'Politics & Society']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 1, 6, 'S1-8', 15, 250, 'Has modernity led inevitably to secularization, or are we witnessing global religious revivalism? Discuss using sociological theories.', 'Classical theorists from Comte and Weber to **Bryan Wilson** predicted that science, urbanization, and rational bureaucracy would inevitably shrink religion into private irrelevance (**the Secularization Thesis**).

**Partial Validation:** Across much of Western Europe, formal church attendance has fallen sharply, while law, education, and medicine operate largely independently of priestly authority.

**The Resurgence (*Desecularization* — Peter Berger):** By the late 20th century, Berger recanted his earlier prediction, describing the world as *''as furiously religious as it ever was.''* Evidence spans the rise of Pentecostalism in Latin America, evangelical politics in the US, Islamist movements, Buddhist nationalism, and burgeoning urban **neo-spiritual cults** and wellness movements across India.

**Sociological Drivers of Revival:**
• **Anomie & Existential Anxiety:** Rapid globalization, migration, and market volatility drive seekers toward stable moral anchors and tight community (*Durkheim*).
• **Identity & Mobilization:** Faith offers potent symbolic solidarity against perceived Westernization or marginalization.
• **Digital Amplification:** Televangelism, YouTube gurus, and social media extend charisma globally.

**Conclusion:** As **José Casanova** clarified, secularization means *institutional differentiation*—not religion''s disappearance. Modernity transforms faith''s **form**, shifting it from coercive monopoly toward vibrant, voluntary civil-society identity.', ARRAY['Bryan Wilson, Steve Bruce (Secularization)', 'Peter Berger (Desecularization)', 'José Casanova (Public Religions)']::text[], ARRAY['S1-8', 'Religion & Society']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 2, 7, 'S2-A1', 20, 300, 'Compare the Indological (G.S. Ghurye), Structural-Functionalist (M.N. Srinivas), and Marxist (A.R. Desai) perspectives on understanding Indian society.', 'Understanding India''s layered civilization requires distinct theoretical lenses—most famously pioneered by **G.S. Ghurye**, **M.N. Srinivas**, and **A.R. Desai**.

**1. Indological Perspective (G.S. Ghurye):** Relying on classical Sanskrit texts, art, and historical documents (*''book-view''*), Ghurye traced civilizational continuity—codifying **six core features of caste** (segmental division, hierarchy, commensality, civil/religious disabilities, occupational restriction, endogamy) and characterizing tribes as **''Backward Hindus''**. *Limit:* Over-represents Brahminical ideal norms over subaltern lived realities.

**2. Structural-Functionalist Perspective (M.N. Srinivas):** Championing the empirical **''field-view''**, Srinivas studied everyday village dynamics (*Rampura*, *Coorgs*), gifting concepts like **Sanskritization**, **Westernization**, and **Dominant Caste**. *Limit:* Tends to spotlight consensus and upward emulation while softening sharper class violence and revolutionary protest.

**3. Marxist Perspective (A.R. Desai):** Using historical materialism in ***Social Background of Indian Nationalism (1948)***, Desai analyzed how British land tenures, railways, and taxation dismantled self-sufficient villages, creating **new agrarian classes** and capitalist-bourgeois contradictions that shaped both nationalism and post-1947 state planning. *Limit:* Sometimes flattens autonomous cultural, religious, and caste emotions into pure economics.

**Conclusion:** No single lens exhausts India''s complexity; as **Yogendra Singh** demonstrated, blending *textual depth, field ethnography, and political-economy critique* yields the truest sociology of India.', ARRAY['G.S. Ghurye (*Caste & Race in India*)', 'M.N. Srinivas (*Rampura*, *Coorgs*)', 'A.R. Desai (*Social Background of Indian Nationalism*)']::text[], ARRAY['S2-A1', 'Perspectives on Indian Society']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 2, 8, 'S2-A2', 15, 250, 'Evaluate Yogendra Singh''s framework for the ''Modernization of Indian Tradition'' with reference to orthogenetic and heterogenetic changes.', 'Challenging linear Western modernization theories that predicted tradition must vanish, **Yogendra Singh** (*Modernization of Indian Tradition*, 1973) proposed an **integrated historical paradigm** distinguishing *cultural* from *social* structures across internal (*orthogenetic*) and external (*heterogenetic*) forces.

**Analytical Matrix:**
1. **Orthogenetic (Internal) Changes:**
   • *Cultural:* Buddhism, Jainism, Bhakti movements, and **Sanskritization** emerging inside indigenous Great/Little traditions.
   • *Social:* Gradual shifts in local dominant castes or guild patterns.
2. **Heterogenetic (External) Changes:**
   • *Cultural:* Arrival of Islamic syncretism and later Western **rationalism, humanism & legal equality**.
   • *Social:* British railways, bureaucracy, modern universities, and capitalist industry spawning **new urban middle classes** and constitutional institutions.

**Why Indian Modernity Is Unique:** Rather than wiping out tradition, India exhibits **adaptive continuity**—matrimonial apps modernizing endogamy, WhatsApp uniting caste associations, and democratic parties mobilizing traditional communities. Traditional structures modernise even as modern institutions absorb cultural colour.

**Conclusion:** Singh''s framework remains indispensable to read contemporary India—not as a battle between ''backward tradition'' and ''Western modernity,'' but as a dynamic, resilient **indianization of modernity**.', ARRAY['Yogendra Singh (*Modernization of Indian Tradition*, 1973)', 'McKim Marriott, Milton Singer']::text[], ARRAY['S2-A2', 'Modernization of Indian Tradition']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 2, 9, 'S2-B2', 15, 250, 'Compare the perspectives of Mahatma Gandhi and Dr. B.R. Ambedkar on caste and untouchability, and assess their relevance to contemporary India.', 'Both **Mahatma Gandhi** and **Dr. B.R. Ambedkar** viewed untouchability as a grave moral stain—yet championed fundamentally divergent remedies.

**Mahatma Gandhi (Moral Reform from Within):** Gandhi separated the *varna* ideal (hereditary occupational cooperation without hierarchy) from corrupt *caste* practices and untouchability, which he denounced as a *''sin against Hinduism.''* He relied on **moral persuasion**, upper-caste repentance, temple-entry satyagrahas, and dignified labour via the *Harijan Sevak Sangh*—fearing radical rupture would fracture anti-colonial unity.

**Dr. B.R. Ambedkar (Structural Annihilation):** In ***Annihilation of Caste (1936)***, Ambedkar argued caste is not a division of labour, but a **division of labourers** anchored in *graded inequality*. Untouchability could never vanish while *varna* survived. He demanded smashing endogamy (**inter-caste marriage**), questioning sacred authority, securing **legal rights, political safeguards, education, and economic independence** (*''Educate, Agitate, Organize''*).

**Contemporary Relevance:** While constitutional protections (**Arts. 14, 15, 16, 17**), SC/ST PoA Act, and reservations express Ambedkarite institutionalism, persisting endogamy, caste violence, and hazardous manual scavenging show formal law alone is insufficient—requiring deep moral introspection and grassroots fraternity.

**Conclusion:** Moving India from *political democracy* to Ambedkar''s **social democracy** needs both fearless rights enforcement and genuine everyday empathy.', ARRAY['B.R. Ambedkar (*Annihilation of Caste*, 1936)', 'M.K. Gandhi (*Harijan*, Poona Pact 1932)', 'Dipankar Gupta, Gopal Guru']::text[], ARRAY['S2-B2', 'Caste System & Untouchability']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 2, 10, 'S2-B5', 10, 150, 'Has industrialization led to the breakdown of the Indian joint family, or merely transformed its form and functions? Discuss citing A.M. Shah and I.P. Desai.', 'Classical modernization theorists (e.g., *William Goode*) predicted industrial capitalism would replace joint families with isolated nuclear units. Indian empirical sociology proves the reality is far more nuanced.

**Core Insights from Indian Scholars:**
• **A.M. Shah (1973):** Distinguished the residential *household* from the wider *family*. Even pre-modern India had many nuclear households as part of a natural **developmental cycle**—splitting when brothers grew, re-forming as sons married.
• **I.P. Desai (*Mahuva study*):** Demonstrated that separate kitchens or distant migration do not end jointness; **functional jointness** persists strongly through financial remittances, shared land, business partnerships, childcare support, marriages, and crisis solidarity.
• **Milton Singer & Pauline Kolenda:** Documented strong joint/supplemented-nuclear family survival even among industrial entrepreneurs and urban middle classes.

**Contemporary Trends:** Higher mobility, female career aspirations, and housing costs boost nuclear, single-parent, and elderly-only homes—creating new *care deficits*. Yet smartphones, shared investments, and grandparent-assisted childcare sustain **modified extended families**.

**Conclusion:** Industrialization has not *killed* the Indian joint family; it has **flexibly adapted its form** from co-residential hearth to networked emotional and economic solidarity.', ARRAY['A.M. Shah (*Household Dimension*, 1973)', 'I.P. Desai (*Some Aspects of Family in Mahuva*)', 'Milton Singer, Pauline Kolenda']::text[], ARRAY['S2-B5', 'Kinship & Family in India']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 2, 11, 'S2-C2', 15, 250, 'Analyze the sociological consequences of the Green Revolution in India, including class polarization, regional disparities, and gendered impacts.', 'While the **Green Revolution** saved India from chronic famine and lifted aggregate wheat–rice output, sociologists note its **HYV seed–water–fertilizer package** profoundly restructured rural class, regional, and gender relations.

**1. Class Polarization & New Politics:** Because the technology demanded heavy capital (tubewells, tractors, pesticides), large landowners captured disproportionate early gains—*''betting on the strong.''* Small peasants struggled with rising input debt, spurring the landmark **Mode of Production debate** (*Utsa Patnaik, Ashok Rudra*) over rising agrarian capitalism, wage-labour commodification, and politically assertive middle/rich peasant lobbies (*Bullock Capitalists* — Lloyd & Susanne Rudolph).

**2. Regional & Labour Disparities:** Concentration in irrigated Punjab, Haryana, and Western UP widened East–West rural gaps, pulling massive **circular labour migration** from Bihar and eastern UP.

**3. Ecological & Gender Impacts:** Monoculture depleted aquifers, degraded soils, and eroded crop biodiversity (*Vandana Shiva*). Mechanization reduced casual wage opportunities for Dalit and rural women while shrinking kitchen-garden nutrition.

**Conclusion:** Learning from these asymmetric social costs demands an **Evergreen Revolution** focused on rainfed eastern/central India, pulses/millets diversification, sustainable soil health, and secure land/credit titles for women farmers.', ARRAY['Andre Béteille', 'Francine Frankel', 'Utsa Patnaik, Ashok Rudra (Mode of Production debate)', 'Vandana Shiva']::text[], ARRAY['S2-C2', 'Rural & Agrarian Transformation']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 2, 12, 'S2-C5', 15, 250, 'Examine how Indian environmental movements like Chipko and Narmada Bachao Andolan intertwine ecological preservation with livelihood, gender, and subaltern justice.', 'Whereas Western environmentalism largely grew out of affluent urban concern for untouched wilderness, **Ramachandra Guha and Madhav Gadgil** describe Indian ecological protests as the **''environmentalism of the poor''**—fighting simultaneously for **nature, livelihood, and democratic justice**.

**Case Illustrations:**
• **Chipko Movement (1973, Garhwal Himalayas):** Led decisively by village women (*Gaura Devi*) alongside *Chandi Prasad Bhatt* and *Sunderlal Bahuguna*, communities hugged ash trees to stop commercial contractors—defending daily access to fuelwood, fodder, fertile soil, and mountain springs.
• **Narmada Bachao Andolan (1985):** Spearheaded by *Medha Patkar* and displaced Adivasi/farmer communities, NBA challenged opaque mega-dam cost–benefit claims, demanding transparent **displacement rehabilitation** and accountable water equity.
• **Silent Valley (Kerala):** Citizen–scientist synergy rescued pristine tropical rainforests from hydro-submergence.

**Sociological Significance:**
• **Bina Agarwal''s *Feminist Environmentalism*:** Women resist deforestation directly because ecological collapse multiplies their unpaid gathering burdens—not from mystic essentialism.
• **Deepening Democracy:** As **T.K. Oommen** notes, such grassroots movements inject ethical scrutiny into top-down development, helping shape modern laws like the **FRA (2006)** and **RFCTLARR (2013)**.

**Conclusion:** True climate resilience unites ecological science with subaltern livelihoods, gender equity, and empowered local **Gram Sabhas**.', ARRAY['Ramachandra Guha (*Environmentalism of the Poor*)', 'Madhav Gadgil', 'Bina Agarwal (Feminist Environmentalism)', 'T.K. Oommen']::text[], ARRAY['S2-C5', 'Social Movements in Modern India']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 1, 13, 'S1-2', 10, 150, 'Critically examine Max Weber''s distinction between ''value-relevance'' and ''value-neutrality'' in sociological research.', 'Because sociologists study value-laden human beings while holding values themselves, **Max Weber** crafted a nuanced methodological boundary separating **value-relevance** from **value-neutrality**.

**1. Value-Relevance (*Wertbeziehung*):** Weber accepted that pure detachment is impossible when *choosing research problems*. A scholar''s cultural lens legitimately guides whether to study patriarchy, poverty, or bureaucracy.

**2. Value-Neutrality (*Wertfreiheit*):** During **investigation, evidence weighing, and teaching**, however, the sociologist must strictly suspend personal ideological approval—refusing to bend facts toward preferred political conclusions or preach values from the podium as scientific truths.

**Key Critiques:**
• **Alvin Gouldner (*Anti-Minotaur*, 1962):** Warned ''value-free sociology'' risks masking hidden establishment bias and detaching scholarship from human suffering.
• **Marxist & Feminist Epistemology:** Argued neutrality towards oppression silently defends the status quo; rigorous **reflexive standpoint** disclosure is more honest.

**Conclusion:** Contemporary sociology blends Weberian **evidentiary discipline** with transparent **reflexivity**—making assumptions visible while defending empirical truth.', ARRAY['Max Weber (*Methodology of Social Sciences*)', 'Alvin Gouldner (*Anti-Minotaur: The Myth of a Value-Free Sociology*)']::text[], ARRAY['S1-2', 'Sociology as Science']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2022, 1, 14, 'S1-4', 10, 150, 'Explain G.H. Mead''s theory of the development of ''Self'' through the ''I'', ''Me'', and the ''Generalized Other''.', 'A founder of **Symbolic Interactionism**, **George Herbert Mead** (*Mind, Self and Society*, 1934) explained that the **self** is a dynamic social product forged through language and reflexive role-taking.

**Stages of Self-Development:**
1. **Imitation (Preparatory):** Infants mimic gestures without understanding meaning.
2. **Play Stage:** Children role-play one **Significant Other** (mother, doctor, teacher) at a time—learning simple perspectives.
3. **Game Stage:** Like playing cricket or football, children grasp multiple interconnected roles simultaneously—internalizing the **Generalized Other**, i.e., society''s collective norms and expectations.

**The ''I'' and the ''Me'':**
• **''Me'':** The organized, socialized side representing society''s expectations inside us.
• **''I'':** The spontaneous, creative, active impulse reacting to the ''Me''—preserving human agency and social innovation.

**Critique:** Mead minimizes biological/unconscious emotions (Freud) and structural power imbalances shaping *whose* norms become the Generalized Other.

**Conclusion:** Today, social media likes and algorithmic feeds effectively operate as a **hyper-visible digital ''Generalized Other''**, continuously negotiating identity among youth.', ARRAY['G.H. Mead (*Mind, Self and Society*, 1934)', 'C.H. Cooley (Looking-Glass Self)']::text[], ARRAY['S1-4', 'Sociological Thinkers — G.H. Mead']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 1, 15, 'S1-4', 15, 250, 'Explain Talcott Parsons''s AGIL scheme and Pattern Variables, and evaluate their utility in analyzing social stability and modernization.', '**Talcott Parsons** constructed Grand Structural-Functionalism to explain how complex social systems maintain order and adapt over time.

**1. The AGIL Scheme:** Every viable social system must solve four functional imperatives:
• **A — Adaptation** (*Economy*): Extracting and distributing resources from the environment.
• **G — Goal Attainment** (*Polity*): Setting priorities and mobilizing power.
• **I — Integration** (*Law, Courts, Civil Society*): Harmonizing subsystems and resolving conflicts.
• **L — Latency / Pattern Maintenance** (*Family, Education, Religion*): Transmitting cultural values and renewing motivation.

**2. Pattern Variables:** Five dichotomous choices distinguishing **traditional (Pattern A)** from **modern (Pattern B)** role expectations—*Ascription vs. Achievement*, *Particularism vs. Universalism*, *Diffuseness vs. Specificity*, *Affectivity vs. Neutrality*, and *Collective vs. Self-orientation*.

**Critiques:** **C. Wright Mills** mocked its dense abstraction; **Ralf Dahrendorf** charged it with **equilibrium bias**—treating conflict, exploitation, and revolution as abnormal glitches rather than core engines of history. In India, modern offices routinely blend *universalistic* rules with *particularistic* kinship networks.

**Conclusion:** Though superseded as a totalizing theory, AGIL remains a clear institutional checklist for diagnosing governance failures.', ARRAY['Talcott Parsons (*The Social System*, 1951)', 'C. Wright Mills & Ralf Dahrendorf (critics)']::text[], ARRAY['S1-4', 'Sociological Thinkers — Talcott Parsons']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 1, 16, 'S1-6', 10, 150, 'Analyze the sociological transition from Fordism to Post-Fordism and the informalization of labour in the contemporary global economy.', 'Over the past five decades, global work has shifted dramatically from rigid **Fordist** assembly lines to agile, networked **Post-Fordism** (*David Harvey''s ''flexible accumulation''*).

**Key Contrasts:**
• **Fordism:** Standardized mass production, single-roof factories, predictable shifts, strong collective bargaining, and lifetime career ladders.
• **Post-Fordism:** Customized niche outputs, *just-in-time* global supply chains, automated outsourcing, and project-based **gig/platform contracts**.

**Sociological Consequences:** While elite knowledge workers enjoy autonomy and remote mobility, the majority—particularly across the Global South (**Jan Breman''s** *footloose labour*)—face shrinking permanent jobs, fragmented collective unions, algorithmic surveillance, and income volatility.

**Conclusion:** Rebuilding worker dignity requires **decoupling social security from permanent factory jobs**—anchoring portable health, pension, and skill rights directly to the worker.', ARRAY['Harry Braverman (*Labour & Monopoly Capital*)', 'David Harvey (flexible accumulation)', 'Jan Breman (footloose labour)']::text[], ARRAY['S1-6', 'Work & Economic Life']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2022, 1, 17, 'S1-9', 15, 250, 'Explain how Sylvia Walby''s ''Six Structures of Patriarchy'' illuminates the persistence of gender inequality despite legal equality.', 'In ***Theorizing Patriarchy (1990)***, **Sylvia Walby** moved beyond simplistic explanations to model patriarchy as **six interlocking social structures** sustaining male dominance even where constitutions promise equality.

**Walby''s Six Structures:**
1. **Paid Employment:** Occupational segregation, glass ceilings, and gender pay gaps.
2. **Household Production:** Unpaid domestic cooking and care work (**Arlie Hochschild''s** *''Second Shift''*).
3. **Culture:** Media, cinema, religion, and schooling stereotyping ideal femininity.
4. **Sexuality:** Policing women''s autonomy via moral double standards.
5. **Male Violence:** Structural intimidation—domestic abuse, street harassment, online trolling—constraining mobility.
6. **The State:** Under-representation in legislatures and uneven enforcement of protective laws.

**Private to Public Patriarchy:** Walby highlighted that modern economies shift women from *private patriarchy* (controlled by fathers/husbands inside homes) to **public patriarchy**—entering workplaces and universities, yet encountering segregated lower-paid roles and public safety threats.

**Indian Fit:** India''s paradox—high female education paired with stubbornly low formal FLFP and heavy unpaid care time—vividly reflects all six structures interacting.

**Conclusion:** Legal bans alone cannot undo systemic inequality; lasting emancipation requires transforming household labour norms, care infrastructure, cultural scripts, and safe public spaces simultaneously.', ARRAY['Sylvia Walby (*Theorizing Patriarchy*, 1990)', 'Sherry Ortner (*Nature vs Culture*)', 'Arlie Hochschild (*The Second Shift*)']::text[], ARRAY['S1-9', 'Systems of Kinship & Patriarchy']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 1, 18, 'S1-10', 15, 250, 'Contrast W.W. Rostow''s Modernization Theory with Immanuel Wallerstein''s World-Systems Theory in explaining global inequality.', 'Why do rich nations stay wealthy while much of the Global South struggles? **Modernization** and **World-Systems** theories locate the cause in opposite places.

**W.W. Rostow — Modernization Theory (1960):** Framed every nation along a uniform five-stage ladder: *Traditional Society → Preconditions for Take-off → Take-off → Drive to Maturity → High Mass Consumption*. Underdevelopment is blamed on **internal deficits** (traditionalism, low savings), cured by Western aid, capital, and education.

**Immanuel Wallerstein — World-Systems Theory:** Drawing on **Andre Gunder Frank''s** Dependency critique, Wallerstein argued poor nations aren''t ''behind'' on a neutral ladder—they are trapped inside an unequal **global division of labour**:
• **Core** (US, Western Europe, Japan): High-tech, finance, patent rents.
• **Semi-Periphery** (India, China, Brazil): Emerging manufacturing, buffer zone.
• **Periphery** (resource-dependent states): Cheap labour/raw materials exporting surplus upward.

**Synthesis:** World-Systems rightly corrects Modernization''s colonial amnesia, yet deterministic fatalism misses how strategic domestic institutions, education, and industrial policy lifted East Asian economies (South Korea, Taiwan) into the Core.

**Conclusion:** Escaping unequal exchange demands *both* fairer global trade/climate rules and deep domestic investment in R&D, manufacturing, and human capital.', ARRAY['W.W. Rostow (*Stages of Economic Growth*, 1960)', 'Andre Gunder Frank (Dependency)', 'Immanuel Wallerstein (Core–Semi-Periphery–Periphery)']::text[], ARRAY['S1-10', 'Social Change — Modernization vs Dependency']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2022, 2, 19, 'S2-B5', 15, 250, 'Analyze Irawati Karve''s regional classification of Indian kinship systems and highlight how North and South Indian kinship impact women''s autonomy.', 'In her classic ***Kinship Organization in India (1953)***, **Irawati Karve** mapped India into **four distinct kinship zones** shaped by language, ecology, and cultural history.

**Karve''s Four Zones:**
1. **Northern (Indo-Aryan):** Strict *gotra*, *sapinda*, and **village exogamy**; hypergamy and sharp distinction between bride-givers and bride-takers; women married off far from natal homes.
2. **Central (Transitional):** Blends North and South norms (e.g., cross-cousin marriage accepted among several Maharashtrian/Maratha groups alongside northern terminology).
3. **Southern (Dravidian):** Strong preference for **cross-cousin** and uncle–niece marriages, frequent *village endogamy*, and closer egalitarian affinity between conjugal and natal kin.
4. **Eastern:** Rich Austro-Asiatic and Tibeto-Burman diversity featuring unique **matrilineal** traditions (e.g., **Khasi, Garo**).

**Kinship & Women''s Autonomy (*Dyson & Moore, 1983*):** Distant marriage in the North weakens a bride''s natal support network, reinforcing seclusion, lower education, and skewed sex ratios—whereas southern proximity to natal kin historically fostered greater mobility, higher literacy, lower fertility (TFR), and better child survival.

**Conclusion:** While urbanization and statutory reforms (*2005 Succession Amendment*) soften regional boundaries, Karve''s mapping remains vital to decode India''s demographic and gender geography.', ARRAY['Irawati Karve (*Kinship Organization in India*, 1953)', 'Dyson & Moore (1983 — demographic/autonomy link)']::text[], ARRAY['S2-B5', 'Irawati Karve — Indian Kinship']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 2, 20, 'S2-B4', 10, 150, 'Analyze the role of the Indian middle class in driving economic growth, consumer culture, and democratic politics since the 1991 LPG reforms.', 'Whereas India''s pre-1991 middle class was largely state-employed, frugal, and Nehruvian (**B.B. Misra**), liberalization birthed an aspirational, globally connected **New Middle Class** (**Leela Fernandes**).

**Key Roles Post-1991:**
• **Economic Engine:** Drives domestic consumption, IT/startup entrepreneurship, real estate, and financialized savings.
• **Political Voice:** Pivotal in media discourse, urban governance, and anti-corruption mobilizations (yet prone to retreating into private *gated enclaves*, weakening pressure for universal public schools and hospitals).
• **Cultural Contradiction:** **Dipankar Gupta (*Mistaken Modernity*)** notes rapid adoption of *gadgets, malls, and global brands* often coexists with entrenched **endogamy, dowry, and caste privilege**—modernity in consumption without full modernity in values.

**Conclusion:** Broadening the middle class through formal employment while nurturing civic solidarity is essential for an equitable, cohesive Indian democracy.', ARRAY['B.B. Misra (*The Indian Middle Classes*)', 'Leela Fernandes (*India''s New Middle Class*)', 'Dipankar Gupta (*Mistaken Modernity*)']::text[], ARRAY['S2-B4', 'Social Classes & Middle Class']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 2, 21, 'S2-B5', 15, 250, 'Analyze the sociological roots of communalism in India and distinguish between ''secularism'' as a constitutional principle and ''secularization'' as a social process.', 'Sociology draws a vital distinction between three often-confused terms:
• **Secularism:** A constitutional/political doctrine ensuring state neutrality and equal respect across faiths (**Rajeev Bhargava''s** *''principled distance''*).
• **Secularization:** A gradual empirical social process whereby religious orthodoxy loosens control over everyday life, law, and education.
• **Communalism:** As **Bipan Chandra** defines it, the belief that religious communities hold *incompatible, opposing secular interests*—turning identity into zero-sum politics.

**Sociological Roots of Communalism:**
1. **Historical & Electoral Factors:** Colonial separate-electorate legacies compounded by competitive vote-bank polarization.
2. **Socio-Economic Anxiety:** Urban unemployment, competition over informal livelihoods, and **residential ghettoization** erode daily empathy.
3. **Digital Echo Chambers:** Algorithmic misinformation accelerates outrage and stereotyping faster than fact-checking.

**Academic Debate:** **T.N. Madan** and **Ashis Nandy** argued Western top-down secularism misreads deeply religious Indian culture—advocating indigenous tolerance rooted in lived faith. **Bhargava** countered that India''s own *principled-distance* constitutionalism already harmonizes state neutrality with plural traditions.

**Sociological Remedy:** As **Ashutosh Varshney** proved comparing Indian cities, **inter-faith civic associations** (mixed trade unions, sports clubs, neighbourhood committees) inoculate communities far more effectively than emergency policing alone.', ARRAY['T.N. Madan (*Secularism in Its Place*)', 'Ashis Nandy', 'Rajeev Bhargava (Principled Distance)', 'Bipan Chandra']::text[], ARRAY['S2-B5', 'Secularism & Communalism']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2022, 2, 22, 'S2-C3', 10, 150, 'Analyze the sociological factors driving the growth of urban slums in India and evaluate whether in-situ upgradation outperforms eviction.', 'In rapidly urbanizing India, **slums** are not signs of urban failure alone—they are the **informal market''s survival response** to unaffordable formal housing near essential jobs.

**Sociological Drivers:** Distress rural-to-urban migration, concentration of construction/domestic/gig jobs inside metros, speculative land prices, and master plans ignoring low-income housing.

**Beyond the ''Culture of Poverty'':** While **Oscar Lewis** linked slum poverty to fatalistic values, **Janice Perlman (*Myth of Marginality*)** demonstrated that slum residents are overwhelmingly industrious, aspirational, and deeply integrated into the city''s economic backbone—held back by *structural exclusion*, not laziness.

**Eviction vs. In-Situ Upgradation:** Peripheral resettlement destroys daily commute viability, women''s informal earnings, children''s schooling, and neighbourly childcare networks. By contrast, **in-situ upgradation** paired with legal land/tenure rights—exemplified globally by **Odisha''s Jaga Mission**—spurs household investment, cleaner sanitation, and civic dignity.

**Conclusion:** Sustainable cities treat slum dwellers as **city-builders** deserving inclusive infrastructure, tenure security, and proximate affordable rental housing.', ARRAY['Oscar Lewis (*Culture of Poverty* — critiqued)', 'Janice Perlman (*Myth of Marginality*)', 'Jaga Mission (Odisha)']::text[], ARRAY['S2-C3', 'Urbanization & Slums']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2023, 2, 23, 'S2-C5', 15, 250, 'Trace the evolving phases of the Indian Women''s Movement from the 19th-century reform era to contemporary intersectional and digital feminism.', 'Unlike the West''s neat three-wave timeline, the **Indian Women''s Movement** evolved organically across colonial, caste, class, and ecological struggles.

**1. Social Reform & Pioneering Voices (19th Century):** Alongside male reformers challenging Sati and child marriage, trailblazers like **Savitribai Phule** (girls'' education), **Pandita Ramabai**, and **Tarabai Shinde** (*Stri-Purush Tulana*, 1882) mounted sharp indigenous critiques of *Brahmanical patriarchy*.

**2. Nationalist & Constitutional Era (1920s–50s):** Mass participation in Gandhian satyagrahas secured universal adult suffrage immediately in **1950**—embedding Articles 14–16 without a separate suffragette war.

**3. Autonomous Rights Phase (1970s–90s):** Sparked by the ***Towards Equality (1974)*** report revealing stark gender gaps, movements targeted custodial rape (*Mathura*), dowry deaths, liquor-fuelled abuse (**Anti-Arrack** in AP), ecological loss (**Chipko**), and informal work (**SEWA**)—culminating in the **Vishakha Guidelines (1997)** and Domestic Violence Act (2005).

**4. Intersectional & Digital Era (2000s–Present):** Scholars like **Sharmila Rege** challenged upper-caste urban bias through **Dalit Feminism**, amplifying tribal, Muslim, queer, and disabled women''s voices alongside digital accountability campaigns (**#MeTooIndia**, *Pinjra Tod*).

**Conclusion:** Today''s vitality lies in weaving legal rights with economic agency, care-work recognition, and caste-class intersectionality.', ARRAY['Savitribai Phule, Pandita Ramabai, Tarabai Shinde', 'SEWA, Anti-Arrack, Shah Bano, Vishakha (1997)', 'Sharmila Rege (Dalit Feminism)']::text[], ARRAY['S2-C5', 'Dalit & Women''s Movements']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2024, 2, 24, 'S2-C6', 10, 150, 'Explain how socio-economic marginalization, academic pressure, and weakened social integration contribute to rising youth distress and suicide in India, drawing on Durkheim.', 'In ***Suicide (1897)***, **Émile Durkheim** proved that seemingly intimate personal tragedies exhibit stable patterns shaped by **social integration** (belonging) and **moral regulation** (realistic norms).

**Applying Durkheim to Contemporary India:**
• **Egoistic Distress (Low Integration):** Migrant students in exam-coaching hubs, lonely elderly residents, and isolated urban workers lack close peer/family anchors to cushion failure.
• **Anomic Distress (Low/Volatile Regulation):** Hyper-competitive aspirations amplified by social media, sudden agrarian price shocks, and predatory loan-app debt fracture realistic expectations—triggering despair when hopes crash.
• **Fatalistic Distress (Excess Regulation):** Rigid parental career coercion, caste-based campus discrimination, and patriarchal surveillance leave young women and marginalized students feeling trapped.

**Structural Response:** Beyond clinical helplines like **Tele-MANAS**, sociology demands **reforming exam-factory coaching ecosystems**, expanding vocational prestige, enforcing anti-discrimination campus cells, stabilizing rural/informal incomes, and fostering compassionate community bonds.

**Conclusion:** Tackling youth distress requires shifting from purely individual blaming toward building a **kinder, more integrated, and less unforgiving society**.', ARRAY['Émile Durkheim (*Suicide*, 1897 — Egoistic/Anomic/Fatalistic)', 'NCRB Accidental Deaths & Suicides insights']::text[], ARRAY['S2-C6', 'Challenges of Social Transformation']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2020, 1, 25, 'S1-1', 10, 150, 'How does sociology differ from common sense? Explain why sociological inquiry must treat ''common sense'' as both a starting clue and an object of critique.', 'Because everyone lives inside society, people often assume sociology merely repeats **common sense**. **André Béteille** (*1996*) clarifies why the two differ sharply.

**Key Distinctions:**
• **Basis:** Common sense relies on *unexamined tradition, personal anecdote, and emotion*; sociology demands **systematic empirical evidence, theory, and peer critique**.
• **Scope:** Common sense is localized and contradictory (*''birds of a feather flock together''* vs. *''opposites attract''*); sociology compares across history, class, and cultures.
• **Lens:** Using **C. Wright Mills'' *Sociological Imagination***, sociology links *personal troubles* (unemployment, exam stress) to *public structural issues*—whereas common sense often blames the victim.

**Why Both Clue and Critique:** Common sense provides sociologists initial clues and vocabulary—yet must always be interrogated critically to uncover hidden **caste, patriarchal, or class ideologies** masquerading as ''natural truth.''

**Conclusion:** Sociology does not discard everyday life; it disciplines our gaze so empathy rests on evidence rather than habit.', ARRAY['André Béteille (*Sociology and Common Sense*, 1996)', 'C. Wright Mills (*Sociological Imagination*)']::text[], ARRAY['S1-1', 'Emergence of Sociology & Common Sense']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2019, 1, 26, 'S1-3', 15, 250, 'Distinguish between quantitative and qualitative methodologies in sociology and evaluate the value of ''triangulation'' in modern social research.', 'Sociological inquiry bridges two complementary traditions:

**1. Quantitative Methodology (Positivist):** Uses structured surveys, standardized questionnaires, sampling, and statistical inference to uncover broad macro-patterns, high **reliability**, and **generalizability**—exemplified by **Durkheim''s *Suicide*** or India''s **NFHS / Census**. *Limit:* Can flatten lived emotion and causal nuance.

**2. Qualitative Methodology (Interpretive):** Relies on **participant observation**, open interviews, case studies, and discourse analysis to achieve **Verstehen** and rich **validity**—exemplified by **Srinivas''s *Rampura***. *Limit:* Smaller samples, researcher subjectivity, harder replication.

**Value of Triangulation (*Norman Denzin*):**
By cross-checking **data, methods, investigators, and theories**, **mixed-methods triangulation** captures *both* the scale (*how many*) and the meaning (*why*). For instance, mapping urban slum numbers quantitatively while interviewing women workers qualitatively prevents policy blind spots.

**Conclusion:** Moving beyond false ''numbers vs. narratives'' rivalries, triangulation yields the most credible, human-centred social science.', ARRAY['Durkheim (*Suicide* — quantitative)', 'Malinowski/M.N. Srinivas (qualitative)', 'Norman Denzin (triangulation)']::text[], ARRAY['S1-3', 'Research Methods & Triangulation']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2018, 1, 27, 'S1-4', 15, 250, 'Explain Max Weber''s Ideal Type of Bureaucracy and critically evaluate its dysfunctions in developing democracies like India.', 'In ***Economy and Society***, **Max Weber** constructed the **Ideal Type of Bureaucracy** as the purest expression of *legal-rational authority*—replacing arbitrary royal favour with predictable, rule-bound efficiency.

**Core Characteristics:** Clear chain of hierarchy, written files and rules, impersonal fairness (*sine ira et studio*), specialized training and merit recruitment, salaried lifelong career, and strict separation of official resources from private property.

**Dysfunctions & Critiques:**
• **Goal Displacement (*R.K. Merton*):** Excessive devotion to procedural rules turns means into ends (*''trained incapacity''*), stifling urgent citizen help.
• **The ''Iron Cage'' (*Weber''s Warning*):** Hyper-rationalization drains warmth, creativity, and moral spontaneity from public life.
• **Developing-Country Distortion (*Fred Riggs'' Sala Model*):** Formal rules coexist uneasily with *kinship favouritism, caste networks, and corruption*.
• **Digital Disruption:** Rigid silos struggle against agile crises (pandemics, climate disasters, AI).

**Indian Relevance:** Reforms like **Mission Karmayogi**, e-Office transparency, and participatory **social audits** seek to retain Weber''s *anti-arbitrariness core* while curing his rigid dysfunctions.', ARRAY['Max Weber (*Economy & Society*)', 'Robert K. Merton (goal displacement)', 'Michel Crozier (bureaucratic vicious circle)', 'Alvin Gouldner']::text[], ARRAY['S1-4', 'Max Weber — Bureaucracy']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2020, 1, 28, 'S1-5', 10, 150, 'Analyze the concept and types of social mobility, and evaluate how education both enables and reproduces inequality.', 'Pioneered systematically by **Pitirim Sorokin (1927)**, **social mobility** tracks movement between positions in a stratification hierarchy—measuring how genuinely *open* or *meritocratic* a society is.

**Key Typologies:**
• **Vertical vs. Horizontal:** Moving up/down rank vs. switching equivalent roles (e.g., clerk to sales).
• **Inter-generational vs. Intra-generational:** Child vs. parent status compared to shifts within one career.
• **Absolute vs. Relative (*John Goldthorpe*):** Whole cohorts rising due to expanding economies (*structural mobility*) vs. equal *odds* of competing for top slots regardless of origin.

**Education''s Dual Role:**
Quality schooling, IT jobs, and constitutional reservations have lifted millions upward in India. Yet **Pierre Bourdieu** warned elite private schooling, costly coaching, fluent English, and family networks pass on **cultural and social capital**—quietly reproducing inherited class advantages under the mask of merit.

**Conclusion:** Genuine social mobility demands strong public schooling, early-childhood nutrition, and fair digital opportunity—preventing birth from scripting destiny.', ARRAY['Pitirim Sorokin (1927)', 'John Goldthorpe (absolute vs relative mobility)', 'Pierre Bourdieu (*Cultural Capital*)']::text[], ARRAY['S1-5', 'Social Mobility — Sorokin & Goldthorpe']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2017, 1, 29, 'S1-8', 15, 250, 'Compare and contrast the views of Karl Marx, Émile Durkheim, and Max Weber on the role of religion in society.', 'Rather than debating theology, classical founders probed **religion''s social consequences**—revealing three complementary dimensions:

**1. Karl Marx (Conflict / Ideology):** Calling religion the *''sigh of the oppressed creature''* and *''opium of the people,''* Marx argued it offers illusory solace that dulls revolutionary consciousness and sanctifies feudal/capitalist hierarchy (*divine right, karma*).

**2. Émile Durkheim (Functional / Integration):** Studying **Arunta totemism**, Durkheim split reality into **Sacred** and **Profane**. Collective rituals spark *collective effervescence*—renewing moral solidarity and effectively worshipping society''s own enduring power.

**3. Max Weber (Interpretive / Social Change):** Refuting pure economic determinism, Weber proved specific religious ethics actively *transform* history—Calvinist **this-worldly asceticism** catalysed modern rational capitalism.

**Synthesis:** Each captures a partial truth. Historically, faith has justified oppression (**Marx**), knitted communities (**Durkheim**), and sparked radical reform (**Weber**—echoed in India''s *Bhakti, Sikhism*, and *Ambedkarite Neo-Buddhism*).', ARRAY['Marx (opium/alienation)', 'Durkheim (totemism/solidarity)', 'Weber (Protestant Ethic/social change)']::text[], ARRAY['S1-8', 'Religion — Marx vs Durkheim vs Weber']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2019, 1, 30, 'S1-10', 10, 150, 'Explain William Ogburn''s concept of ''Cultural Lag'' and illustrate it with contemporary AI, biotechnology, and digital privacy dilemmas.', 'Coined by **William F. Ogburn (1922)**, **Cultural Lag** denotes the period of maladjustment when rapid **material culture** (tools, technology) outpaces slower **non-material culture** (laws, norms, morality, institutions).

**Contemporary Illustrations:**
• **Artificial Intelligence & Deepfakes:** Synthetic voice/video cloning proliferates globally far faster than courtroom evidence standards, platform accountability, or electoral rules.
• **Biotechnology & CRISPR:** Precise gene editing arrives before global consensus on *heritable germline ethics* or equitable therapy pricing.
• **Hyper-Connectivity & Privacy:** Billions share intimate lives online ahead of mature **digital-privacy laws (DPDP)**, cyber-hygiene habits, and healthy screen norms for children.

**Conclusion:** Technology never pauses for statutes. Narrowing *cultural lag* demands **adaptive, principle-based governance**, multidisciplinary bioethics boards, and continuous public digital literacy.', ARRAY['William F. Ogburn (*Social Change*, 1922)', 'Neil Postman']::text[], ARRAY['S1-10', 'Science, Technology & Social Change']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2020, 2, 31, 'S2-A2', 15, 250, 'Critically examine A.R. Desai''s Marxist analysis of the social background of Indian nationalism.', 'In ***Social Background of Indian Nationalism (1948)***, **A.R. Desai** applied Marxist historical materialism to show how British rule unintentionally forged the material conditions for its own overthrow.

**Colonial Transformation of Class Structure:**
1. **Agrarian Rupture:** *Permanent Settlement* and *Ryotwari* monetized land, dissolving traditional *jajmani* self-sufficiency and creating **absentee landlords, rural moneylenders, tenants, and landless labourers**.
2. **Industrial & Infrastructural Unification:** Railways, telegraphs, modern courts, and print media knitted disparate regions into a single **national economic space**.
3. **New Classes:** Birthed an indigenous **industrial bourgeoisie**, a concentrated **working class**, and a Western-educated **middle-class intelligentsia** who articulated nationalist critique.

**Bourgeois Character Critique:** Desai highlighted tensions between the Congress leadership''s **pro-business moderation** (restraining radical peasant/worker strikes) and revolutionary agrarian aspirations.

**Limitations:** Critics note Desai occasionally **over-economizes** identity—understating Gandhi''s moral charisma, religious/linguistic passions, and autonomous tribal/Dalit **Subaltern struggles** (*Ranajit Guha*).

**Conclusion:** Despite deterministic edges, Desai remains indispensable for reading nationalism through land, class, and material power.', ARRAY['A.R. Desai (*Social Background of Indian Nationalism*, 1948)', 'Bipan Chandra, Ranajit Guha (Subaltern critique)']::text[], ARRAY['S2-A2', 'Colonial Impact & Nationalism']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2019, 2, 32, 'S2-B1', 10, 150, 'Analyze the sociological significance of Daniel Thorner''s classification of India''s post-Independence agrarian class structure.', 'In ***The Agrarian Prospect in India (1956)***, **Daniel Thorner** argued census categories concealed actual rural exploitation. He classified Indian agrarian society along three objective axes—**income source, property rights, and labour performed**.

**Thorner''s Three Classes:**
1. **Maliks (Proprietors):** Big absentee landlords and rich landowners deriving income primarily from **rent or hired labour**, rarely tilling soil directly.
2. **Kisans (Working Peasants):** Small and medium owner-cultivators or secure tenants relying mainly on **family labour**—often squeezed by debt and input prices.
3. **Mazdoors (Labourers):** Landless sharecroppers and wage-workers relying wholly on selling physical labour, historically vulnerable to debt-bondage.

**Sociological Value:** Thorner exposed the **built-in depressor**—where caste and class heavily overlapped (dominant/upper castes as *Maliks*, marginalized Dalits/STs as *Mazdoors*), blocking effective land-ceiling and tenancy reforms.

**Contemporary Nuance:** Today, rural India is increasingly *multi-occupational* (non-farm wages, MGNREGA, migration remittances, *Bullock Capitalists*), yet Thorner''s framework still anchors diagnosis of landless precarity.', ARRAY['Daniel Thorner (*The Agrarian Prospect in India*, 1956)', 'P.C. Joshi, Gail Omvedt']::text[], ARRAY['S2-B1', 'Agrarian Structure & Land Reforms']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2018, 2, 33, 'S2-B3', 10, 150, 'Discuss the sociological challenges in defining ''tribe'' in India, contrasting colonial isolationist labels with contemporary constitutional reality.', 'Unlike North America or Australia where clear settler–indigenous ruptures exist, defining **''tribe''** in India remains deeply complex (**André Béteille**).

**Historical & Administrative Ambiguity:** Colonial censuses rotated labels—*Animists, Backward Tribes, Primitive*—imposing rigid walls across fluid cultural frontiers. Post-Independence, **Article 342** empowered notification of Scheduled Tribes using the **Lokur Committee (1965)** criteria: *primitive traits, distinctive culture, geographic isolation, shyness of contact, and general backwardness*.

**Sociological Critiques:**
• **Extreme Diversity:** No single label easily spans literate, matrilineal **Khasis**, settled **Gonds/Bhils/Meenas**, pastoral **Todas**, and isolated island **Sentinelese**.
• **Outdated Terminology:** Phrases like *''primitive''* and *''shyness''* carry paternalistic bias and fail to reflect rising education, urbanization, and political mobilization.

**Conclusion:** Contemporary sociology advocates pairing **historical disadvantage and cultural autonomy** with objective development metrics—affirming *Adivasi* dignity without freezing communities inside colonial definitions.', ARRAY['André Béteille', 'F.G. Bailey', 'G.S. Ghurye', 'Article 342 & Lokur Committee criteria (1965)']::text[], ARRAY['S2-B3', 'Tribal Communities — Definitional Issues']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2020, 2, 34, 'S2-C1', 10, 150, 'How far has the Indian Constitution functioned as an instrument of transformative social change? Critically examine with reference to law vs social norms.', 'Termed a blueprint for **social revolution** by **Granville Austin**, the Indian Constitution boldly chose **law as an engine of transformation** rather than merely reflecting existing hierarchy.

**Major Successes:**
• Immediate **universal adult franchise** (1950) democratized citizenship overnight.
• **Article 17** outlawed untouchability; **Articles 15–16** enabled transformative affirmative representation.
• Statutory waves—the **Hindu Code reforms**, **2005 equal coparcenary rights**, **Domestic Violence Act**, **RTE (2009)**, and **73rd/74th Amendments** (1/3rd+ women in local bodies)—vastly expanded formal agency.
• Judicial readings (*Navtej Johar, 2018*; *Puttaswamy*) advanced modern dignity.

**Limits of Law Alone:** Echoing **Gunnar Myrdal''s *''Soft State''*** critique, persistent **dowry, manual scavenging, child marriage, and caste violence** reveal sharp gaps between *law on the books* and *social norms on the ground*—especially where enforcement lacks capacity or societal backing.

**Conclusion:** Law sets the compass, yet only **education, economic independence, fearless policing, and everyday cultural courage** complete India''s social revolution.', ARRAY['Gunnar Myrdal (*Soft State*)', 'Marc Galanter', 'Granville Austin (*Social Revolution*)']::text[], ARRAY['S2-C1', 'Constitution, Law & Social Change']::text[], false);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2019, 2, 35, 'S2-C4', 15, 250, 'Analyze Rajni Kothari''s thesis on the ''politicization of caste''. Has democratic politics deepened caste divisions or democratized Indian society?', 'Early critics lamented that Indian democracy dragged society backward by turning elections into caste arithmetic. In his landmark ***Caste in Indian Politics (1970)***, **Rajni Kothari** inverted that claim: it is not *caste that pulls politics down*, but **politics that pulls caste out of ritual hierarchy into secular democracy**.

**How Politics Democratizes Caste:**
1. **Secularization:** Castes shed purity–pollution scripts to bargain materially for schools, irrigation, roads, and jobs.
2. **Horizontal Integration:** Scattered local *jatis* unite into wide democratic associations spanning districts and states.
3. **Silent Revolution (*Christophe Jaffrelot*):** Adult franchise propelled historically excluded **OBC and Dalit leadership** into legislatures and chief ministerships across northern and southern India.

**Divisive Risks:** Yet hyper-competitive identity politics can entrench *vote-bank clientelism*, provoke backlash between competing sub-castes over reservations, elevate parochial populism, and deflect scrutiny away from universal healthcare, jobs, and schooling.

**Conclusion:** In a deeply unequal society, caste mobilization initially served as an essential **scaffold of empowerment**—whose ultimate democratic maturity lies in transcending narrow patronage toward shared civic citizenship.', ARRAY['Rajni Kothari (*Caste in Indian Politics*, 1970)', 'Christophe Jaffrelot (*Silent Revolution*)', 'Dipankar Gupta']::text[], ARRAY['S2-C4', 'Caste & Politics in India']::text[], true);
INSERT INTO public.optional_pyqs (subject_code, year, paper, question_number, section, marks, word_limit, question, model_answer, key_points, concept_tags, important)
VALUES ('SOC', 2021, 2, 36, 'S2-C6', 10, 150, 'Analyze the sociological challenges of population ageing in India, including feminization of ageing, weakened joint-family care, and silver-economy opportunities.', 'Celebrated globally for its youth bulge, India is simultaneously ageing rapidly—with **UNFPA** projecting the **60+ share** roughly doubling past **20% by 2050**, fastest in Kerala, Tamil Nadu, and other low-TFR states.

**Key Sociological Challenges:**
• **Feminization of Ageing:** Women live longer yet face higher widowhood, lower asset ownership, and scarce formal pensions—intensifying financial vulnerability.
• **Eroding Co-Residential Care:** Youth migration to metros and abroad leaves growing numbers of rural and urban *''empty-nest''* seniors battling loneliness and elder abuse.
• **Health & Financial Burden:** Chronic **Non-Communicable Diseases (NCDs)**, dementia, and limited geriatric wards drain family savings.

**Policy & Silver-Economy Response:**
1. Strengthen dignified **universal social pensions**, healthcare (*Ayushman Vaya Vandana*), and palliative home-care.
2. Build community day-care centres, age-friendly transit, and trained **care-economy jobs** empowering women.
3. Enforce the **Maintenance & Welfare of Parents Act, 2007** alongside flexible *second-career/mentorship* options.

**Conclusion:** Humane ageing policies honour intergenerational *Rina* while unlocking seniors'' wisdom and productivity.', ARRAY['UNFPA India Ageing Report', 'Maintenance & Welfare of Parents Act 2007', 'LASI Survey']::text[], ARRAY['S2-C6', 'Ageing & Demographic Dividend']::text[], false);
