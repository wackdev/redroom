/**
 * Authoritative, legally clean public study-reference pointers (NCERT + official government portals).
 * Zero copyrighted coaching text — gives self-study aspirants exact primary sources per subject & topic.
 */

export interface StudyReferenceLink {
  label: string;
  url: string;
  type: "NCERT" | "Official Portal" | "Legislation" | "Report";
}

export interface StudyReferenceBundle {
  subject: string;
  primaryNcerts: string[];
  officialLinks: StudyReferenceLink[];
  tip: string;
}

const SUBJECT_REFERENCES: Record<string, StudyReferenceBundle> = {
  polity: {
    subject: "Indian Polity & Governance",
    primaryNcerts: [
      "NCERT Class XI: Indian Constitution at Work",
      "NCERT Class XI: Political Theory",
      "NCERT Class IX–X: Democratic Politics I & II",
    ],
    officialLinks: [
      { label: "Constitution of India (India Code)", url: "https://www.indiacode.nic.in/", type: "Legislation" },
      { label: "PRS Legislative Research", url: "https://prsindia.org/", type: "Official Portal" },
      { label: "Supreme Court of India", url: "https://www.sci.gov.in/", type: "Official Portal" },
      { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
    ],
    tip: "Verify exact Articles, Schedules, Constitutional Amendments, and Parliamentary vs State jurisdiction.",
  },
  economy: {
    subject: "Indian Economy",
    primaryNcerts: [
      "NCERT Class XI: Indian Economic Development",
      "NCERT Class XII: Introductory Macroeconomics",
      "NCERT Class XII: Introductory Microeconomics (selected chapters)",
    ],
    officialLinks: [
      { label: "Reserve Bank of India (RBI)", url: "https://www.rbi.org.in/", type: "Official Portal" },
      { label: "Union Budget & Economic Survey", url: "https://www.indiabudget.gov.in/", type: "Report" },
      { label: "Press Information Bureau (PIB)", url: "https://pib.gov.in/", type: "Official Portal" },
      { label: "MoSPI Statistical Releases", url: "https://mospi.gov.in/", type: "Report" },
    ],
    tip: "Distinguish RBI vs Ministry of Finance roles, nominal vs real terms, and directional impact curves.",
  },
  geography: {
    subject: "Geography",
    primaryNcerts: [
      "NCERT Class XI: Fundamentals of Physical Geography",
      "NCERT Class XI: India — Physical Environment",
      "NCERT Class XII: Fundamentals of Human Geography & India People and Economy",
    ],
    officialLinks: [
      { label: "India Meteorological Department (IMD)", url: "https://mausam.imd.gov.in/", type: "Official Portal" },
      { label: "Geological Survey of India", url: "https://www.gsi.gov.in/", type: "Official Portal" },
      { label: "Survey of India Maps", url: "https://surveyofindia.gov.in/", type: "Official Portal" },
      { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
    ],
    tip: "Cross-check drainage basins, passes, straits, ocean currents, and latitudes directly on an atlas.",
  },
  environment: {
    subject: "Environment and Ecology",
    primaryNcerts: [
      "NCERT Class XII Biology: Unit X — Ecology (Chapters 13–16)",
      "NCERT Class XI: India — Physical Environment (Natural Vegetation)",
    ],
    officialLinks: [
      { label: "MoEFCC (Ministry of Environment)", url: "https://moef.gov.in/", type: "Official Portal" },
      { label: "ENVIS / Wildlife Institute of India", url: "https://wii.gov.in/", type: "Official Portal" },
      { label: "Ramsar Sites Information Service", url: "https://rsis.ramsar.org/", type: "Report" },
      { label: "UNFCCC Climate Treaties", url: "https://unfccc.int/", type: "Legislation" },
    ],
    tip: "Focus on statutory schedules (WPA 1972, EPA 1986), Ramsar wetlands, endemic habitats, and treaty vs fund bodies.",
  },
  scitech: {
    subject: "Science and Technology",
    primaryNcerts: [
      "NCERT Class IX–X: Science (selected Physics, Chemistry, Biology fundamentals)",
      "NCERT Class XII: Biology (Biotechnology Units VIII–IX)",
    ],
    officialLinks: [
      { label: "ISRO Official Missions", url: "https://www.isro.gov.in/", type: "Official Portal" },
      { label: "Dept. of Science & Technology (DST)", url: "https://dst.gov.in/", type: "Official Portal" },
      { label: "Dept. of Biotechnology (DBT)", url: "https://dbtindia.gov.in/", type: "Official Portal" },
      { label: "DRDO Technology Releases", url: "https://www.drdo.gov.in/", type: "Official Portal" },
    ],
    tip: "Pay attention to application scope, working principle, and domestic vs global mission names.",
  },
  ancient: {
    subject: "Ancient History",
    primaryNcerts: [
      "NCERT Class VI: Our Pasts — I",
      "NCERT Class XII: Themes in Indian History — Part I",
      "Old NCERT Class XI (RS Sharma): Ancient India",
    ],
    officialLinks: [
      { label: "Archaeological Survey of India (ASI)", url: "https://asi.nic.in/", type: "Official Portal" },
      { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
      { label: "Ministry of Culture", url: "https://www.indiaculture.gov.in/", type: "Official Portal" },
    ],
    tip: "Map sites, inscriptions, literary texts, and administrative terminology chronologically.",
  },
  medieval: {
    subject: "Medieval History",
    primaryNcerts: [
      "NCERT Class VII: Our Pasts — II",
      "NCERT Class XII: Themes in Indian History — Part II",
      "Old NCERT Class XI (Satish Chandra): Medieval India",
    ],
    officialLinks: [
      { label: "Archaeological Survey of India (ASI)", url: "https://asi.nic.in/", type: "Official Portal" },
      { label: "National Archives of India", url: "https://nationalarchives.nic.in/", type: "Official Portal" },
      { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
    ],
    tip: "Track agrarian/revenue terms, foreign travellers, Bhakti-Sufi lineages, and Deccan/Vijayanagara dynasties.",
  },
  modern: {
    subject: "Modern History",
    primaryNcerts: [
      "NCERT Class VIII: Our Pasts — III",
      "NCERT Class XII: Themes in Indian History — Part III",
      "Old NCERT Class XII (Bipan Chandra): Modern India",
    ],
    officialLinks: [
      { label: "National Archives of India", url: "https://nationalarchives.nic.in/", type: "Official Portal" },
      { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
      { label: "Parliament Digital Library", url: "https://eparlib.nic.in/", type: "Report" },
    ],
    tip: "Anchor every movement, act, pact, and association to exact year, leader, and constitutional outcome.",
  },
  culture: {
    subject: "Art and Culture",
    primaryNcerts: [
      "NCERT Class XI: An Introduction to Indian Art (Part I)",
      "NCERT Class XII: Living Craft Traditions of India (selected)",
    ],
    officialLinks: [
      { label: "CCRT (Centre for Cultural Resources)", url: "https://ccrtindia.gov.in/", type: "Official Portal" },
      { label: "UNESCO World Heritage — India", url: "https://whc.unesco.org/en/statesparties/in", type: "Report" },
      { label: "Sangeet Natak Akademi", url: "https://sangeetnatak.gov.in/", type: "Official Portal" },
    ],
    tip: "Compare Nagara/Dravida/Vesara temple elements, Buddhist/Jain sects, and GI-tagged regional arts.",
  },
  ir: {
    subject: "International Relations",
    primaryNcerts: [
      "NCERT Class XII: Contemporary World Politics",
      "NCERT Class XII: Politics in India Since Independence (Foreign Policy chapter)",
    ],
    officialLinks: [
      { label: "Ministry of External Affairs (MEA)", url: "https://www.mea.gov.in/", type: "Official Portal" },
      { label: "United Nations Official Portal", url: "https://www.un.org/", type: "Official Portal" },
    ],
    tip: "Track member countries of blocs, headquarters, treaty status (whether India is a signatory), and choke points.",
  },
};

const DEFAULT_REFERENCE: StudyReferenceBundle = {
  subject: "General Studies",
  primaryNcerts: ["NCERT Class VI–XII Core Social Science & Science Series"],
  officialLinks: [
    { label: "Press Information Bureau (PIB)", url: "https://pib.gov.in/", type: "Official Portal" },
    { label: "NCERT Official Textbooks", url: "https://ncert.nic.in/textbook.php", type: "NCERT" },
    { label: "India.gov.in National Portal", url: "https://www.india.gov.in/", type: "Official Portal" },
  ],
  tip: "Cross-check official government definitions and primary NCERT chapters rather than secondary summaries.",
};

export function getStudyReferencesForSubject(subject?: string, topic?: string): StudyReferenceBundle {
  const s = `${subject || ""} ${topic || ""}`.toLowerCase();
  if (s.includes("polity") || s.includes("constitution") || s.includes("governance") || s.includes("parliament")) {
    return SUBJECT_REFERENCES.polity;
  }
  if (s.includes("economy") || s.includes("economic") || s.includes("budget") || s.includes("rbi") || s.includes("fiscal")) {
    return SUBJECT_REFERENCES.economy;
  }
  if (s.includes("environment") || s.includes("ecology") || s.includes("biodiversity") || s.includes("climate") || s.includes("wildlife")) {
    return SUBJECT_REFERENCES.environment;
  }
  if (s.includes("science") || s.includes("technology") || s.includes("biotech") || s.includes("space") || s.includes("physics") || s.includes("chemistry") || s.includes("biology")) {
    return SUBJECT_REFERENCES.scitech;
  }
  if (s.includes("geography") || s.includes("geomorphology") || s.includes("climatology") || s.includes("oceanography")) {
    return SUBJECT_REFERENCES.geography;
  }
  if (s.includes("art") || s.includes("culture") || s.includes("temple") || s.includes("buddhism") || s.includes("jainism")) {
    return SUBJECT_REFERENCES.culture;
  }
  if (s.includes("ancient") || s.includes("harappa") || s.includes("vedic") || s.includes("maurya") || s.includes("gupta")) {
    return SUBJECT_REFERENCES.ancient;
  }
  if (s.includes("medieval") || s.includes("sultanate") || s.includes("mughal") || s.includes("vijayanagara") || s.includes("bhakti")) {
    return SUBJECT_REFERENCES.medieval;
  }
  if (s.includes("modern") || s.includes("national movement") || s.includes("freedom") || s.includes("viceroy")) {
    return SUBJECT_REFERENCES.modern;
  }
  if (s.includes("international") || s.includes("foreign policy") || s.includes("geopolitic")) {
    return SUBJECT_REFERENCES.ir;
  }
  return DEFAULT_REFERENCE;
}
