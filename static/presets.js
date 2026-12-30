// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

window.INDUSTRY_PRESETS = [
  {
    id: "tech",
    name: "Software, IT & Data",
    keywords: "software engineer backend frontend fullstack data ml ai devops cyber programmer it",
    layout: "jakes",
    summaryTag: "Projects, Technical Skills, Certifications",
    enabledSections: { summary: true, education: true, experience: true, projects: true, leadership: false, volunteering: false, awards: false, courses: true, skills: true },
    sectionOrder: ["summary", "experience", "projects", "education", "courses", "skills"],
    extraCustomSections: [],
    mockup: {
      fileName: "CV-Alex-Morgan-SWE",
      personal: { fullName: "Alex Morgan", headline: "Software Engineer | Backend & Distributed Systems", location: "Jakarta, Indonesia (Remote)", phone: "+62 811-0000-2048", email: "alex.morgan@example.com", linkedin: "linkedin.com/in/alexmorgan-dev", github: "github.com/alexmorgan-dev", portfolio: "alexmorgan.example.dev", photo: "", customFields: [] },
      summary: "Backend Software Engineer with experience designing high-throughput REST/gRPC APIs and relational database architectures using Go, Java, Python, and PostgreSQL.",
      education: [{ institution: "Pacific Tech University", degree: "B.Sc. in Computer Science", location: "Jakarta, Indonesia", period: "Aug 2021 - Jun 2025", details: ["GPA: 3.85 / 4.00", "Relevant Coursework: Data Structures & Algorithms, Database Systems, Operating Systems, Distributed Systems"], extraFields: [] }],
      experience: [{ role: "Backend Software Engineer", company: "Northstar Cloud Labs", location: "Jakarta, Indonesia", period: "Jul 2025 - Present", bullets: ["Architected payment settlement APIs in Go and PostgreSQL handling 10,000+ daily transactions at 99.98% uptime.", "Reduced p95 API latency by 46% through composite indexing and Redis read-through caching."], extraFields: [] }],
      projects: [{ name: "CloudLedger - Multi-Tenant Expense API", techStack: "Go, PostgreSQL, Redis, Docker", period: "Jan 2025 - Apr 2025", bullets: ["Implemented token-bucket rate limiting sustaining 2,500+ requests/sec under load tests."], extraFields: [] }],
      courses: [{ name: "Cloud Practitioner Essentials", provider: "Cloud Academy", year: "2026", extraFields: [] }],
      skills: [
        { category: "Programming Languages", items: "Go, Java, Python, TypeScript, SQL (PostgreSQL)" },
        { category: "Infrastructure & Tools", items: "Docker, Kubernetes, Redis, Git, GitHub Actions, Linux" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "finance",
    name: "Finance, Accounting & Consulting",
    keywords: "finance accounting audit tax consulting investment banking analyst fp&a akuntansi keuangan",
    layout: "harvard",
    summaryTag: "Education, Deal Experience, Licenses",
    enabledSections: { summary: true, education: true, experience: true, projects: false, leadership: true, volunteering: false, awards: true, courses: true, skills: true },
    sectionOrder: ["summary", "education", "experience", "cs_deals", "leadership", "awards", "courses", "skills"],
    extraCustomSections: [
      {
        id: "cs_deals",
        title: "Selected Deal & Advisory Experience",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "fb1", span: 12, label: "Mid-Market Logistics Acquisition Valuation", sublabel: "Buy-Side Advisory", metaRight: "2026", value: "Built 3-statement DCF and comparable multiples model for a USD 30M regional target.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Jordan-Lee-Finance",
      personal: { fullName: "Jordan Lee", headline: "Financial & Strategy Analyst", location: "Jakarta, Indonesia", phone: "+62 811-0000-3102", email: "jordan.lee@example.com", linkedin: "linkedin.com/in/jordanlee-fin", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Detail-oriented Finance Analyst experienced in 3-statement financial modeling, corporate valuation (DCF/Comps), and variance reporting across ASEAN markets.",
      education: [{ institution: "Metropolitan School of Economics", degree: "Bachelor of Economics (Finance & Accounting)", location: "Jakarta, Indonesia", period: "Aug 2021 - May 2025", details: ["GPA: 3.90 / 4.00 (Cum Laude)", "Relevant Coursework: Corporate Finance, Valuation, Financial Accounting, Econometrics"], extraFields: [] }],
      experience: [{ role: "Valuation Analyst", company: "Meridian Advisory Group", location: "Jakarta, Indonesia", period: "Jun 2025 - Present", bullets: ["Prepared quarterly FP&A variance reports and cash-flow forecasts for 8 enterprise portfolios.", "Automated financial ratio templates in Excel, reducing monthly reporting cycles by 30%."], extraFields: [] }],
      leadership: [{ organization: "University Capital Market Society", role: "Head of Equity Research", location: "Jakarta, Indonesia", period: "Jan 2024 - Dec 2024", bullets: ["Directed 15 student analysts publishing 10 sector equity coverage reports."], extraFields: [] }],
      awards: [{ title: "1st Place - National Equity Valuation Challenge", issuer: "Finance Society", year: "2025", extraFields: [] }],
      courses: [{ name: "Financial Modeling & Valuation Analyst (FMVA)", provider: "Finance Institute", year: "2025", extraFields: [] }],
      skills: [
        { category: "Finance & Modeling", items: "DCF, LBO, Comparable Analysis, IFRS/PSAK, Budgeting & Forecasting" },
        { category: "Tools", items: "Microsoft Excel (VBA/Power Query), SQL, Power BI, Python (Pandas)" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "engineering",
    name: "Engineering & Manufacturing",
    keywords: "engineering civil mechanical electrical chemical industrial manufacturing k3 hse teknik mesin sipil elektro kimia",
    layout: "classic",
    summaryTag: "Technical Projects, Safety & HSE Licenses",
    enabledSections: { summary: true, education: true, experience: true, projects: true, leadership: false, volunteering: false, awards: false, courses: true, skills: true },
    sectionOrder: ["summary", "experience", "projects", "cs_safety", "education", "courses", "skills"],
    extraCustomSections: [
      {
        id: "cs_safety",
        title: "Safety Standards & Technical Licenses",
        enabled: true,
        direction: "horizontal",
        gridPreset: "6|6",
        blocks: [
          { id: "eb1", span: 6, label: "HSE & Compliance", sublabel: "ISO 45001 / K3", metaRight: "Active", value: "Process Safety & Risk Assessment (HAZOP)", extraFields: [] },
          { id: "eb2", span: 6, label: "Lab & CAD Standards", sublabel: "Quality Assurance", metaRight: "Certified", value: "AutoCAD 2D/3D, Solid Modeling, SPC", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Taylor-Chen-Engineering",
      personal: { fullName: "Taylor Chen", headline: "Process & Manufacturing Engineer", location: "Bandung, Indonesia", phone: "+62 811-0000-4410", email: "taylor.chen@example.com", linkedin: "linkedin.com/in/taylorchen-eng", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Process Engineer specializing in continuous improvement, preventive maintenance, and plant safety compliance (K3/HSE) across high-volume manufacturing lines.",
      education: [{ institution: "Nusantara Institute of Technology", degree: "B.Eng. in Mechanical & Industrial Engineering", location: "Bandung, Indonesia", period: "Aug 2020 - Jul 2024", details: ["GPA: 3.74 / 4.00"], extraFields: [] }],
      experience: [{ role: "Junior Process Engineer", company: "Atlas Industrial Manufacturing", location: "Bekasi, Indonesia", period: "Aug 2024 - Present", bullets: ["Led line-balancing study across 3 assembly cells, lifting Overall Equipment Effectiveness (OEE) by 11%.", "Implemented preventive maintenance checklists reducing unplanned machine downtime by 22%."], extraFields: [] }],
      projects: [{ name: "Automated Energy Metering Retrofit", techStack: "PLC, AutoCAD, Excel SPC", period: "Feb 2025 - Jun 2025", bullets: ["Identified peak power losses across compressor units, saving 14% monthly plant energy cost."], extraFields: [] }],
      courses: [{ name: "Ahli K3 Umum (General Occupational Safety)", provider: "National Safety Board", year: "2025", extraFields: [] }],
      skills: [
        { category: "Engineering Tools", items: "AutoCAD, SolidWorks, MATLAB, Minitab, PLC Basics, ERP" },
        { category: "Methodologies", items: "Lean Manufacturing, Six Sigma, Root Cause Analysis, HAZOP, Kaizen" }
      ],
      languages: "Indonesian (Native), English (Upper-Intermediate)"
    }
  },
  {
    id: "healthcare",
    name: "Healthcare & Clinical",
    keywords: "healthcare medical doctor nurse pharmacist clinical dokter perawat farmasi kesehatan rumah sakit",
    layout: "classic",
    summaryTag: "Licenses (STR/SIP), Clinical Rotations",
    enabledSections: { summary: true, education: true, experience: true, projects: false, leadership: false, volunteering: true, awards: false, courses: true, skills: true },
    sectionOrder: ["summary", "cs_licenses", "experience", "cs_clinical", "education", "volunteering", "courses", "skills"],
    extraCustomSections: [
      {
        id: "cs_licenses",
        title: "Licenses & Registrations",
        enabled: true,
        direction: "horizontal",
        gridPreset: "6|6",
        blocks: [
          { id: "hb1", span: 6, label: "Active Practice License (STR)", sublabel: "National Health Council", metaRight: "Valid", value: "Registered Healthcare Professional", extraFields: [] },
          { id: "hb2", span: 6, label: "Basic Life Support (BLS / ACLS)", sublabel: "Emergency Response", metaRight: "2025", value: "Certified Clinical Life Support", extraFields: [] }
        ]
      },
      {
        id: "cs_clinical",
        title: "Clinical Rotations & Specializations",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "hc1", span: 12, label: "Internal Medicine & Emergency Care Rotation", sublabel: "Central Teaching Hospital", metaRight: "2024 - 2025", value: "Assisted patient triage, electronic health record (EHR) charting, and multidisciplinary care rounds.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Morgan-Rivera-Clinical",
      personal: { fullName: "Morgan Rivera", headline: "Clinical Pharmacist & Patient Care Specialist", location: "Yogyakarta, Indonesia", phone: "+62 811-0000-5190", email: "morgan.rivera@example.com", linkedin: "linkedin.com/in/morganrivera-med", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Licensed clinical healthcare practitioner focused on evidence-based patient care, medication safety protocols, and interdisciplinary hospital coordination.",
      education: [{ institution: "National Health Sciences University", degree: "Bachelor of Pharmacy & Pharmacist Profession (Apt.)", location: "Yogyakarta, Indonesia", period: "Aug 2020 - Jul 2025", details: ["GPA: 3.82 / 4.00"], extraFields: [] }],
      experience: [{ role: "Clinical Pharmacist", company: "Harapan General Hospital", location: "Yogyakarta, Indonesia", period: "Aug 2025 - Present", bullets: ["Reviewed 90+ daily inpatient prescriptions for drug interactions and dosing accuracy.", "Reduced medication dispensing turnaround time by 19% through EHR workflow standardization."], extraFields: [] }],
      volunteering: [{ organization: "Community Health Outreach", role: "Health Screening Volunteer", location: "Yogyakarta, Indonesia", period: "May 2025", bullets: ["Provided preventive health counseling to 180+ rural residents."], extraFields: [] }],
      courses: [{ name: "Good Clinical Practice (GCP)", provider: "Medical Training Center", year: "2025", extraFields: [] }],
      skills: [
        { category: "Clinical Competencies", items: "Medication Therapy Management, Triage Support, Patient Safety, EHR Systems, Sterile Compounding" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "academia",
    name: "Academia, Research & Science",
    keywords: "academic research scientist lecturer scholar s2 s3 dosen peneliti riset laboratorium publikasi",
    layout: "harvard",
    summaryTag: "Publications, Research & Teaching Experience",
    enabledSections: { summary: true, education: true, experience: false, projects: false, leadership: false, volunteering: false, awards: true, courses: false, skills: true },
    sectionOrder: ["summary", "education", "cs_research", "cs_publications", "cs_teaching", "awards", "skills"],
    extraCustomSections: [
      {
        id: "cs_research",
        title: "Research Experience",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "ab1", span: 12, label: "Undergraduate Research Assistant - Applied Materials Lab", sublabel: "Department of Science", metaRight: "Jan 2025 - Present", value: "Conducted spectroscopy experiments and statistical modeling for polymer degradation studies.\nCo-authored technical lab protocols adopted by 12 junior researchers.", extraFields: [] }
        ]
      },
      {
        id: "cs_publications",
        title: "Publications & Conferences",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "ap1", span: 12, label: "Predictive Modeling of Energy Efficiency in Distributed Systems", sublabel: "National Science Symposium (First Author)", metaRight: "Nov 2025", value: "Presented empirical findings across 4 benchmark datasets.", extraFields: [{ label: "DOI", value: "10.1000/symposium.2025.042" }] }
        ]
      },
      {
        id: "cs_teaching",
        title: "Teaching & Lab Assistance",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "at1", span: 12, label: "Laboratory Teaching Assistant", sublabel: "Quantitative Methods Course", metaRight: "Aug 2024 - Dec 2025", value: "Guided 80+ students through weekly lab sessions and graded practical reports.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Casey-Patel-Research",
      personal: { fullName: "Casey Patel", headline: "Research Assistant | Data & Applied Sciences", location: "Bandung, Indonesia", phone: "+62 811-0000-6321", email: "casey.patel@example.com", linkedin: "linkedin.com/in/caseypatel-res", github: "github.com/caseypatel-lab", portfolio: "", photo: "", customFields: [{ label: "ORCID", value: "0000-0002-1825-0097" }] },
      summary: "Research-driven science graduate specializing in quantitative analysis, experimental design, and reproducible statistical modeling.",
      education: [{ institution: "Central Science University", degree: "B.Sc. in Applied Science & Statistics", location: "Bandung, Indonesia", period: "Aug 2021 - Jun 2025", details: ["GPA: 3.92 / 4.00 (Summa Cum Laude)", "Thesis: Statistical Anomaly Detection in Environmental Sensor Networks"], extraFields: [] }],
      awards: [{ title: "Best Student Paper Award", issuer: "National Science Symposium", year: "2025", extraFields: [] }],
      skills: [
        { category: "Research & Analysis", items: "R, Python (SciPy, Pandas), SPSS, LaTeX, Experimental Design, Literature Review" }
      ],
      languages: "Indonesian (Native), English (IELTS 8.0)"
    }
  },
  {
    id: "product_creative",
    name: "Product, Marketing & Creative",
    keywords: "product manager marketing growth ui ux designer creative brand content seo sosial media desain",
    layout: "hybrid",
    summaryTag: "Core Competencies, Campaign Highlights (4|4|4), Portfolio",
    enabledSections: { summary: true, education: true, experience: true, projects: true, leadership: false, volunteering: false, awards: false, courses: true, skills: true },
    sectionOrder: ["summary", "skills", "cs_campaigns", "experience", "projects", "education", "courses"],
    extraCustomSections: [
      {
        id: "cs_campaigns",
        title: "Key Impact & Campaign Highlights",
        enabled: true,
        direction: "horizontal",
        gridPreset: "4|4|4",
        blocks: [
          { id: "pb1", span: 4, label: "+34% Conversion", sublabel: "Onboarding Redesign", metaRight: "Q3 2025", value: "A/B tested 4 signup flows across 18,000 monthly users.", extraFields: [] },
          { id: "pb2", span: 4, label: "2.4x Organic Traffic", sublabel: "SEO & Content Funnel", metaRight: "2025", value: "Scaled high-intent landing pages from 12K to 29K visits/mo.", extraFields: [] },
          { id: "pb3", span: 4, label: "4.8 / 5 CSAT", sublabel: "User Research", metaRight: "40+ Interviews", value: "Translated customer discovery into quarterly roadmap.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Riley-Kurnia-Product",
      personal: { fullName: "Riley Kurnia", headline: "Product & Growth Manager | B2B SaaS", location: "Jakarta, Indonesia", phone: "+62 811-0000-7422", email: "riley.kurnia@example.com", linkedin: "linkedin.com/in/rileykurnia-pm", github: "", portfolio: "rileykurnia.example.design", photo: "", customFields: [] },
      summary: "Data-driven Product & Growth Manager bridging customer discovery, UX collaboration, and funnel experimentation to accelerate SaaS acquisition and retention.",
      education: [{ institution: "Nusantara Business University", degree: "Bachelor of Management (Digital Business)", location: "Jakarta, Indonesia", period: "Aug 2019 - Jul 2023", details: ["GPA: 3.79 / 4.00"], extraFields: [] }],
      experience: [{ role: "Product Manager", company: "Horizon SaaS Platform", location: "Jakarta, Indonesia", period: "Jan 2024 - Present", bullets: ["Owned self-serve activation squad (1 designer, 4 engineers), lifting 30-day retention by 18%.", "Authored PRDs and prioritized quarterly backlogs aligned with ARR growth targets."], extraFields: [] }],
      projects: [{ name: "Pricing Tier Experimentation Framework", techStack: "Mixpanel, SQL, Figma", period: "Aug 2025 - Nov 2025", bullets: ["Validated annual plan packaging that raised average revenue per account by 15%."], extraFields: [] }],
      courses: [{ name: "Product Analytics Certification", provider: "Product Academy", year: "2025", extraFields: [] }],
      skills: [
        { category: "Product & Growth", items: "Product Roadmapping, PRD, A/B Testing, Funnel Analytics, Go-to-Market, User Research" },
        { category: "Tools", items: "Figma, SQL, Mixpanel, GA4, Jira, Notion" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "business_ops",
    name: "Business, Operations & HR",
    keywords: "business operations supply chain logistics hr human resources sales account manager bisnis operasional sdm",
    layout: "classic",
    summaryTag: "Work Experience, KPI Highlights, Certifications",
    enabledSections: { summary: true, education: true, experience: true, projects: false, leadership: false, volunteering: false, awards: true, courses: true, skills: true },
    sectionOrder: ["summary", "experience", "cs_kpis", "education", "courses", "awards", "skills"],
    extraCustomSections: [
      {
        id: "cs_kpis",
        title: "Operational Achievements",
        enabled: true,
        direction: "horizontal",
        gridPreset: "4|4|4",
        blocks: [
          { id: "ob1", span: 4, label: "18% Cost Savings", sublabel: "Vendor Negotiation", metaRight: "Annual", value: "Renegotiated 3PL logistics contracts across 4 hubs.", extraFields: [] },
          { id: "ob2", span: 4, label: "98.7% On-Time SLA", sublabel: "Process Redesign", metaRight: "KPI", value: "Reduced order fulfillment cycle from 36h to 18h.", extraFields: [] },
          { id: "ob3", span: 4, label: "14 hrs/wk Saved", sublabel: "Reporting Automation", metaRight: "BI", value: "Built automated SQL & spreadsheet KPI trackers.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Sam-Wijaya-Operations",
      personal: { fullName: "Sam Wijaya", headline: "Business Operations & Supply Chain Specialist", location: "Jakarta, Indonesia", phone: "+62 811-0000-8812", email: "sam.wijaya@example.com", linkedin: "linkedin.com/in/samwijaya-ops", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Operations specialist with 4+ years scaling fulfillment workflows, vendor partnerships, and KPI reporting across fast-growing commercial teams.",
      education: [{ institution: "National University of Commerce", degree: "Bachelor of Industrial Management", location: "Jakarta, Indonesia", period: "Aug 2018 - Jul 2022", details: ["GPA: 3.76 / 4.00"], extraFields: [] }],
      experience: [{ role: "Operations Specialist", company: "Pacific Commerce Group", location: "Jakarta, Indonesia", period: "Sep 2022 - Present", bullets: ["Standardized SOPs across 4 regional distribution centers serving 1,200+ retail partners.", "Managed cross-functional inventory forecasting reducing stockouts by 24%."], extraFields: [] }],
      awards: [{ title: "Operational Excellence Award", issuer: "Pacific Commerce Group", year: "2025", extraFields: [] }],
      courses: [{ name: "Lean Six Sigma Green Belt", provider: "Quality Institute", year: "2024", extraFields: [] }],
      skills: [
        { category: "Operations & Management", items: "SOP Design, Supply Chain Planning, Vendor Management, Budgeting, HR Coordination" },
        { category: "Tools", items: "Microsoft Excel (Power Query), SQL, Tableau, ERP Systems, Jira" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "legal",
    name: "Legal & Compliance",
    keywords: "legal lawyer corporate law paralegal compliance regulatory hukum advokat notaris",
    layout: "harvard",
    summaryTag: "Bar Admissions, Representative Matters",
    enabledSections: { summary: true, education: true, experience: true, projects: false, leadership: false, volunteering: false, awards: false, courses: true, skills: true },
    sectionOrder: ["summary", "education", "cs_bar", "experience", "cs_matters", "courses", "skills"],
    extraCustomSections: [
      {
        id: "cs_bar",
        title: "Bar Admissions & Licenses",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "lb1", span: 12, label: "Advocate License (PERADI) - Passed Bar Exam (UPA)", sublabel: "Indonesian Advocates Association", metaRight: "2025", value: "Eligible for corporate legal advisory and commercial dispute representation.", extraFields: [] }
        ]
      },
      {
        id: "cs_matters",
        title: "Representative Matters",
        enabled: true,
        direction: "vertical",
        gridPreset: "12",
        blocks: [
          { id: "lm1", span: 12, label: "Cross-Border SaaS Commercial Contracts & Data Privacy Review", sublabel: "Corporate Advisory", metaRight: "2025 - 2026", value: "Drafted and reviewed 35+ MSAs, NDAs, and PDP Law compliance policies for technology clients.", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Drew-Santosa-Legal",
      personal: { fullName: "Drew Santosa", headline: "Corporate Legal & Compliance Associate", location: "Jakarta, Indonesia", phone: "+62 811-0000-9145", email: "drew.santosa@example.com", linkedin: "linkedin.com/in/drewsantosa-law", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Corporate Legal Associate focused on commercial contract drafting, regulatory compliance, and personal data protection governance.",
      education: [{ institution: "Faculty of Law, Metropolitan University", degree: "Bachelor of Laws (S.H.), Business Law Concentration", location: "Jakarta, Indonesia", period: "Aug 2020 - Jul 2024", details: ["GPA: 3.84 / 4.00 (Cum Laude)"], extraFields: [] }],
      experience: [{ role: "Junior Legal Associate", company: "Vanguard Legal Partners", location: "Jakarta, Indonesia", period: "Sep 2024 - Present", bullets: ["Conducted legal due diligence for 4 corporate financing and M&A transactions.", "Prepared regulatory compliance memos on Indonesia Personal Data Protection (UU PDP) readiness."], extraFields: [] }],
      courses: [{ name: "PKPA (Special Education for Advocate Profession)", provider: "Law Professional Center", year: "2024", extraFields: [] }],
      skills: [
        { category: "Legal Competencies", items: "Contract Drafting, Legal Due Diligence, Corporate Governance, UU PDP Compliance, Legal Research" }
      ],
      languages: "Indonesian (Native), English (Legal & Business Fluent)"
    }
  },
  {
    id: "education",
    name: "Education & Teaching",
    keywords: "education teacher tutor lecturer curriculum edtech guru pengajar pendidikan",
    layout: "id_photo",
    summaryTag: "Teaching Credentials, Curriculum & Workshops",
    enabledSections: { summary: true, education: true, experience: true, projects: false, leadership: false, volunteering: true, awards: true, courses: true, skills: true },
    sectionOrder: ["cs_creds", "experience", "education", "volunteering", "awards", "courses", "skills"],
    extraCustomSections: [
      {
        id: "cs_creds",
        title: "Teaching Credentials & Certifications",
        enabled: true,
        direction: "horizontal",
        gridPreset: "6|6",
        blocks: [
          { id: "tb1", span: 6, label: "Educator Certification (PPG)", sublabel: "Ministry of Education", metaRight: "Active", value: "Certified Secondary Mathematics & STEM Educator", extraFields: [] },
          { id: "tb2", span: 6, label: "Instructional Design", sublabel: "Digital Learning", metaRight: "2025", value: "LMS Administration & Interactive Assessment", extraFields: [] }
        ]
      }
    ],
    mockup: {
      fileName: "CV-Jamie-Putri-Education",
      personal: { fullName: "Jamie Putri", headline: "STEM Educator & Curriculum Designer", location: "Semarang, Indonesia", phone: "+62 811-0000-6610", email: "jamie.putri@example.com", linkedin: "linkedin.com/in/jamieputri-edu", github: "", portfolio: "", photo: "", customFields: [] },
      summary: "Dedicated educator with 4+ years designing student-centered STEM curricula, interactive classroom assessments, and blended digital learning modules.",
      education: [{ institution: "State University of Education", degree: "Bachelor of Education (S.Pd.), Mathematics Education", location: "Semarang, Indonesia", period: "Aug 2018 - Jul 2022", details: ["GPA: 3.86 / 4.00"], extraFields: [] }],
      experience: [{ role: "Mathematics Teacher & Curriculum Coordinator", company: "Cendekia High School", location: "Semarang, Indonesia", period: "Aug 2022 - Present", bullets: ["Taught 150+ high school students per semester, raising national exam readiness scores by 16%.", "Developed modular digital worksheets and rubric assessments adopted across 6 classrooms."], extraFields: [] }],
      volunteering: [{ organization: "Weekend Literacy & STEM Club", role: "Lead Mentor", location: "Semarang, Indonesia", period: "Jan 2024 - Present", bullets: ["Hosted free monthly problem-solving bootcamps for 60+ local students."], extraFields: [] }],
      awards: [{ title: "Innovative Teacher Recognition", issuer: "Regional Education Office", year: "2025", extraFields: [] }],
      courses: [{ name: "Blended Learning & Curriculum Design", provider: "Teacher Training Institute", year: "2024", extraFields: [] }],
      skills: [
        { category: "Teaching & Tools", items: "Curriculum Design, Classroom Management, Learning Management Systems, Assessment Design, Public Speaking" }
      ],
      languages: "Indonesian (Native), English (Fluent)"
    }
  },
  {
    id: "student",
    name: "Fresh Graduate / Mahasiswa & Magang",
    keywords: "mahasiswa student fresh graduate intern magang bumn cpns entry level tanpa pengalaman kerja",
    layout: "harvard",
    summaryTag: "Education Top, Projects, Organizations (Work Experience OFF)",
    enabledSections: { summary: true, education: true, experience: false, projects: true, leadership: true, volunteering: true, awards: true, courses: true, skills: true },
    sectionOrder: ["summary", "education", "projects", "leadership", "volunteering", "awards", "courses", "skills"],
    extraCustomSections: [],
    mockup: {
      fileName: "CV-Robin-Aulia-Mahasiswa",
      personal: { fullName: "Robin Aulia", headline: "Undergraduate Student | Internship Candidate", location: "Bandung, Indonesia", phone: "+62 811-0000-1099", email: "robin.aulia@example.com", linkedin: "linkedin.com/in/robinaulia", github: "github.com/robinaulia", portfolio: "", photo: "", customFields: [] },
      summary: "Active 6th-semester undergraduate with strong analytical foundations, hands-on academic project delivery, and student organization leadership experience.",
      education: [{ institution: "Pacific Tech University", degree: "Bachelor of Information Systems - Expected Graduation: Aug 2027", location: "Bandung, Indonesia", period: "Aug 2023 - Present", details: ["Current GPA: 3.81 / 4.00", "Relevant Coursework: Data Structures & Algorithms, Database Systems, Web Programming, Project Management"], extraFields: [] }],
      projects: [{ name: "Campus Event Portal", techStack: "Python, PostgreSQL, React", period: "Sep 2025 - Dec 2025", bullets: ["Built event registration and QR check-in web platform supporting 800+ student attendees."], extraFields: [] }],
      leadership: [{ organization: "Student Technology Association", role: "Head of Workshop Division", location: "Bandung, Indonesia", period: "Jan 2025 - Dec 2025", bullets: ["Organized 4 hands-on technical bootcamps attended by 200+ undergraduate students."], extraFields: [] }],
      volunteering: [{ organization: "Community Digital Literacy Program", role: "Documentation & Operations Volunteer", location: "Bandung, Indonesia", period: "Jul 2025 - Aug 2025", bullets: ["Designed training handouts, certificates, and event recaps for 60+ local SME owners."], extraFields: [] }],
      awards: [{ title: "2nd Place - National Student Innovation Challenge", issuer: "Higher Education Council", year: "2025", extraFields: [] }],
      courses: [{ name: "SQL & Relational Database Foundations", provider: "Open Learning Academy", year: "2025", extraFields: [] }],
      skills: [
        { category: "Technical Skills", items: "Python, SQL (PostgreSQL), JavaScript, Git, Microsoft Excel, Figma" }
      ],
      languages: "Indonesian (Native), English (Upper-Intermediate)"
    }
  }
];
