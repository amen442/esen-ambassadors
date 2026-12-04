/**
 * PLACEHOLDER CONTENT — not official ESEN Ambassadors information.
 * Generic names, no real people, no figures. Every record carries isPlaceholder: true and is
 * labelled in the UI. Replace by publishing real content from the admin dashboard (Phase 5).
 */
import type {
  AboutContent, Article, ArticleCategory, ContactSettings, Department, EventCategory, EventItem, Media, Member, Partner, Project, Speaker, Statistic,
} from "@/types/content";

const P = { isPlaceholder: true } as const;
const LOREM =
  "This paragraph is placeholder text. It shows how real content will be laid out once the team publishes it from the dashboard.";

/* Dates are only used internally for ordering and upcoming/past grouping; the UI shows "Date TBA" for placeholders. */
const day = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString();

/* ── Team: OFFICIAL data, taken from the team's department posters (not placeholder). ── */
const DEPTS: [slug: string, name: string, poster: string][] = [
  ["executive", "Executive", "executive"],
  ["operations", "Operations", "operations"],
  ["project-management", "Project Management", "project-management"],
  ["technology", "Technology", "technology"],
  ["partnerships", "Partnerships & Business Development", "partnerships"],
  ["marketing", "Marketing & Communications", "marketing"],
  ["graphic-design", "Graphic Design", "graphic-design"],
  ["videography", "Videography & Editing", "videography"],
  ["stage-presentation", "Stage & Presentation", "stage-presentation"],
  ["crew", "Crew Team", "crew"],
];

export const departments: Department[] = DEPTS.map(([slug, name], i) => ({ id: i + 1, slug, name, description: null, order: i + 1 }));

const TEAM: [name: string, role: string, dept: string][] = [
  ["Amen Brahmi", "Executive Director", "executive"],
  ["Khalil Ben Othmen", "Director of Operations", "operations"],
  ["Rihem Ben Cheikh", "Director of Project Management", "project-management"],
  ["Moudhafer Maatoug", "Director of Technology", "technology"],
  ["Nour Gaddes", "Director", "partnerships"],
  ["Ismail Ammar", "Associate", "partnerships"],
  ["Kmar Mejri", "Director", "marketing"],
  ["Arwa Tiouajni", "Associate", "marketing"],
  ["Med Amine Gabsi", "Director of Graphic Design", "graphic-design"],
  ["Menyar Ouled Ali", "Director", "videography"],
  ["Jihed Jabri", "Associate", "videography"],
  ["Rayen Bellil", "Director", "stage-presentation"],
  ["Hiba Souissi", "Associate", "stage-presentation"],
  ["Maram Cherif", "Crew Member", "crew"],
  ["Mohamed Aoun", "Crew Member", "crew"],
  ["Ayari Med", "Crew Member", "crew"],
  ["Souha Kcherdia", "Crew Member", "crew"],
  ["Mahdi Bakir", "Crew Member", "crew"],
  ["Mayssem Saidani", "Crew Member", "crew"],
];

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const members: Member[] = TEAM.map(([name, role, dept], i) => {
  const d = departments.find((x) => x.slug === dept)!;
  const poster = DEPTS.find(([s]) => s === dept)![2];
  return {
    id: i + 1,
    slug: slugify(name),
    name,
    role,
    departmentId: d.id,
    bio: null,
    photo: { url: `/images/team/${poster}.jpg`, alt: `${d.name} poster featuring ${name}`, type: "image" },
    socials: [],
    order: i + 1,
  };
});

/* ── Events: OFFICIAL data. Facts from esen.rnu.tn news posts, the ESENet 2024 site and press coverage
 *    (Managers, WMC, Tekiano, Tunisie Numérique). Photos from those same official sources. ── */
export const eventCategories: EventCategory[] = [
  { id: 1, slug: "open-day", name: "Open Day" },
  { id: 2, slug: "talent-fair", name: "Talent Fair" },
  { id: 3, slug: "conference", name: "Conference" },
  { id: 4, slug: "hackathon", name: "Hackathon" },
  { id: 5, slug: "ceremony", name: "Ceremony" },
];

const TECHNOPOLE = "ESEN · Technopôle de la Manouba";
const img = (event: string, file: string, alt: string): Media => ({ url: `/images/events/${event}/${file}`, alt, type: "image" });
const gallery = (event: string, title: string, files: string[]) => files.map((f, k) => img(event, f, `${title}: photo ${k + 1}`));
const sp = (name: string, title: string, extra: Partial<Speaker> = {}): Speaker => ({ name, title, photo: null, ...extra });
/** Speaker with a portrait in /images/events/<event>/speakers/<file>. */
const spp = (event: string, file: string, name: string, title: string, group?: string, moderator?: boolean): Speaker => ({
  name, title, group, moderator, photo: img(event, `speakers/${file}`, `Portrait of ${name}`),
});
const ESEN_NEWS = "https://esen.rnu.tn/portail/actualite/";

