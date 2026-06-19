export interface UserProfile {
  uid: string;
  nama: string;
  nim: string;
  role: string;
  createdAt: number;
}

export interface AssessmentResult {
  id?: string;
  userId: string;
  studiKasus?: string;
  jawabanMahasiswa: string;
  kunciJawaban: string;
  nilaiSimilaritas: number;
  umpanBalikAI: string;
  timestamp: any;
}
