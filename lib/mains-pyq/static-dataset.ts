import { MainsPYQQuestion } from "../core/types";

export const LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY = "redroom_mains_pyqs_custom";

/**
 * Original, syllabus-aligned Mains GS-1/2/3/4 & Essay practice prompts with structured frameworks.
 * Authored cleanly for WHYNOTUPSC (no copyrighted coaching text). Aspirants can also import custom JSON sets.
 */
export const STATIC_MAINS_PYQ_DATASET: MainsPYQQuestion[] = [
  // GS-1
  {
    id: "mains-prac-gs1-1",
    year: 2026,
    paper: "GS-1",
    subject: "Modern History",
    topic: "Socio-Religious Reform Movements",
    question: "Analyze how 19th-century socio-religious reform movements simultaneously fostered cultural revivalism and modern constitutional values in India.",
    marks: 15,
    wordLimit: 250,
    directive: "Analyze",
    directiveGuidance: "Break down both progressive rationalist strands and revivalist currents with balanced historical examples.",
    important: true,
    syllabusTags: ["GS-1", "Modern History", "Reform Movements"],
    framework: {
      introduction: "Frame 19th-century reform movements as India's intellectual response to colonial modernity and internal social orthodoxy.",
      dimensions: [
        { heading: "Modern Constitutional Values", points: ["Anti-caste & equality ideals (Phule, Narayana Guru)", "Gender justice & abolition of Sati/child marriage (Raja Ram Mohan Roy, Vidyasagar)", "Rationalism & scientific inquiry"] },
        { heading: "Cultural Revivalist Currents", points: ["Vedic/indigenous pride (Arya Samaj, Swami Vivekananda)", "Linguistic & vernacular literary awakening", "Countering colonial cultural hegemony"] },
        { heading: "Critical Limitations", points: ["Largely urban middle-class base initially", "Occasional communal polarization unintended outcomes"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Article 14, 15, 17, 25 roots", "Brahmo Samaj (1828), Satyashodhak Samaj (1873)"],
      conclusion: "Synthesize how the Constitution of 1950 codified the egalitarian synthesis of these movements.",
      keywords: ["rationalism", "humanism", "cultural renaissance", "egalitarianism", "social reform"],
    },
  },
  {
    id: "mains-prac-gs1-2",
    year: 2026,
    paper: "GS-1",
    subject: "Geography",
    topic: "Urban Flooding & Climate Change",
    question: "Urban flooding in Indian metropolitan cities is as much a governance and ecological failure as a meteorological extreme. Discuss with suitable measures.",
    marks: 15,
    wordLimit: 250,
    directive: "Discuss",
    directiveGuidance: "Cover both climatic triggers and man-made urban planning gaps, closing with actionable mitigation frameworks.",
    important: true,
    syllabusTags: ["GS-1", "Geography", "Urbanization"],
    framework: {
      introduction: "Define the rising frequency of extreme urban precipitation events alongside rapid impervious concretization.",
      dimensions: [
        { heading: "Meteorological Factors", points: ["Cloudbursts & short-duration high-intensity rainfall", "Urban Heat Island effect intensifying convection"] },
        { heading: "Ecological & Planning Failures", points: ["Encroachment on wetlands, floodplains & natural drains", "Outdated British-era stormwater drainage design", "Solid waste choking culverts"] },
        { heading: "Way Forward", points: ["Sponge city infrastructure & permeable pavements", "GIS-based drainage master plans", "Strict wetland protection enforcement"] },
      ],
      caseLawsOrArticlesOrCommittees: ["NDMA Urban Flood Guidelines", "Amrit 2.0 & Wetland Conservation Rules 2017"],
      conclusion: "Advocate nature-based urban planning aligned with SDG 11 (Sustainable Cities).",
      keywords: ["sponge city", "impervious surfaces", "urban heat island", "stormwater", "SDG-11"],
    },
  },
  {
    id: "mains-prac-gs1-3",
    year: 2026,
    paper: "GS-1",
    subject: "Indian Society",
    topic: "Demographic Transition & Ageing",
    question: "India faces a dual demographic challenge of reaping its youth dividend in northern states while preparing for rapid ageing in southern states. Examine.",
    marks: 10,
    wordLimit: 150,
    directive: "Examine",
    directiveGuidance: "Use regional TFR divergence, migration, and fiscal/health policy implications concisely.",
    syllabusTags: ["GS-1", "Society", "Demography"],
    framework: {
      introduction: "Cite regional divergence in Total Fertility Rate (TFR) across states as highlighted by NFHS-5.",
      dimensions: [
        { heading: "Regional Opportunities & Pressures", points: ["Inter-state labour migration to southern industrial hubs", "Skilling & female labour force participation (FLFP) urgency"] },
        { heading: "Silver Economy & Ageing", points: ["Geriatric healthcare, pensions & care economy demand", "Federal fiscal balance & Finance Commission criteria"] },
      ],
      caseLawsOrArticlesOrCommittees: ["NFHS-5 Data", "15th/16th Finance Commission Demographic Performance criterion"],
      conclusion: "Conclude with differentiated state-specific human capital investments and cooperative federalism.",
      keywords: ["demographic dividend", "TFR", "silver economy", "inter-state migration", "FLFP"],
    },
  },
  // GS-2
  {
    id: "mains-prac-gs2-1",
    year: 2026,
    paper: "GS-2",
    subject: "Polity",
    topic: "Federalism & Governor's Role",
    question: "Critically examine the constitutional role of the Governor in India's federal framework, especially in light of recent judicial pronouncements on legislative assent.",
    marks: 15,
    wordLimit: 250,
    directive: "Critically Examine",
    directiveGuidance: "Present both constitutional safeguards intended for the Governor and federal frictions with elected state cabinets.",
    important: true,
    syllabusTags: ["GS-2", "Polity", "Federalism", "Governor"],
    framework: {
      introduction: "Describe the dual constitutional role of the Governor under Article 153–167 as constitutional head and Union link.",
      dimensions: [
        { heading: "Areas of Friction", points: ["Indefinite withholding of assent under Article 200", "Discretion in hung assemblies & floor tests", "Reservation of Bills for President under Article 201"] },
        { heading: "Judicial & Commission Guidance", points: ["Shamsher Singh (1974): aid and advice norm", "S.R. Bommai (1994): floor test supremacy", "Sarkaria & Punchhi Commission reforms"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Articles 153, 163, 200, 201, 356", "Sarkaria Commission", "Punchhi Commission"],
      conclusion: "Emphasize constitutional morality and time-bound conventions to sustain cooperative federalism.",
      keywords: ["constitutional morality", "Article 200", "cooperative federalism", "aid and advice"],
    },
  },
  {
    id: "mains-prac-gs2-2",
    year: 2026,
    paper: "GS-2",
    subject: "Governance",
    topic: "Citizen-Centric Administration",
    question: "Digital Public Infrastructure (DPI) has transformed service delivery in India, yet last-mile exclusion persists. Discuss reforms needed for inclusive governance.",
    marks: 10,
    wordLimit: 150,
    directive: "Discuss",
    directiveGuidance: "Contrast DPI achievements with digital divide barriers and practical offline-friendly fixes.",
    syllabusTags: ["GS-2", "Governance", "DPI"],
    framework: {
      introduction: "Highlight JAM Trinity, UPI, and DigiLocker as globally recognized open DPI layers.",
      dimensions: [
        { heading: "Inclusion Gains", points: ["Leakage reduction via DBT", "Faster paperless verification & financial inclusion"] },
        { heading: "Exclusion Challenges & Fixes", points: ["Biometric failures, low digital literacy & rural connectivity", "Mandatory offline fallback, assisted CSCs, vernacular UI, strong data protection"] },
      ],
      caseLawsOrArticlesOrCommittees: ["DPDP Act 2023", "2nd ARC Report on e-Governance"],
      conclusion: "Frame DPI as a tool that must uphold 'Antyodaya'—serving the last person without digital coercion.",
      keywords: ["DPI", "DBT", "digital divide", "Antyodaya", "DPDP Act"],
    },
  },
  {
    id: "mains-prac-gs2-3",
    year: 2026,
    paper: "GS-2",
    subject: "International Relations",
    topic: "Indo-Pacific & Strategic Autonomy",
    question: "Evaluate how India balances strategic autonomy with minilateral groupings in the Indo-Pacific region.",
    marks: 15,
    wordLimit: 250,
    directive: "Evaluate",
    directiveGuidance: "Weigh multi-alignment benefits against geopolitical hedging risks and maritime security priorities.",
    syllabusTags: ["GS-2", "IR", "Indo-Pacific"],
    framework: {
      introduction: "Define India's contemporary doctrine of 'multi-alignment' replacing rigid Cold War non-alignment.",
      dimensions: [
        { heading: "Issue-Based Minilaterals", points: ["QUAD for maritime domain awareness, HADR & critical tech", "BRICS/SCO for continental & Global South voice"] },
        { heading: "Balancing Tensions", points: ["Energy/defence ties alongside Indo-Pacific deterrence", "ASEAN centrality & SAGAR vision"] },
      ],
      caseLawsOrArticlesOrCommittees: ["SAGAR Vision", "UNCLOS maritime norms"],
      conclusion: "Conclude that strategic autonomy today means issue-based convergence without treaty entanglement.",
      keywords: ["multi-alignment", "QUAD", "ASEAN centrality", "UNCLOS", "strategic autonomy"],
    },
  },
  // GS-3
  {
    id: "mains-prac-gs3-1",
    year: 2026,
    paper: "GS-3",
    subject: "Indian Economy",
    topic: "Inclusive Growth & Manufacturing",
    question: "Why has India's manufacturing share in GDP stagnated despite policy incentives? Suggest structural reforms to achieve labour-intensive industrial growth.",
    marks: 15,
    wordLimit: 250,
    directive: "Analyze & Suggest",
    directiveGuidance: "Diagnose supply-side bottlenecks before listing realistic structural policy measures.",
    important: true,
    syllabusTags: ["GS-3", "Economy", "Manufacturing"],
    framework: {
      introduction: "Contrast India's services-led growth trajectory with the classic East Asian manufacturing transition.",
      dimensions: [
        { heading: "Structural Bottlenecks", points: ["Logistics, power & factor market costs (land/labour)", "Missing middle in MSMEs & credit gaps", "Skill mismatch & low R&D intensity"] },
        { heading: "Reform Roadmap", points: ["PM Gati Shakti logistics integration", "Ease of Doing Business at state/municipal level", "Focus on textiles, electronics, food processing & export clusters"] },
      ],
      caseLawsOrArticlesOrCommittees: ["PLI Schemes", "PM Gati Shakti", "Economic Survey observations"],
      conclusion: "Tie manufacturing revival to high-quality non-farm employment and Viksit Bharat goals.",
      keywords: ["missing middle", "MSMEs", "PM Gati Shakti", "logistics cost", "export clusters"],
    },
  },
  {
    id: "mains-prac-gs3-2",
    year: 2026,
    paper: "GS-3",
    subject: "Environment",
    topic: "Climate Finance & Energy Transition",
    question: "Assess the equity challenges in global climate finance and outline India's domestic strategy for achieving Net Zero by 2070 without compromising development.",
    marks: 15,
    wordLimit: 250,
    directive: "Assess & Outline",
    directiveGuidance: "Address CBDR-RC principles globally and pair them with India's Panchamrit targets domestically.",
    syllabusTags: ["GS-3", "Environment", "Climate Change"],
    framework: {
      introduction: "Ground the argument in historical cumulative emissions vs developing-nation energy access needs.",
      dimensions: [
        { heading: "Global Climate Finance Gaps", points: ["High debt component vs concessional grants", "Unmet pledges & costly technology transfer"] },
        { heading: "India's Balanced Strategy", points: ["Panchamrit targets & 500 GW non-fossil capacity", "National Green Hydrogen Mission & grid storage", "Mission LiFE behavioral shift"] },
      ],
      caseLawsOrArticlesOrCommittees: ["UNFCCC Paris Agreement", "CBDR-RC", "Panchamrit (COP26)"],
      conclusion: "Call for predictable, grant-heavy climate finance to ensure a just transition.",
      keywords: ["CBDR-RC", "just transition", "Panchamrit", "green hydrogen", "Mission LiFE"],
    },
  },
  {
    id: "mains-prac-gs3-3",
    year: 2026,
    paper: "GS-3",
    subject: "Science & Internal Security",
    topic: "Cybersecurity & Critical Infrastructure",
    question: "With rising AI-driven cyber threats targeting Critical Information Infrastructure (CII), evaluate India's institutional and legal preparedness.",
    marks: 10,
    wordLimit: 150,
    directive: "Evaluate",
    directiveGuidance: "Identify strengths (CERT-In, NCIIPC) and remaining capacity/coordination gaps.",
    syllabusTags: ["GS-3", "Internal Security", "Cybersecurity"],
    framework: {
      introduction: "Explain the vulnerability of power grids, banking, telecom, and health networks to ransomware and AI phishing.",
      dimensions: [
        { heading: "Existing Architecture", points: ["CERT-In, NCIIPC, Indian Cyber Crime Coordination Centre (I4C)", "IT Act 2000 & DPDP Act 2023"] },
        { heading: "Gaps & Way Forward", points: ["Dedicated umbrella Cyber Security Act", "Skilled workforce shortage & SME cyber hygiene", "International cooperation (Budapest/UN cyber norms)"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Section 70 IT Act (NCIIPC)", "CERT-In Directions 2022"],
      conclusion: "Stress cyber resilience as a core pillar of national sovereignty.",
      keywords: ["NCIIPC", "CERT-In", "CII", "ransomware", "zero-trust"],
    },
  },
  // GS-4 Ethics
  {
    id: "mains-prac-gs4-1",
    year: 2026,
    paper: "GS-4",
    subject: "Ethics",
    topic: "Probity & Conflict of Interest",
    question: "Integrity without competence is ineffective, and competence without integrity is dangerous in public administration. Elucidate with examples.",
    marks: 10,
    wordLimit: 150,
    directive: "Elucidate",
    directiveGuidance: "Define both values clearly and show why ethical civil service demands their synergy.",
    important: true,
    syllabusTags: ["GS-4", "Ethics", "Integrity"],
    framework: {
      introduction: "Define integrity (consistency between moral principles and actions) and competence (administrative capability).",
      dimensions: [
        { heading: "Integrity without Competence", points: ["Delayed welfare delivery despite honest intent", "Failure in disaster or financial crisis execution"] },
        { heading: "Competence without Integrity", points: ["Systemic corruption & regulatory capture", "Erosion of public trust in state institutions"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Nolan Committee Seven Principles", "Mission Karmayogi"],
      conclusion: "Conclude that public service thrives when ethical probity directs professional excellence.",
      keywords: ["Nolan principles", "probity", "Mission Karmayogi", "public trust", "empathy"],
    },
  },
  {
    id: "mains-prac-gs4-2",
    year: 2026,
    paper: "GS-4",
    subject: "Ethics",
    topic: "Case Study: Welfare vs Rule Compliance",
    question: "Case Study: You are a District Collector during a severe flood. A stranded elderly widow lacks valid KYC documents to enter an official relief disbursement list, while local staff fear audit objections. What are the ethical dilemmas involved, and what course of action will you take?",
    marks: 20,
    wordLimit: 250,
    directive: "Case Study",
    directiveGuidance: "List stakeholders, ethical dilemmas, evaluated options, chosen action with documentation, and long-term preventive reform.",
    important: true,
    syllabusTags: ["GS-4", "Case Study", "Compassion"],
    framework: {
      introduction: "Identify core values: compassion & right to life (Art 21) vs procedural accountability & audit compliance.",
      dimensions: [
        { heading: "Stakeholders & Dilemmas", points: ["Vulnerable widow, relief staff, auditors, wider affected community", "Rule-book rigidity vs equity & crisis discretion"] },
        { heading: "Action Plan", points: ["Immediate relief under emergency humanitarian discretion (recorded in writing)", "Fast-track post-crisis KYC/identity restoration via mobile camp", "Issue SOP for emergency provisional verification to protect staff from audit fear"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Article 21 (Right to Life with Dignity)", "Disaster Management Act 2005"],
      conclusion: "Ground the decision in Gandhian Talisman — recall the poorest person first while upholding transparent records.",
      keywords: ["Gandhian Talisman", "written justification", "compassion", "accountability", "Art 21"],
    },
  },
  {
    id: "mains-prac-gs4-3",
    year: 2026,
    paper: "GS-4",
    subject: "Ethics",
    topic: "Emotional Intelligence",
    question: "How can Emotional Intelligence help a civil servant navigate ethical conflicts under high political pressure and social scrutiny?",
    marks: 10,
    wordLimit: 150,
    directive: "Analyze",
    directiveGuidance: "Map Goleman's EI dimensions directly onto administrative scenarios.",
    syllabusTags: ["GS-4", "Emotional Intelligence"],
    framework: {
      introduction: "Briefly cite Daniel Goleman's five pillars of Emotional Intelligence.",
      dimensions: [
        { heading: "EI in Public Governance", points: ["Self-regulation to stay objective amid viral outrage", "Empathy to balance competing community grievances", "Social skills for ethical persuasion without confrontation"] },
        { heading: "Handling Political & Social Pressure", points: ["Intrinsic motivation anchored in constitutional oath rather than approval", "Self-awareness to recognize personal bias and stress triggers", "Transparent, documented communication to defuse confrontation"] },
      ],
      caseLawsOrArticlesOrCommittees: ["Nolan Principles: Objectivity & Selflessness"],
      conclusion: "EI translates constitutional courage into calm, practical decision-making.",
      keywords: ["self-regulation", "empathy", "objectivity", "equanimity", "conflict resolution"],
    },
  },
  // Essay
  {
    id: "mains-prac-essay-1",
    year: 2026,
    paper: "Essay",
    subject: "Essay",
    topic: "Technology & Humanity",
    question: "Technology is a useful servant but a dangerous master when unguided by human conscience.",
    marks: 125,
    wordLimit: 1000,
    directive: "Philosophical Essay",
    directiveGuidance: "Open with an anecdote or quote, expand across historical, economic, ethical, governance, and global dimensions, and end with hopeful synthesis.",
    important: true,
    syllabusTags: ["Essay", "Technology", "Ethics"],
    framework: {
      introduction: "Contrast fire/printing press with algorithmic echo chambers and autonomous weapons.",
      dimensions: [
        { heading: "Servant Dimension", points: ["Healthcare diagnostics, education access, DPI, climate modeling"] },
        { heading: "Master Dimension", points: ["Attention economy, misinformation, surveillance, deskilling"] },
        { heading: "Conscience Guardrails", points: ["Constitutional rights, AI ethics, civic literacy, global governance"] },
      ],
      conclusion: "Technology amplifies human values — progress requires wisdom keeping pace with capability.",
      keywords: ["agency", "humane tech", "governance", "conscience", "wisdom"],
    },
  },
  {
    id: "mains-prac-essay-2",
    year: 2026,
    paper: "Essay",
    subject: "Essay",
    topic: "Development & Sustainability",
    question: "True progress is measured not by the speed of growth, but by its fairness and permanence.",
    marks: 125,
    wordLimit: 1000,
    directive: "Socio-Economic Essay",
    directiveGuidance: "Distinguish GDP growth from inclusive, ecologically sustainable development across PESTLE dimensions.",
    syllabusTags: ["Essay", "Development", "Sustainability"],
    framework: {
      introduction: "Contrast rapid extractive growth with enduring human flourishing.",
      dimensions: [
        { heading: "Fairness (Equity)", points: ["Health, education, gender equality, regional parity"] },
        { heading: "Permanence (Sustainability)", points: ["Inter-generational equity, planetary boundaries, climate resilience"] },
        { heading: "Pathways", points: ["Circular economy, decentralized governance, social capital"] },
      ],
      conclusion: "End with Amartya Sen's capability lens and sustainable human well-being.",
      keywords: ["equity", "capability approach", "inter-generational justice", "sustainability"],
    },
  },
  {
    id: "mains-prac-essay-3",
    year: 2026,
    paper: "Essay",
    subject: "Essay",
    topic: "Education & Citizenship",
    question: "An educated mind without character builds efficiency without direction.",
    marks: 125,
    wordLimit: 1000,
    directive: "Philosophical & Governance Essay",
    directiveGuidance: "Explore education across individual, societal, administrative, and democratic lenses.",
    syllabusTags: ["Essay", "Education", "Character"],
    framework: {
      introduction: "Reference Socrates, Vivekananda, or Dr. B.R. Ambedkar on character as the purpose of education.",
      dimensions: [
        { heading: "Historical & Contemporary Examples", points: ["Scientific advances misused vs compassionate leadership"] },
        { heading: "Building Character", points: ["Family values, constitutional ethics, experiential learning (NEP 2020)"] },
      ],
      conclusion: "Frame character as the compass that turns knowledge into nation-building.",
      keywords: ["character", "constitutional values", "NEP 2020", "compassion", "direction"],
    },
  },
];

/**
 * Retrieves candidate uploaded Mains questions from browser storage merged with baseline practice set.
 */
export function getStoredMainsPYQs(): MainsPYQQuestion[] {
  if (typeof window === "undefined") return STATIC_MAINS_PYQ_DATASET;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const map = new Map<string, MainsPYQQuestion>();
        STATIC_MAINS_PYQ_DATASET.forEach((q) => map.set(q.id, q));
        parsed.forEach((q: MainsPYQQuestion) => map.set(q.id, q));
        return Array.from(map.values());
      }
    }
  } catch (err) {
    console.warn("Failed to load custom mains questions from storage:", err);
  }
  return STATIC_MAINS_PYQ_DATASET;
}

/**
 * Saves candidate uploaded Mains questions into browser storage.
 */
export function saveUploadedMainsPYQs(questions: MainsPYQQuestion[]): number {
  if (typeof window === "undefined" || !Array.isArray(questions)) return 0;
  try {
    localStorage.setItem(LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY, JSON.stringify(questions));
    return questions.length;
  } catch (err) {
    console.error("Failed to save uploaded mains questions:", err);
    throw err;
  }
}