/* ESENet 2026 — speakers as listed on esenet.ambassadors.tn */
const E26 = "esenet-2026";
const P26 = ["Opening", "Panel 1 · Data Origins", "Panel 2 · Data Lab", "Panel 3 · Data Minds", "Master of ceremonies"];
const esenet2026Speakers: Speaker[] = [
  spp(E26, "hemissi.webp", "Sofiene Hemissi", "Minister of Communication Technologies", P26[0]),
  spp(E26, "cherif.webp", "Ameur Cherif", "President, University of Manouba", P26[0]),
  spp(E26, "rim_said.webp", "Rim Said", "CEO, S2T", P26[0]),
  spp(E26, "walid_ben_rhouma.webp", "Walid Ben Rhouma", "Business & economy journalist, Express FM", P26[1], true),
  spp(E26, "mohamed_ben_amor.webp", "Mohamed Ben Amor", "Secretary General, AICTO", P26[1]),
  spp(E26, "yassine_friaa.webp", "Yassine Friaa", "CEO, La Poste Tunisienne", P26[1]),
  spp(E26, "mariem_ben_boubaker.webp", "Mariem Ben Boubaker", "Sustainable Finance & GRC expert, VP International CFO Alliance", P26[1]),
  spp(E26, "ramzi_cherif.webp", "Ramzi Cherif", "President of Derja, founder of Gerhom", P26[1]),
  spp(E26, "ryma_abbasi.webp", "Ryma Abbasi", "Director, ISET'COM", P26[1]),
  spp(E26, "fatma_ben_jemaa_ghorbel.webp", "Fatma Ben Jemaa Ghorbel", "Senior institutional communication advisor & AI observer, Télévision Tunisienne", P26[2], true),
  spp(E26, "kais_boudaya.webp", "Kais Boudaya", "CEO, Action for Technologies & Consulting", P26[2]),
  spp(E26, "aymen_chakhari.webp", "Aymen Chakhari", "Co-founder, SKILLIA", P26[2]),
  spp(E26, "yasser_bououd.webp", "Yasser Bououd", "Founder & CEO, Ezzayra", P26[2]),
  spp(E26, "samiha_chaabani.webp", "Samiha Chaabani", "Head of AI strategy, ITCEQ", P26[2]),
  spp(E26, "youssef_boufaied.webp", "Youssef Boufaied", "Project coordinator (TICDCE) · CEO, Herodot Studio", P26[2]),
  spp(E26, "dhouha_maatar.webp", "Dhouha Maatar", "Head of internships, ESEN", P26[3], true),
  spp(E26, "sami_said.webp", "Sami Said", "Executive director of information systems security, Tunisie Télécom", P26[3]),
  spp(E26, "sofiene_bouziri.webp", "Sofiene Bouziri", "CEO, Grepsys", P26[3]),
  spp(E26, "manel_khamassi.webp", "Manel Khamassi", "HR Business Partner, PEARLS", P26[3]),
  spp(E26, "khalil_bessaad.webp", "Khalil Bessaad", "Co-founder, Hi Talents", P26[3]),
  spp(E26, "akram_beji.webp", "Akram Beji", "Co-founder & deputy CEO, Medianet", P26[3]),
  spp(E26, "hana_soltani.webp", "Hana Soltani", "Journalist, radio & TV host and producer (Aljanoubia TV, Mosaïque FM)", P26[4]),
];

/* ESENet 2025 — speakers as listed on esenet.ambassadors.tn */
const E25 = "esenet-2025";
const esenet2025Speakers: Speaker[] = [
  spp(E25, "hemissi.png", "Sofiene Hemissi", "Minister of Communication Technologies"),
  spp(E25, "amer.png", "Ameur Cherif", "President, University of Manouba"),
  spp(E25, "wala_turki.png", "Wala Turki", "Advisor to the Minister, Ministry of Communication Technologies"),
  spp(E25, "mhamed.png", "M'hamed Ben Abid", "Director General, Business Climate Cooperation, Ministry of Economy and Planning"),
  spp(E25, "maher_lahmer.png", "Maher Lahmer", "CTO, Facilis.ai (ex-Google & IBM)"),
  spp(E25, "senda_boukef.png", "Senda Boukef", "Director of Technology Strategy & Transformation, EY"),
  spp(E25, "hichem_besbes.png", "Hichem Besbes", "Professor, Sup'Com · UNESCO senior national expert"),
  spp(E25, "samiha_selmani.png", "Samiha Selmani", "CEO, Sodino SICAR"),
  spp(E25, "karim_ahres.png", "Karim Ahres", "CEO, Netcom Tunisia"),
  spp(E25, "aymen.png", "Aymen Chakhari", "Co-founder, SKILLIA"),
  spp(E25, "abdelkerim_rezgui.png", "Abdelkerim Rezgui", "CEO, BI4YOU"),
  spp(E25, "chiraz_arfaoui.png", "Chiraz Arfaoui", "CEO, Wiki Start Up"),
  spp(E25, "amine_chouaieb.png", "Amine Chouaieb", "CEO, Nety"),
  spp(E25, "mondher_kebiri.png", "Mondher Kebiri", "Business Development Manager, Slayton Solutions"),
  spp(E25, "bassem.png", "Bassem Thabti", "CEO, VirtualDev"),
  spp(E25, "kamel.png", "Kamel Gazeh", "CTO, Qualipro"),
  spp(E25, "seghaier.png", "Youssef Seghaier", "Technical Lead, Dar Blockchain"),
  spp(E25, "youssouf_maiga.png", "Youssouf Maiga", "President, APNA France · DevOps consultant"),
];

