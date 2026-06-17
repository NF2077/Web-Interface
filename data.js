const characterData = {
  name: "ZACK",
  job: "SHADOW MONARCH",
  title: "THE NEOPHYTE",
  level: 1,
  statPoints: 0,
  daysCompleted: 0,
  profileImage: "character.png",
  pin: "2077",
  onboardingDone: false,
  history: [],
  activeSkills: [], // Format: [{ skillIndex, subIndex }] — null subIndex = parent skill
  stats: [
    { id: "str", label: "STRENGTH", value: 10 },
    { id: "agi", label: "AGILITY", value: 10 },
    { id: "int", label: "INTELLIGENCE", value: 10 },
    { id: "vit", label: "VITALITY", value: 10 }
  ],
  skills: [
    { name: "Observation", level: 1, desc: "Ketajaman indera terhadap realitas.", subSkills: [
        { name: "People Reading", level: 1, desc: "Konsep: Pesan tersirat. Implementasi: Two-second delay." },
        { name: "Pattern Recognition", level: 1, desc: "Konsep: Benang merah. Implementasi: Daily review 10 menit." },
        { name: "Environmental Awareness", level: 1, desc: "Konsep: Spatial Intelligence. Implementasi: Amati 3 detail unik di lokasi baru." },
        { name: "Micro-Expression Decoding", level: 1, desc: "Konsep: Emosi asli. Implementasi: Latih identifikasi raut wajah di video tanpa suara." },
        { name: "Contextual Empathy", level: 1, desc: "Konsep: Perspektif lawan. Implementasi: Role-play mental sebagai lawan." },
        { name: "Intuition Calibration", level: 1, desc: "Konsep: Gut feeling. Implementasi: Catat firasat, bandingkan dengan realitas 24 jam kemudian." },
        { name: "Threat Assessment", level: 1, desc: "Konsep: Analisis risiko fisik/sosial. Implementasi: Tentukan 'exit strategy' di setiap ruangan." }
    ]},
    { name: "Social Influence", level: 1, desc: "Dominasi dalam interaksi.", subSkills: [
        { name: "Narrative Control", level: 1, desc: "Konsep: Bingkai fakta. Implementasi: Teknik Highlight & Dim." },
        { name: "Persuasion Architecture", level: 1, desc: "Konsep: Struktur argumen. Implementasi: Premis-Bukti-Kesimpulan." },
        { name: "Conflict Resolution", level: 1, desc: "Konsep: Netralisir. Implementasi: Fokus 'Kita vs Masalah'." },
        { name: "Public Speaking", level: 1, desc: "Konsep: Retorika. Implementasi: Latihan bicara 3 menit tanpa kata 'ehm'." },
        { name: "Negotiation Dynamics", level: 1, desc: "Konsep: Win-win. Implementasi: Teknik Anchoring dalam penawaran." },
        { name: "Charismatic Presence", level: 1, desc: "Konsep: Energi. Implementasi: Postur terbuka dan kontak mata 60%." }
    ]},
    { name: "Strategy & Planning", level: 1, desc: "Arsitek masa depan.", subSkills: [
        { name: "Strategic Thinking", level: 1, desc: "Konsep: Backward planning. Implementasi: Tarik mundur target ke langkah hari ini." },
        { name: "Risk Mitigation", level: 1, desc: "Konsep: Pre-Mortem. Implementasi: List 3 skenario kegagalan." },
        { name: "Game Theory Application", level: 1, desc: "Konsep: Analisis pilihan. Implementasi: Pertimbangkan langkah lawan sebelum bergerak." },
        { name: "Resource Scheduling", level: 1, desc: "Konsep: Alokasi waktu. Implementasi: Time-blocking 4 jam deep work." },
        { name: "Scenario Planning", level: 1, desc: "Konsep: Antisipasi. Implementasi: Buat skema 'Best, Worst, Likely Case'." },
        { name: "Agile Pivot", level: 1, desc: "Konsep: Adaptasi. Implementasi: Jika 2x gagal, segera rombak metodologi." },
        { name: "Strategic Patience", level: 1, desc: "Konsep: Timing. Implementasi: Tunggu konfirmasi data sebelum eksekusi." },
        { name: "Backtracking Analysis", level: 1, desc: "Konsep: Evaluasi. Implementasi: Audit mingguan terhadap bottleneck." }
    ]},
    { name: "Execution Flow", level: 1, desc: "Mesin produktivitas.", subSkills: [
        { name: "Deep Work Protocol", level: 1, desc: "Konsep: Fokus total. Implementasi: 90 menit tanpa notifikasi." },
        { name: "Batch Processing", level: 1, desc: "Konsep: Efisiensi. Implementasi: Kumpulkan tugas sejenis." },
        { name: "Flow State Trigger", level: 1, desc: "Konsep: Akses fokus. Implementasi: Ritual 5 menit sebelum kerja." },
        { name: "Priority Matrix", level: 1, desc: "Konsep: Eisenhower. Implementasi: Filter Urgensi & Penting." },
        { name: "Output Minimization", level: 1, desc: "Konsep: Pareto principle. Implementasi: Fokus pada 20% tugas yang memberi 80% hasil." }
    ]},
    { name: "Technical Mastery", level: 1, desc: "Penguasaan alat & sistem.", subSkills: [
        { name: "Technical Troubleshooting", level: 1, desc: "Konsep: Diagnosa logis. Implementasi: Divide & Conquer." },
        { name: "Active Documentation", level: 1, desc: "Konsep: Knowledge mgmt. Implementasi: Commented code ('Why')." },
        { name: "Automation Logic", level: 1, desc: "Konsep: Efisiensi. Implementasi: Automasi tugas repetitif." },
        { name: "Security Hardening", level: 1, desc: "Konsep: Proteksi. Implementasi: Audit password & enkripsi." },
        { name: "System Architecture", level: 1, desc: "Konsep: Struktur. Implementasi: Desain modular untuk fleksibilitas." },
        { name: "Platform Agnosticism", level: 1, desc: "Konsep: Fundamental. Implementasi: Belajar konsep dasar, bukan tool." },
        { name: "Data Visualization", level: 1, desc: "Konsep: Insight. Implementasi: Ubah data mentah ke grafik." },
        { name: "API/Tool Integration", level: 1, desc: "Konsep: Sinergi sistem. Implementasi: Hubungkan dua alat berbeda." },
        { name: "Version Control", level: 1, desc: "Konsep: Safety. Implementasi: Selalu backup sebelum update." }
    ]},
    { name: "Financial & Resource Dominion", level: 1, desc: "Manajemen aset.", subSkills: [
        { name: "Budgeting Precision", level: 1, desc: "Konsep: Arus kas. Implementasi: Tracking setiap pengeluaran 100%." },
        { name: "Asset Allocation", level: 1, desc: "Konsep: Pertumbuhan. Implementasi: Rule of 70/20/10." },
        { name: "Revenue Stream Diversification", level: 1, desc: "Konsep: Stabilitas. Implementasi: Bangun minimal 2 sumber income." },
        { name: "Tax Optimization", level: 1, desc: "Konsep: Efisiensi hukum. Implementasi: Pahami regulasi pajak." },
        { name: "Risk/Reward Ratio", level: 1, desc: "Konsep: Spekulasi. Implementasi: Jangan ambil risiko tanpa data." },
        { name: "Inventory Management", level: 1, desc: "Konsep: Efisiensi fisik. Implementasi: Minimalisir stok barang tak terpakai." }
    ]},
    { name: "Creative Output Sovereignty", level: 1, desc: "Manifestasi ide.", subSkills: [
        { name: "Rapid Prototyping", level: 1, desc: "Konsep: Validasi. Implementasi: Buat versi kasar dalam 24 jam." },
        { name: "Narrative Arc", level: 1, desc: "Konsep: Storytelling. Implementasi: Hero's journey dalam presentasi." },
        { name: "Visual Thinking", level: 1, desc: "Konsep: Konseptualisasi. Implementasi: Mind mapping ide." },
        { name: "Aesthetic Curation", level: 1, desc: "Konsep: Branding. Implementasi: Konsistensi gaya visual." },
        { name: "Feedback Loop Management", level: 1, desc: "Konsep: Iterasi. Implementasi: Cari kritik paling jujur." }
    ]},
    { name: "Authority & Governance", level: 1, desc: "Pengelolaan pengaruh.", subSkills: [
        { name: "Influence Dynamics", level: 1, desc: "Konsep: Kepemimpinan. Implementasi: Leading by example." },
        { name: "Team Synergy", level: 1, desc: "Konsep: Kolaborasi. Implementasi: Pemetaan kekuatan anggota." },
        { name: "Feedback Loops", level: 1, desc: "Konsep: Evaluasi. Implementasi: Kritik pedas tiap selesai project." },
        { name: "Vision Projection", level: 1, desc: "Konsep: Masa depan. Implementasi: Komunikasi 'Why' bukan 'What'." },
        { name: "Crisis Command", level: 1, desc: "Konsep: Emergency. Implementasi: Fokus 100% pada pemulihan sistem inti." }
    ]}
  ]
};

// Daftar karakter avatar yang bisa dipilih lewat Admin Panel > CHANGE CHARACTER
const availableCharacters = [
  { id: "character1", file: "character1.png", label: "AVATAR 01" },
  { id: "character2", file: "character2.png", label: "AVATAR 02" },
  { id: "character3", file: "character3.png", label: "AVATAR 03" }
];

const questData = {
  completed: false,
  penaltyActive: false,
  lastActiveDate: "", // Penjejak Waktu Riil untuk sinkronisasi anti-bug
  tasks: [
    { name: "Push-up", target: 100, current: 0, unit: "x", baseTarget: 100 },
    { name: "Sit-up", target: 100, current: 0, unit: "x", baseTarget: 100 },
    { name: "Squat", target: 100, current: 0, unit: "x", baseTarget: 100 },
    { name: "Run", target: 10, current: 0, unit: "km", baseTarget: 10 }
  ]
};