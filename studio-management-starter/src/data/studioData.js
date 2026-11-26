export const studio = { name: "Şampiyon Boks Salonu" };

export const rooms = [
  { name: "Ring A", lessons: ["Başlangıç Boks", "Kick Boks"] },
  { name: "Ring B", lessons: ["İleri Seviye Boks", "Sparring"] },
  { name: "Antrenman Alanı", lessons: ["Kondisyon", "Kum Torbası"] }
];

export const members = [
  "Ada", "Can", "Ela", "Mina",
  "Ali", "Ege", "Su", "Arda",
  "Nil", "Lara", "Mert", "Ekin", "Selin", "Kerem"
];

export const trainers = ["Ece", "Deniz", "Mert", "İpek"];

export const sessions = [
  {
    id: 1, time: "17.00", lesson: "Başlangıç Boks",
    room: "Ring A", trainer: "Ece"
  },
  {
    id: 2, time: "18.00", lesson: "Kondisyon",
    room: "Antrenman Alanı", trainer: "İpek"
  },
  {
    id: 3, time: "19.00", lesson: "Sparring",
    room: "Ring B", trainer: "Deniz"
  },
  {
    id: 4, time: "20.00", lesson: "Kick Boks",
    room: "Ring A", trainer: "Mert"
  }
];
