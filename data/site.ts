export type LinkItem = { label: string; href: string };
export type Section = {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  groups: { title: string; items: LinkItem[] }[];
};

const search = (label: string) => `/search?q=${encodeURIComponent(label)}`;

export const NAV_SECTIONS: Section[] = [
  {
    slug: "about", eyebrow: "Know the institute", title: "About BIT Mesra",
    intro: "A 71+ year legacy of engineering education, research and institution-building from Mesra to a national network of campuses.", image: "/media/campus-mesra.png",
    groups: [
      { title: "Institute", items: [
        { label: "Overview", href: "/content/node-57" }, { label: "Vision & Mission", href: "/content/node-58" }, { label: "History & Legacy", href: "/content/node-35" },
        { label: "Institutional Development Plan", href: search("Institutional Development Plan") }, { label: "Legal & Statutory Information", href: search("Legal & Statutory Information") },
      ]},
      { title: "Accreditation & recognition", items: [
        { label: "NAAC", href: search("NAAC") }, { label: "NBA", href: search("NBA") }, { label: "AICTE", href: search("AICTE") }, { label: "CoA", href: search("CoA") }, { label: "PCI", href: search("PCI") }, { label: "UGC / DEB", href: search("UGC DEB") },
      ]},
      { title: "Constituent units", items: [
        { label: "Campuses & off-campus centres", href: search("Constituent Units Campuses") }, { label: "Center for Distance Education", href: search("Center for Distance Education") }, { label: "BIT Mesra", href: "/content/groups-1" },
      ]},
    ]
  },
  {
    slug: "administration", eyebrow: "Leadership & governance", title: "Administration",
    intro: "Leadership, statutory bodies, officers and governance structures brought together in one clear institutional map.", image: "/media/hero-6.jpeg",
    groups: [
      { title: "Leadership", items: [
        { label: "Chancellor", href: search("Chancellor") }, { label: "Vice Chancellor", href: search("Vice Chancellor") }, { label: "Key Officers", href: search("Key Officers") }, { label: "Deans", href: search("Deans") },
        { label: "Registrar", href: search("Registrar") }, { label: "Finance Officer", href: search("Finance Officer") }, { label: "Controller of Examinations", href: search("Controller of Examinations") }, { label: "Director IQAC", href: search("Director IQAC") },
      ]},
      { title: "Governance bodies", items: [
        { label: "Executive Council", href: search("Executive Council") }, { label: "Academic Council", href: search("Academic Council") }, { label: "Board of Studies", href: search("Board of Studies") },
        { label: "Finance Committee", href: search("Finance Committee") }, { label: "Institutional Ethics Committee", href: search("Institutional Ethics Committee") },
      ]},
      { title: "Rules & disclosure", items: [
        { label: "Act & Statutes / MoA", href: search("Act Statutes MoA") }, { label: "Rules & Regulations", href: search("Rules Regulations") }, { label: "Governance Framework", href: search("Governance Framework") }, { label: "Mandatory Disclosure", href: search("Mandatory Disclosure") },
      ]},
    ]
  },
  {
    slug: "admissions", eyebrow: "Start your journey", title: "Admissions",
    intro: "Discover programmes, eligibility, deadlines, fees and application pathways without hunting through disconnected pages.", image: "/media/hero-2.jpeg",
    groups: [
      { title: "Apply", items: [
        { label: "Prospectus", href: search("Prospectus") }, { label: "Admission Notifications", href: search("Admission Notifications") }, { label: "Eligibility Criteria", href: search("Eligibility Criteria") },
        { label: "Admission Process", href: search("Admission Process") }, { label: "Application Procedure", href: search("Application Procedure") }, { label: "Selection Process", href: search("Selection Process") }, { label: "Important Dates", href: search("Important Dates") },
      ]},
      { title: "Fees & support", items: [
        { label: "Fee Structure", href: search("Fee Structure") }, { label: "Program Wise Fee", href: search("Program Wise Fee") }, { label: "Payment Guidelines", href: search("Payment Guidelines") }, { label: "Fee Refund Policy", href: search("Fee Refund Policy") }, { label: "Scholarships", href: search("Scholarships") },
      ]},
    ]
  },
  {
    slug: "academics", eyebrow: "Learn & build", title: "Academics",
    intro: "Programmes, departments, faculty, calendars and learning resources brought into one clear academic system.", image: "/media/hero-3.jpeg",
    groups: [
      { title: "Academic information", items: [
        { label: "Faculty Members", href: "/faculty" }, { label: "Departments", href: "/departments" }, { label: "Details of Academic Programs", href: search("Details of Academic Programs") },
        { label: "Academic Calendar", href: search("Academic Calendar") }, { label: "Statutes / Ordinance", href: search("Statutes Ordinance") }, { label: "UGC-recognized Online Programs", href: search("UGC-recognized Online Programs") },
      ]},
      { title: "Academic resources", items: [
        { label: "IQAC", href: search("IQAC") }, { label: "Library", href: search("Library") }, { label: "Academic Collaboration", href: search("Academic Collaboration") }, { label: "Staff", href: search("Staff") },
      ]},
    ]
  },
  {
    slug: "examination", eyebrow: "Assessment & records", title: "Examination",
    intro: "Examination notices, schedules, academic rules and related records surfaced as a dedicated student-facing destination.", image: "/media/hero-5.jpeg",
    groups: [
      { title: "Examination information", items: [
        { label: "Examination notices", href: search("Examination") }, { label: "Academic Calendar", href: search("Academic Calendar") }, { label: "Statutes / Ordinance", href: search("Statutes Ordinance") }, { label: "Controller of Examinations", href: search("Controller of Examinations") },
      ]},
      { title: "Student records & services", items: [
        { label: "Student ERP", href: "https://erpportal.bitmesra.ac.in/" }, { label: "Rules & Regulations", href: search("Rules Regulations") }, { label: "Directory", href: search("Directory") },
      ]},
    ]
  },
  {
    slug: "research", eyebrow: "Ideas into impact", title: "Research & Innovation",
    intro: "Interdisciplinary research in AI, cyber security, sustainable mobility, space engineering and more—connected to facilities, projects and entrepreneurship.", image: "/media/research-1.png",
    groups: [
      { title: "Research ecosystem", items: [
        { label: "R&D Cell", href: search("R&D Cell") }, { label: "Research Policies", href: search("Research Policies") }, { label: "Sponsored Projects", href: search("Sponsored Projects") },
        { label: "Industry Collaborations", href: search("Industry Collaborations") }, { label: "Academic Collaborations", href: search("Academic Collaborations") },
      ]},
      { title: "Innovation", items: [
        { label: "Incubation Centre", href: search("Incubation Centre") }, { label: "Startup Programs", href: search("Startup Programs") }, { label: "Entrepreneurship Cell", href: search("Entrepreneurship Cell") },
        { label: "Research Laboratories", href: search("Research Laboratories") }, { label: "High-End Instrumentation", href: search("High-End Instrumentation") },
      ]},
    ]
  },
  {
    slug: "student-life", eyebrow: "Beyond classrooms", title: "Student Life",
    intro: "A residential campus experience with hostels, sports, health services, clubs, NCC, NSS and student support systems.", image: "/media/hero-4.jpeg",
    groups: [
      { title: "Campus facilities", items: [
        { label: "Sports Facilities", href: search("Sports Facilities") }, { label: "Health Facilities", href: search("Health Facilities") }, { label: "Hostel Facilities", href: search("Hostel Facilities") }, { label: "Campus Facilities", href: search("Campus Facilities") },
      ]},
      { title: "Engagement & support", items: [
        { label: "NCC", href: search("NCC") }, { label: "NSS", href: search("NSS") }, { label: "Student Clubs", href: search("Student Clubs") }, { label: "Anti-Ragging Cell", href: search("Anti-Ragging Cell") },
        { label: "Student Grievance Cell", href: search("Student Grievance Cell") }, { label: "Equal Opportunity Cell", href: search("Equal Opportunity Cell") }, { label: "SEDG Cell", href: search("SEDG Cell") },
      ]},
    ]
  },
  {
    slug: "placements", eyebrow: "From campus to career", title: "Placements & Career",
    intro: "Placement data, recruitment guidance, internships and career support presented as a single student-to-employer journey.", image: "/media/hero-5.jpeg",
    groups: [
      { title: "Recruitment", items: [
        { label: "Placement Statistics", href: search("Placement Statistics") }, { label: "Placement Fliers", href: search("Placement Fliers") }, { label: "Academic Programs Offered", href: search("Academic Programs Offered") }, { label: "Batch Profile", href: search("Batch Profile") },
        { label: "Placement Facilities", href: search("Placement Facilities") }, { label: "Campus Recruitment Guidelines", href: search("Campus Recruitment Guidelines") },
      ]},
      { title: "Career support", items: [
        { label: "Placement Cell", href: search("Placement Cell") }, { label: "Internship Programs", href: search("Internship Programs") },
        { label: "ERP / Student Portal", href: "https://erpportal.bitmesra.ac.in/" },
      ]},
    ]
  },
  {
    slug: "alumni", eyebrow: "A lifelong network", title: "Alumni",
    intro: "Stay connected with alumni chapters, events, engagement programmes and distinguished graduates of BIT Mesra.", image: "/media/gallery-1.png",
    groups: [
      { title: "Network", items: [
        { label: "Alumni Association", href: search("Alumni Association") }, { label: "Alumni Chapters", href: search("Alumni Chapters") }, { label: "Alumni Engagement", href: search("Alumni Engagement") },
        { label: "Alumni Events", href: search("Alumni Events") }, { label: "Distinguished Alumni", href: search("Distinguished Alumni") },
      ]},
    ]
  },
  {
    slug: "contact", eyebrow: "Reach BIT Mesra", title: "Contact & Directory",
    intro: "Addresses, official contact points and directories—organized for students, parents, visitors and collaborators.", image: "/media/campus-mesra.png",
    groups: [
      { title: "Contact information", items: [
        { label: "Address & Location Map", href: search("Address Location Map") }, { label: "Phone Numbers", href: search("Phone Numbers") }, { label: "Official Email IDs", href: search("Official Email IDs") },
      ]},
      { title: "Directories", items: [
        { label: "Faculty Directory", href: "/faculty" }, { label: "Telephone Directory", href: search("Telephone Directory") }, { label: "Staff Directory", href: search("Staff Directory") }, { label: "Directory", href: search("Directory") },
      ]},
    ]
  }
];