/* E-Commerce: The Comeback — speakers as listed on esenthecomeback.tn */
const CB = "ecommerce-comeback-2026";
const PCB = ["Official opening", "Panel 1 · ESEN: The Flashback", "Panel 2 · At the heart of digital commerce", "Panel 3 · ESEN Influence: success stories"];
const comebackSpeakers: Speaker[] = [
  spp(CB, "ameur-cherif.png", "Ameur Cherif", "President, University of Manouba", PCB[0]),
  spp(CB, "rim-saied.png", "Rim Saied", "CEO, S2T", PCB[0]),
  spp(CB, "jihene-el-ouakdi.png", "Jihene El Ouakdi", "Director of ESEN (2017–2020, 2024–today)", PCB[0]),
  spp(CB, "achraf-ben-chrayet.png", "Achraf Ben Chrayet", "President, ESEN Alumni Association", PCB[1], true),
  spp(CB, "jihene-el-ouakdi.png", "Jihene El Ouakdi", "Director of ESEN", PCB[1], true),
  spp(CB, "sami-ghazali.png", "Sami Ghazali", "Director General of Digital Economy, Ministry of Communication Technologies", PCB[1]),
  spp(CB, "malek-ghenima.png", "Malek Ghenima", "Director of ESEN (2004–2010)", PCB[1]),
  spp(CB, "rim-jellouli.png", "Rim Jellouli", "Director of ESEN (2010–2017)", PCB[1]),
  spp(CB, "anis-bach-tobji.png", "Mohamed Anis Bach Tobji", "Director of ESEN (2020–2024)", PCB[1]),
  spp(CB, "chokri-mabkhout.png", "Chokri Mabkhout", "President, University of Manouba (2010–2017)", PCB[1]),
  spp(CB, "jouheina-gherib.png", "Jouheina Gherib", "President, University of Manouba (2017–2024)", PCB[1]),
  spp(CB, "imed-hidri.png", "Imed Hidri", "Secretary General, University of Manouba (2010–2017)", PCB[1]),
  spp(CB, "jamel-bouziri.png", "Jamel Bouziri", "Secretary General of ESEN (2011–2016)", PCB[1]),
  spp(CB, "sonia-bousselmi.png", "Sonia Bousselmi", "Secretary General of ESEN (2016–2018)", PCB[1]),
  spp(CB, "samir-zarai.png", "Samir Zarai", "Secretary General of ESEN (2018–today)", PCB[1]),
  spp(CB, "khaled-alimi.png", "Khaled Alimi", "Host & producer, Fama Menou Podcast", PCB[2], true),
  spp(CB, "khabeb-hadhri.png", "Khabeb Hadhri", "Director of e-commerce & intangible economy development, Ministry of Trade", PCB[2]),
  spp(CB, "mohammed-el-kamel.png", "Mohammed El Kamel", "CEO & co-founder, Sellmax", PCB[2]),
  spp(CB, "walid-kooli.png", "Walid Kooli", "E-commerce & digital strategy coach", PCB[2]),
  spp(CB, "sarah-lamine.png", "Sarah Lamine", "CEO, Convergen", PCB[2]),
  spp(CB, "sabry-maarufi.png", "Sabry Maârufi", "CMO, Shipper", PCB[2]),
  spp(CB, "wissem-oueslati.png", "Wissem Oueslati", "E-business & digital transformation expert", PCB[3], true),
  spp(CB, "asma-kamoun.png", "Asma Kamoun", "CEO, Social Media Conseils", PCB[3]),
  spp(CB, "ayoub-ben-gader.png", "Ayoub Ben Gader", "Founder of mybesthome · content creator", PCB[3]),
  spp(CB, "yossra-boukhchina.png", "Yossra Boukhchina", "Administrative & HR Director, SVR Finance", PCB[3]),
  spp(CB, "dhia-mazhoud.png", "Dhia Mazhoud", "Content creator · founder of Brima Digital", PCB[3]),
  spp(CB, "ramy-ben-mohamed.png", "Ramy Ben Mohamed", "Content creator", PCB[3]),
];

/* Fintech Bridge 2025 — panels as published by ESEN (23/04/2025) */
const PF = ["Panel 1 · Fintech: innovations & disruptions", "Panel 2 · Growing a fintech startup", "Panel 3 · Financial & legal stakes", "Master of ceremonies"];
const fintechSpeakers: Speaker[] = [
  sp("Chiraz Bassoumi", "Moderator", { group: PF[0], moderator: true }),
  sp("Omar Bouzouada", "APII", { group: PF[0] }),
  sp("Riadh Naouar", "IFC", { group: PF[0] }),
  sp("Nesrine Ben Yahia", "ENSI · TechWomen'23", { group: PF[0] }),
  sp("Moez El Ghali", "MS Solutions Group", { group: PF[0] }),
  sp("Hassen Mseddi", "FINLOGIK", { group: PF[0] }),
  sp("Jihene El Ouakdi", "Moderator · Director of ESEN", { group: PF[1], moderator: true }),
  sp("Mohamed Adel Chouari", "RNE", { group: PF[1] }),
  sp("Bilel Sahnoun", "BVMT (Tunis Stock Exchange)", { group: PF[1] }),
  sp("Wahb Ouertani", "CONECT INTECH", { group: PF[1] }),
  sp("Chiraz Arfaoui", "Wiki Start Up", { group: PF[1] }),
  sp("Mohamed Salah Frad", "UGFS North Africa", { group: PF[1] }),
  sp("Dorra Guermazi", "Moderator", { group: PF[2], moderator: true }),
  sp("Rim Saied", "S2T", { group: PF[2] }),
  sp("Nizar Chaded", "Central Bank of Tunisia", { group: PF[2] }),
  sp("Ghozlene Besbes", "Enda Tamweel", { group: PF[2] }),
  sp("Pierre Souriau", "FUNDAGY", { group: PF[2] }),
  sp("Talel Ben Ghorbel", "Dar Blockchain", { group: PF[2] }),
  sp("Aymen Ben Slimane", "Digital transformation expert", { group: PF[3] }),
];

