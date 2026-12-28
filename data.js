// Edit the URLs when the public profiles and repositories are ready.
// Empty URLs keep the demo accounts local.
const profiles = {
  GitHub: { handle: "@Luncyna", url: "https://github.com/Luncyna" },
  LinkedIn: { handle: "Luncyna", url: "https://www.linkedin.com/in/Luncyna" },
};
const pick = (en, id) => (language === "id" ? id : en);
const projects = [
  {
    name: "Focus Room",
    year: 2026,
    slug: "focus",
    github: "",
    kind: ["Featured project", "Proyek unggulan"],
    intro: [
      "One quiet countdown for the gap between two lectures.",
      "Satu pewaktu sederhana untuk belajar di sela kuliah.",
    ],
    problem: [
      "Checking the time on a phone can turn a short break into a long distraction.",
      "Melihat jam di HP sering berujung membuka aplikasi lain saat belajar.",
    ],
    process: [
      "I put the remaining time in the center and kept just two controls. The timer calculates the difference from a deadline, so switching tabs won’t slow it down.",
      "Saya menempatkan sisa waktu di tengah dengan dua tombol. Waktu dihitung dari selisih terhadap batas akhir agar tetap akurat saat berpindah tab.",
    ],
    result: [
      "Start, pause or reset a 25-minute session. Next I’d test shorter sessions with classmates.",
      "Sesi 25 menit bisa dimulai, dijeda, dan diulang. Berikutnya saya ingin menguji sesi pendek bersama teman sekelas.",
    ],
    tech: "HTML · CSS · JavaScript · Date API",
  },
  {
    name: "Binary Lab",
    year: 2026,
    slug: "binary",
    github: "",
    kind: ["Number systems", "Sistem bilangan"],
    intro: [
      "Check a binary conversion as you type.",
      "Periksa hasil konversi biner sambil mengetik.",
    ],
    problem: [
      "When I practice converting numbers on paper, I want to check each answer quickly.",
      "Saat berlatih konversi di kertas, saya ingin memeriksa tiap jawaban dengan cepat.",
    ],
    process: [
      "I kept the input and output side by side in the same view. I validate digits before converting with BigInt to avoid rounding large integers.",
      "Saya menampilkan masukan dan hasil di satu layar. Saya memvalidasi digit sebelum konversi dengan BigInt agar bilangan besar tidak dibulatkan.",
    ],
    result: [
      "The converter accepts up to 24 digits and flags invalid input immediately.",
      "Konverter menerima hingga 24 digit dan segera menandai masukan yang tidak valid.",
    ],
    tech: "HTML · CSS · JavaScript · BigInt",
  },
  {
    name: "Quick Maths",
    year: 2026,
    slug: "quiz",
    github: "",
    kind: ["Mental math", "Hitung cepat"],
    intro: [
      "Short multiplication drills with instant feedback.",
      "Latihan perkalian singkat dengan umpan balik langsung.",
    ],
    problem: [
      "Restarting a quiz after every mistake interrupts practice.",
      "Mengulang kuis dari awal setiap kali salah mengganggu ritme belajar.",
    ],
    process: [
      "I kept the current question after a wrong answer and moved focus back to the input after a correct one. Pressing Enter submits the form.",
      "Saya mempertahankan soal ketika jawaban salah dan mengembalikan fokus ke kolom isian setelah jawaban benar. Tekan Enter untuk mengirim jawaban.",
    ],
    result: [
      "Practice factors from 1 to 12 at your own pace, with a running count of correct answers.",
      "Berlatih perkalian 1 sampai 12 sesuai ritme sendiri sambil melihat jumlah jawaban benar.",
    ],
    tech: "HTML · CSS · JavaScript · Forms",
  },
];