export const DEPARTMENTS = [
  "Architecture and Planning", "Bioengineering and Biotechnology", "Chemical Engineering", "Centre for Food Engineering and Technology", "Centre of Distance Education", "Chemistry", "Civil and Environmental Engineering", "Computer Science and Engineering", "Quantitative Economics and Data Science", "Electrical and Electronics Engineering", "Electronics and Communication Engineering", "Humanities and Social Sciences", "Management Studies", "Mathematics", "Mechanical Engineering", "Pharmaceutical Sciences and Technology", "Physics", "Production and Industrial Engineering", "Remote Sensing and Geoinformatics", "Space Engineering and Rocketry"
];

export const NOTICES = [
  { date: "15 Oct 2026", title: "Special Round Admission Notification / Internal Branch Sliding for M.Tech. Candidates", tag: "Admissions" },
  { date: "15 Sep 2026", title: "Students Induction Programme MO-2026", tag: "Student" },
  { date: "13 Aug 2026", title: "Ph.D. Admission Notification Spring 2026 — results and IRF selection list", tag: "PhD" },
  { date: "30 Jul 2026", title: "Special Round / Internal Branch Sliding for B.Tech. Candidates", tag: "Admissions" }
];

export const EVENTS = [
  { day: "11", mon: "DEC", title: "Workshop on Computational Oncology (WoCon-2026)", meta: "11–12 Dec 2026 · BIT Mesra, Ranchi" },
  { day: "17", mon: "DEC", title: "International Conference on Communication", meta: "17–18 Dec 2026" },
  { day: "07", mon: "JAN", title: "22nd IASSH Annual International Conference", meta: "7–9 Jan 2027" }
];

export const CAMPUSES = [
  { name: "Mesra", image: "/media/campus-mesra.png", href: "/content/groups-1", role: "Main residential campus · Ranchi" },
  { name: "Patna", image: "/media/campus-patna.png", href: "/content/groups-2", role: "Off-campus centre" },
  { name: "Jaipur", image: "/media/campus-jaipur.png", href: "/content/groups-3", role: "Off-campus centre" },
  { name: "Deoghar", image: "/media/campus-deoghar.png", href: "/content/groups-4", role: "Off-campus centre" },
  { name: "Noida", image: "/media/campus-noida.png", href: "/content/groups-5", role: "Off-campus centre" },
  { name: "Kolkata", image: "/media/campus-kolkata.png", href: "/content/groups-14", role: "Off-campus centre" }
];