export const events: EventItem[] = [
  {
    id: 1, slug: "jpo-2024", title: "JPO 2024 — Open Day", categoryId: 1,
    excerpt: "The 2024–2025 academic year opens at ESEN: new students meet the school, its staff and its clubs.",
    description:
      "The Journée Portes Ouvertes launched the 2024–2025 academic year at ESEN. New Business Computing students and their parents met the teaching and administrative staff, student delegates, the clubs and alumni, before a team-building session.\n\nThe day was opened in the presence of the Minister of Communication Technologies, the Governor of Manouba and the President of the University of Manouba, marking ESEN's dual supervision by the Ministry of Higher Education and the Ministry of Communication Technologies.\n\nESEN Ambassadors coordinated and organised the day and produced its visuals.",
    startsAt: "2024-09-13T09:00:00+01:00", endsAt: null, location: "Conference room, Technopôle de la Manouba",
    cover: img("jpo-2024", "cover.jpg", "Officials and ESEN staff at the 2024 open day"),
    gallery: gallery("jpo-2024", "JPO 2024", ["g1.jpg", "g2.jpg", "g3.jpg", "g4.jpg", "g5.jpg", "poster.jpg"]),
    speakers: [
      sp("Sofiene Hemissi", "Minister of Communication Technologies"),
      sp("Mahmoud Chouaib", "Governor of Manouba"),
      sp("Ameur Cherif", "President, University of Manouba"),
      sp("Jihene El Ouakdi", "Director of ESEN"),
    ],
    registrationUrl: null,
    theme: "Welcome to ESEN",
    programme: [
      { time: "Opening", title: "Official opening", detail: "With the Minister of Communication Technologies, the Governor of Manouba and the President of the University of Manouba." },
      { time: "Morning", title: "Meet the school", detail: "Teaching and administrative staff, student delegates, clubs and alumni." },
      { time: "Afternoon", title: "Team building", detail: "Activities to welcome the new students." },
    ],
    partners: [{ tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] }],
  },
  {
    id: 2, slug: "esenet-2024", title: "ESENet Job Fair 2024 — Odyssée Business 4.0", categoryId: 2,
    excerpt: "6th edition of ESENet: digital transformation, startups and recruitment in one day.",
    description:
      "The 6th edition of the ESENet Job Fair, themed \"Odyssée Business 4.0 — Your network, your future\", brought academics, experts and companies together around Tunisia's digital transformation.\n\nThe programme ran from an opening panel on digital business challenges to the Startup'Innov session (with startups such as Convergen, TakiAcademy and Historiar, and funders UGFS and STB Sicar), the Réso'Débat with consulting firms including PwC, EY and BI4YOU, stand visits, and a certified project-management workshop with INJAZ Tunisie.\n\nThe day was hosted by Beha Aroua and staged by Mouna Chabbeh; ESEN thanked its Ambassadors club for the success of the edition. Poulina Group Holding and Attijari Bank were the sponsors, INJAZ Tunisie the training partner, with Protected Consulting and Saphir Consult joining as new partners.",
    startsAt: "2024-11-27T08:30:00+01:00", endsAt: "2024-11-27T15:30:00+01:00", location: TECHNOPOLE,
    cover: img("esenet-2024", "g2.jpg", "Participants and organisers of ESENet 2024"),
    gallery: [
      ...gallery("esenet-2024", "ESENet 2024", ["g1.jpg", "g3.jpg", "g4.jpg", "g5.jpg", "recap.jpg", "announce.jpg"]),
      img("esenet-2024", "g6.jpg", "ESENet 2024 programme"),
    ],
    speakers: [
      sp("Sofiene Hemissi", "Minister of Communication Technologies"),
      sp("Ameur Cherif", "President, University of Manouba"),
      sp("Mahmoud Chouaib", "Governor of Manouba"),
      sp("Mahjoub Langar", "Poulina Group Holding"),
      sp("Sahar Mechri", "Managers"),
      sp("Sarah Lamine", "Convergen"),
      sp("Beha Aroua", "Master of ceremonies"),
    ],
    registrationUrl: null,
    theme: "Odyssée Business 4.0 — Your network, your future",
    figures: [
      { value: "800+", label: "participants" },
      { value: "35+", label: "stands" },
      { value: "15", label: "speakers" },
      { value: "3", label: "panels" },
      { value: "60", label: "students trained (PMI)" },
    ],
    programme: [
      { time: "08:30", title: "Opening" },
      { time: "09:00", title: "Digital Business' Challenges", detail: "Opening panel on Tunisia's digital transformation." },
      { time: "09:45", title: "Startup'Innov", detail: "Tunisian startups and funders share their journeys." },
      { time: "10:30", title: "Coffee break" },
      { time: "10:45", title: "Réso'Débat", detail: "Recruiters and consulting firms meet the students." },
      { time: "11:45", title: "Stand visits" },
      { time: "13:30", title: "Workshop: certified PMI training", detail: "With INJAZ Tunisie." },
      { time: "15:30", title: "Closing" },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] },
      { tier: "Sponsors", names: ["Poulina Group Holding", "Attijari Bank"] },
      { tier: "Training partner", names: ["INJAZ Tunisie"] },
      { tier: "Partners", names: ["Protected Consulting", "Saphir Consult"] },
    ],
    links: [{ label: "Official event site", url: "https://esenet-jobfair2024.vercel.app" }],
    sources: [
      { label: "ESEN — announcement", url: `${ESEN_NEWS}esenet-job-fair-odyssee-business-4.0-1472.html` },
      { label: "ESEN — recap", url: `${ESEN_NEWS}esenet-job-fair-odyssee-business-4.0-1483.html` },
    ],
  },
  {
    id: 3, slug: "fintech-bridge", title: "Fintech Bridge — Entrepreneurship Without Borders", categoryId: 3,
    excerpt: "A fintech conference bridging Tunisian and Canadian entrepreneurship ecosystems.",
    description:
      "ESEN and the University of Manouba's student entrepreneurship hub (UMA-PEE) hosted the Fintech Bridge conference with the Tunisian-Canadian Business Network (RTCA), in collaboration with IFC, part of the World Bank Group. It was held alongside the preparation of the Fintech 2025 hackathon.\n\nThe morning aimed to raise awareness of fintech issues, present innovation as a growth lever, and show entrepreneurs the support mechanisms and financial tools available to startups. Three panels went from fintech innovations and disruptions, to growing a fintech startup, to its financial and legal stakes.\n\nThe day brought 400+ participants, 15 speakers and more than 15 stands, and two agreements were signed: with INJAZ Tunisia and with Dar Blockchain.",
    startsAt: "2025-04-25T09:00:00+01:00", endsAt: "2025-04-25T13:30:00+01:00", location: TECHNOPOLE,
    cover: img("fintech-bridge-2025", "cover.jpg", "Participants of the Fintech Bridge conference"),
    gallery: [
      ...gallery("fintech-bridge-2025", "Fintech Bridge", ["g1.jpg", "g2.jpg", "g3.jpg", "g4.jpg", "g5.jpg", "j1.jpg"]),
      img("fintech-bridge-2025", "poster.jpg", "Fintech Bridge conference poster with its partners"),
    ],
    speakers: fintechSpeakers,
    registrationUrl: null,
    theme: "Entrepreneuriat sans frontières",
    figures: [
      { value: "400+", label: "participants" },
      { value: "3", label: "panels" },
      { value: "15", label: "speakers" },
      { value: "15+", label: "stands" },
      { value: "2", label: "agreements signed" },
    ],
    programme: [
      { time: "08:30", title: "Welcome" },
      { time: "09:00", title: "Official opening" },
      { time: "09:30", title: "Panel 1 — Fintech: innovations & disruptions for entrepreneurship" },
      { time: "10:30", title: "Coffee break" },
      { time: "11:00", title: "Panel 2 — Growing a fintech startup: strategies & support" },
      { time: "12:00", title: "Panel 3 — Fintech: navigating financial & legal stakes" },
      { time: "13:00", title: "Closing & synthesis" },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "UMA-PEE", "RTCA — Tunisian-Canadian Business Network"] },
      { tier: "In collaboration with", names: ["IFC — International Finance Corporation (World Bank Group)"] },
      { tier: "Under the patronage of", names: ["Ministry of Communication Technologies", "Ministry of Higher Education", "University of Manouba"] },
      { tier: "Ecosystem partners", names: ["Central Bank of Tunisia", "Bourse de Tunis", "APII", "RNE", "CONECT", "S2T", "ENSI", "Enda Tamweel", "FINLOGIK", "MS Solutions", "UGFS North Africa", "Wiki Startup", "Dar Blockchain"] },
    ],
    sources: [
      { label: "ESEN — announcement", url: `${ESEN_NEWS}conference-fintech-bridge-entrepreneuriat-sans-frontieres-1545.html` },
      { label: "ESEN — programme (D-1)", url: `${ESEN_NEWS}conference-fintech-bridge-entrepreneuriat-sans-frontieres-1553.html` },
    ],
  },
  {
    id: 4, slug: "hackathon-ecommerce-ai", title: "Hackathon E-commerce x AI — Mario Edition", categoryId: 4,
    excerpt: "24 hours, 10 teams, one mission: reinvent e-commerce with artificial intelligence.",
    description:
      "Organised by ESEN Ambassadors with the ESEN Microsoft Club, the hackathon challenged 10 teams to build AI-powered e-commerce solutions in 24 hours.\n\nTeams were coached on e-commerce, business model canvas and pitching, and digital marketing before facing the jury. Winners: 1st GEN 36, 2nd Mistral AI, 3rd Pay el bey.",
    startsAt: "2025-05-31T09:00:00+01:00", endsAt: "2025-06-01T18:00:00+01:00", location: "ESEN Manouba",
    cover: img("hackathon-ecommerce-2025", "cover.jpg", "Winning team of the E-commerce x AI hackathon"),
    gallery: gallery("hackathon-ecommerce-2025", "Hackathon E-commerce x AI", ["poster.jpg"]),
    speakers: [
      sp("Aziz Eltaief", "Trainer — E-commerce"),
      sp("Dhia Snoussi", "Trainer — Business model & pitching"),
      sp("Mariem Nejai", "Masterclass — Digital marketing"),
    ],
    registrationUrl: null,
    theme: "Reinvent e-commerce with AI",
    figures: [
      { value: "24h", label: "of hacking" },
      { value: "10", label: "teams" },
      { value: "3", label: "coaching sessions" },
      { value: "3", label: "winning teams" },
    ],
    programme: [
      { time: "Day 1", title: "Kick-off & challenge reveal", detail: "Teams form around an AI-for-e-commerce problem." },
      { time: "Day 1", title: "Coaching", detail: "E-commerce, business model canvas & pitching, digital marketing masterclass." },
      { time: "Overnight", title: "24 hours of building" },
      { time: "Day 2", title: "Pitches & jury", detail: "1st GEN 36 · 2nd Mistral AI · 3rd Pay el bey." },
    ],
    partners: [{ tier: "Organised by", names: ["ESEN Ambassadors", "ESEN Microsoft Club"] }],
  },
  {
    id: 5, slug: "ceremonie-2025", title: "Graduation Ceremony 2025", categoryId: 5,
    excerpt: "ESEN celebrates its 2024–2025 graduates with their families, teachers and partners.",
    description:
      "ESEN's graduation evening honoured the class of 2024–2025 at UTICA in Tunis, in the presence of the graduates, their families, the teaching and administrative staff and the school's partners.\n\nGraduates wore black gowns edged with blue and a black cap; each could bring two guests. Award winners and the student volunteers who supported the evening were celebrated alongside them.",
    startsAt: "2025-07-21T17:00:00+01:00", endsAt: null, location: "UTICA, Tunis",
    cover: img("ceremonie-2025", "cover.jpg", "ESEN graduates of 2025 on stage"),
    gallery: [img("ceremonie-2025", "invitation.jpg", "Invitation to the 2024–2025 graduation ceremony")],
    speakers: [],
    registrationUrl: null,
    theme: "Class of 2024–2025",
    programme: [
      { time: "16:00", title: "Welcome of graduates and guests" },
      { time: "17:00", title: "Graduation ceremony", detail: "Diplomas, awards and family photos." },
    ],
    sources: [{ label: "ESEN — invitation", url: `${ESEN_NEWS}ceremonie-de-graduation-esen-20242025-1692.html` }],
  },
  {
    id: 6, slug: "jpo-2025", title: "JPO 2025 — Open Day", categoryId: 1,
    excerpt: "Welcome to the 2025–2026 year: review, roadmap, clubs and student entrepreneurs.",
    description:
      "The 2025–2026 open day welcomed new licence and master students with an official opening, a review of 2024–2025 and the roadmap for the year ahead.\n\nVisitors toured the stands of the clubs, student projects and student entrepreneurs, met staff and delegates, and closed the day with team-building, sports and cultural activities.\n\nThe school thanked its student ambassadors for organising the day.",
    startsAt: "2025-09-15T09:00:00+01:00", endsAt: null, location: "Conference room, Technopôle de la Manouba",
    cover: img("jpo-2025", "recap.jpg", "Audience at the 2025 open day"),
    gallery: gallery("jpo-2025", "JPO 2025", ["cover.jpg"]),
    speakers: [
      sp("Sofiene Hemissi", "Minister of Communication Technologies"),
      sp("Mahmoud Chouaib", "Governor of Manouba"),
      sp("Rim Saied", "CEO, S2T"),
      sp("Azza Frikha", "Vice-President, University of Manouba"),
    ],
    registrationUrl: null,
    theme: "Welcome to the 2025–2026 year",
    programme: [
      { time: "Opening", title: "Official opening", detail: "Review of 2024–2025 and roadmap for 2025–2026." },
      { time: "Morning", title: "Stands", detail: "Clubs, student projects and student entrepreneurs." },
      { time: "Midday", title: "Meet the school", detail: "Teaching and administrative staff, delegates." },
      { time: "Afternoon", title: "Team building, sports & culture" },
    ],
    partners: [{ tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] }],
  },
  {
    id: 7, slug: "esenet-2025", title: "ESENet Talent Fair 2025 — Synapse: AI to Business", categoryId: 2,
    excerpt: "7th edition: artificial intelligence meets business, with 900+ participants.",
    description:
      "The 7th ESENet Talent Fair put AI at the heart of business through three panels — national AI strategy and ethics, AI startup testimonies, and a student–expert dialogue on future skills — and a project-management workshop.\n\nThe edition counted 900+ participants, 37 stands, 17 speakers and 40 students trained in PMI project management. Partnership agreements were signed on stage, and students tried immersive technologies on the company stands.\n\nThe Ambassadors Club was thanked for an impeccable orchestration of the day.",
    startsAt: "2025-11-26T09:00:00+01:00", endsAt: null, location: TECHNOPOLE,
    cover: img(E25, "audience.jpg", "A full room at the 7th edition of ESENet"),
    gallery: [
      img(E25, "cover.jpg", "ESENet Talent Fair 2025"),
      img(E25, "opening-flag.jpg", "Opening of the 7th edition"),
      img(E25, "speaker.jpg", "A panel on the main stage"),
      img(E25, "awards.jpg", "Partnership agreements signed on stage"),
      img(E25, "team-arch.jpg", "Students testing immersive tech on the stands"),
      img(E25, "networking-stands.jpg", "Companies on their stands"),
      img(E25, "checkin.jpg", "Students at check-in"),
      img(E25, "photo-wall.jpg", "Students in front of the 2025 partners wall"),
      img(E25, "crew.jpg", "Students and graduates"),
      img(E25, "courtyard.jpg", "The school entrance and courtyard on the day"),
      img(E25, "odyssee.jpg", "Group photo of the 7th edition"),
    ],
    speakers: esenet2025Speakers,
    registrationUrl: null,
    theme: "Synapse: AI to Business",
    figures: [
      { value: "900+", label: "participants" },
      { value: "37", label: "stands" },
      { value: "17", label: "speakers" },
      { value: "3", label: "panels" },
      { value: "40", label: "students trained (PMI)" },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] },
      { tier: "Sponsors & partners", names: ["Poulina Group Holding", "ATB", "INJAZ Tunisie", "S2T", "Virtual Dev", "Roundesk"] },
    ],
    links: [{ label: "ESENet official site", url: "https://esenet.ambassadors.tn/fr" }],
  },
  {
    id: 8, slug: "ecommerce-the-comeback", title: "E-Commerce: The Comeback — ESEN turns 22", categoryId: 3,
    excerpt: "500+ people celebrate 22 years of ESEN and the future of digital business in Tunisia.",
    description:
      "E-Commerce: The Comeback was the anniversary conference for ESEN's 22 years, putting digital commerce — part of the school's DNA since 2004 — back at the centre. It gathered more than 500 teachers, staff, students, alumni, experts, entrepreneurs, institutions and media.\n\nAfter a retrospective film and ESEN's vision, \"ESEN: The Flashback\" brought every former director and secretary general together on the origins of academic e-commerce in Tunisia. A second panel took stock of e-commerce in Tunisia and Africa — digital payments, logistics, AI and data — and a third gave the floor to alumni who now shape the digital economy. A historical photo exhibition, the birthday cake, a Converty workshop and team-building (chess, music) completed the day.\n\nThe school thanked ESEN Ambassadors, whose commitment made the celebration a success.",
    startsAt: "2026-04-22T08:30:00+01:00", endsAt: "2026-04-22T16:00:00+01:00", location: "Conference room, Technopôle de la Manouba",
    cover: img(CB, "cover.jpg", "Participants of E-Commerce: The Comeback"),
    gallery: [img(CB, "hero.jpg", "E-Commerce: The Comeback key visual")],
    speakers: comebackSpeakers,
    registrationUrl: null,
    theme: "ESEN celebrates 22 years of innovation",
    figures: [
      { value: "22", label: "years of ESEN" },
      { value: "500+", label: "participants" },
      { value: "20+", label: "speakers" },
      { value: "3", label: "panels" },
      { value: "8h", label: "of content" },
    ],
    programme: [
      { time: "08:30", title: "Welcome & registration" },
      { time: "09:00", title: "Official opening", detail: "Retrospective film on ESEN's 22 years and the school's vision." },
      { time: "09:30", title: "Panel 1 — ESEN: The Flashback", detail: "The builders of ESEN on the birth of academic e-commerce in Tunisia." },
      { time: "10:30", title: "Panel 2 — At the heart of digital commerce", detail: "E-commerce in Tunisia and Africa: digital payments, logistics, AI and data." },
      { time: "11:30", title: "Coffee break & networking", detail: "Exhibition of historical ESEN photos." },
      { time: "12:00", title: "Panel 3 — ESEN Influence: success stories", detail: "Alumni transforming the digital economy." },
      { time: "13:00", title: "Birthday moment", detail: "The 22nd anniversary cake and family photo." },
      { time: "14:00", title: "Workshop & team building", detail: "Converty workshop; chess, music and more." },
      { time: "16:00", title: "Closing" },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] },
      { tier: "Institutions", names: ["Ministry of Communication Technologies", "Ministry of Higher Education"] },
      { tier: "Silver sponsor", names: ["Converty"] },
      { tier: "Partners & exhibitors", names: ["Shipper", "Brima Digital", "Fama Menou", "Finspot", "Tech Corner"] },
    ],
    links: [
      { label: "Official event site", url: "https://esenthecomeback.tn" },
      { label: "Poster & programme (PDF)", url: "https://esenthecomeback.tn/assets/Affiche%20et%20Programme%20Bref%20E-commerce%20The%20comeback.pdf" },
    ],
  },
  {
    id: 9, slug: "jpo-2026", title: "JPO 2026 — Open Day", categoryId: 1,
    excerpt: "The 2026–2027 rentrée: open day, then a Blockchain day with Dar Blockchain.",
    description:
      "The 2026–2027 academic year started with the open day: welcome of new students, review of 2025–2026, the vision and roadmap for the year, meetings with staff, clubs and projects, and team-building.\n\nThe next day was dedicated to Blockchain and Web3, with a bootcamp run with Dar Blockchain and the Hedera Cross Campus Challenge.",
    startsAt: "2026-09-15T09:00:00+01:00", endsAt: "2026-09-16T17:00:00+01:00", location: "Conference room, Technopôle de la Manouba",
    cover: img("jpo-2026", "cover.jpg", "JPO ESEN 2026–2027 poster"),
    gallery: gallery("jpo-2026", "JPO 2026", ["g2.jpg", "g1.jpg"]),
    speakers: [],
    registrationUrl: null,
    theme: "Welcome to the 2026–2027 year",
    programme: [
      { time: "15 Sept", title: "Open day", detail: "Welcome, review of 2025–2026, vision and roadmap, meetings with staff, clubs and projects, team building." },
      { time: "16 Sept", title: "Blockchain & Web3 day", detail: "Bootcamp with Dar Blockchain and the Hedera Cross Campus Challenge." },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "ESEN Ambassadors"] },
      { tier: "Partner", names: ["Dar Blockchain"] },
    ],
  },
  {
    id: 10, slug: "esenet-2026", title: "ESENet Talent Fair 2026 — Data Alchimie", categoryId: 2,
    excerpt: "8th edition: turning data into value, from sovereignty to the jobs of tomorrow.",
    description:
      "The 8th ESENet Talent Fair, \"Data Alchimie — Turning Data into Value\", followed data from raw material to intelligence to value. Three panels structured the day: Data Origins (sovereignty, governance and data protection), Data Lab (data, BI, analytics and AI use cases in health, agriculture and the environment) and Data Minds (an open student–professional exchange on future jobs and skills).\n\nMore than 35 companies and startups met students on their stands for internships, final-year projects and recruitment, and a hands-on masterclass closed the day. Stands were free for exhibitors; sponsor packs added visibility, a panel seat and access to the student CV base.\n\nThe fair was organised by ESEN and the ESEN Ambassadors committee with the school's clubs, with the support of the Ministry of Higher Education, the University of Manouba and S2T.",
    startsAt: "2026-11-25T08:00:00+01:00", endsAt: "2026-11-25T16:15:00+01:00", location: "Conference hall, ESEN · Technopôle de la Manouba",
    cover: img(E26, "cover.jpg", "ESENet Talent Fair 2026 — Data Alchimie poster"),
    gallery: [img(E26, "hero.jpg", "ESENet 2026 key visual"), img(E26, "concept.jpg", "Data → Intelligence → Value")],
    speakers: esenet2026Speakers,
    registrationUrl: null,
    theme: "Data Alchimie — Turning Data into Value",
    figures: [
      { value: "800+", label: "participants expected" },
      { value: "35+", label: "companies & startups" },
      { value: "22", label: "speakers" },
      { value: "3", label: "panels" },
      { value: "120+", label: "students in the masterclass" },
    ],
    programme: [
      { time: "08:00", title: "Welcome & registration", detail: "Badge pick-up." },
      { time: "09:00", title: "Official opening", detail: "Sofiene Hemissi, Ameur Cherif and Rim Said." },
      { time: "09:30", title: "Panel 1 — Data Origins", detail: "Where the journey begins: sovereignty, governance and data protection." },
      { time: "10:45", title: "Panel 2 — Data Lab", detail: "Where data becomes value: data, BI, analytics and AI use cases." },
      { time: "12:00", title: "Coffee break & networking" },
      { time: "12:15", title: "Panel 3 — Data Minds", detail: "Where perspectives meet: students and professionals on jobs and skills." },
      { time: "13:30", title: "Stand visits & networking", detail: "35+ companies and startups." },
      { time: "14:15", title: "Workshop / masterclass", detail: "Hands-on session." },
      { time: "16:15", title: "Closing" },
    ],
    partners: [
      { tier: "Organised by", names: ["ESEN", "ESEN Ambassadors", "ESEN student clubs"] },
      { tier: "With the support of", names: ["Ministry of Higher Education & Scientific Research", "University of Manouba", "S2T"] },
      {
        tier: "They trusted ESENet",
        names: ["EY", "PwC", "ATB", "STB Bank", "BTE", "La Poste Tunisienne", "Qualipro", "Facilis", "Netcom Tunisia", "Nety", "BI4YOU", "VirtualDev", "Dar Blockchain", "Slayton", "Sodino SICAR", "Wiki Startup", "Startup Village", "Medianet", "HeadsApp", "InTech", "Bee Coders", "OpusLab", "Symatique", "ANETI", "ENDA", "Junior Enterprises Tunisia"],
      },
    ],
    links: [
      { label: "ESENet official site", url: "https://esenet.ambassadors.tn/fr" },
      { label: "Exhibit at ESENet", url: "https://esenet.ambassadors.tn/fr/exhibit" },
    ],
  },
];

export const projects: Project[] = [
  ["Initiative 01", "Education", "in_progress"],
  ["Initiative 02", "Technology", "planned"],
  ["Initiative 03", "Community", "completed"],
  ["Initiative 04", "Entrepreneurship", "in_progress"],
  ["Initiative 05", "Technology", "completed"],
].map(([title, category, status], i) => ({
  ...P,
  id: i + 1,
  slug: `initiative-${String(i + 1).padStart(2, "0")}`,
  title,
  summary: "Placeholder one-line summary of the initiative and the problem it addresses.",
  description: `${LOREM}\n\nGoals, team, timeline and results will be documented here.`,
  category,
  status: status as Project["status"],
  date: day(-30 * (i + 1)),
  cover: { url: null, alt: "Project visual placeholder" },
  gallery: Array.from({ length: 3 }, (_, k) => ({ url: null, alt: `Project gallery placeholder ${k + 1}` })),
  memberIds: [1 + i, 2 + i, 3 + i],
  links: [],
}));

export const articleCategories: ArticleCategory[] = [
  { ...P, id: 1, slug: "community", name: "Community" },
  { ...P, id: 2, slug: "interviews", name: "Interviews" },
  { ...P, id: 3, slug: "news", name: "News" },
];

const BODY = `${LOREM}\n\n## A subheading placeholder\n\n${LOREM} Articles support paragraphs and subheadings.\n\n${LOREM}`;
export const articles: Article[] = [
  ["Featured story placeholder", "story", 1, true],
  ["Interview placeholder", "interview", 2, false],
  ["News placeholder", "news", 3, false],
  ["Community story placeholder", "story", 1, false],
  ["Second interview placeholder", "interview", 2, false],
].map(([title, kind, cat, featured], i) => ({
  ...P,
  id: i + 1,
  slug: `placeholder-story-${String(i + 1).padStart(2, "0")}`,
  title: title as string,
  excerpt: "Placeholder excerpt: one or two sentences that make readers want to open the story.",
  body: BODY,
  kind: kind as Article["kind"],
  categoryId: cat as number,
  author: { name: "Author name", role: "Author role" },
  publishedAt: day(-7 * (i + 1)),
  readingMinutes: 3 + i,
  cover: { url: null, alt: "Article visual placeholder" },
  featured: featured as boolean,
}));

export const partners: Partner[] = Array.from({ length: 8 }, (_, i) => ({
  ...P,
  id: i + 1,
  name: `Partner ${String(i + 1).padStart(2, "0")}`,
  description: "Placeholder: what this partner brings to the community.",
  category: ["Academic", "Corporate", "Institutional", "Media"][i % 4],
  logo: null,
  website: null,
}));

/** No figure is ever invented: every value stays null until an administrator enters a verified number. */
export const statistics: Statistic[] = [
  { ...P, key: "members", label: "Members", value: null, description: "Active ambassadors", updatedAt: null },
  { ...P, key: "events", label: "Events", value: null, description: "Events organised", updatedAt: null },
  { ...P, key: "projects", label: "Projects", value: null, description: "Initiatives launched", updatedAt: null },
  { ...P, key: "participants", label: "Participants", value: null, description: "People reached", updatedAt: null },
  { ...P, key: "partners", label: "Partners", value: null, description: "Organisations involved", updatedAt: null },
];

export const about: AboutContent = {
  ...P,
  intro:
    "ESEN Ambassadors brings together students of the École Supérieure de l'Économie Numérique who want to create, lead and make an impact.",
  whoWeAre: "Placeholder: the official presentation of ESEN Ambassadors will be written by the team.",
  mission: "Placeholder: the official mission statement will appear here.",
  vision: "Placeholder: the official vision statement will appear here.",
  identity: "Placeholder: what makes the community recognisable, its rituals and its spirit.",
  // Draft values taken from the project brief; to be confirmed by the team.
  values: [
    { ...P, title: "Leadership", text: "Description to be confirmed by the team." },
    { ...P, title: "Innovation", text: "Description to be confirmed by the team." },
    { ...P, title: "Creativity", text: "Description to be confirmed by the team." },
    { ...P, title: "Collaboration", text: "Description to be confirmed by the team." },
    { ...P, title: "Ambition", text: "Description to be confirmed by the team." },
    { ...P, title: "Impact", text: "Description to be confirmed by the team." },
  ],
  journey: Array.from({ length: 4 }, (_, i) => ({
    ...P,
    id: i + 1,
    period: `Milestone ${String(i + 1).padStart(2, "0")}`,
    title: "Milestone title",
    text: "Placeholder: an important moment of the journey, with its date, will be described here.",
  })),
};

export const contact: ContactSettings = {
  ...P,
  email: null,
  phone: null,
  address: null,
  mapUrl: null,
  hours: null,
  socials: [],
};
