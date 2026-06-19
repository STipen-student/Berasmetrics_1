import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import admin from "firebase-admin";

// Initialize Firebase Admin
try {
  admin.initializeApp(); 
} catch (e) {
  console.log("Firebase admin initialization skipped or failed:", e);
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API route for evaluating answers
app.post("/api/evaluate", async (req, res) => {
  try {
    const { jawabanMahasiswa, kunciJawaban, studiKasus } = req.body;
    
    if (!jawabanMahasiswa || !kunciJawaban) {
      res.status(400).json({ error: "Missing jawaban atau kunciJawaban" });
      return;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Anda adalah asisten dosen untuk mata kuliah Pemodelan Matematika.
Tugas Anda adalah membandingkan Jawaban Mahasiswa dengan Kunci Jawaban.
Kasus/Soal: "${studiKasus || 'Evaluasi umum'}"
Kunci Jawaban: "${kunciJawaban}"
Jawaban Mahasiswa: "${jawabanMahasiswa}"

Berikan penilaian berupa format JSON dengan dua key:
1. "skor": angka 0 hingga 100 yang merepresentasikan tingkat kemiripan atau kebenaran konsep.
2. "umpanBalik": penjelasan singkat dan suportif mengenai apa yang sudah benar dan apa yang perlu diperbaiki.
Kembalikan HANYA format JSON yang valid. Jangan gunakan backtick markdown \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const responseText = response.text || "{}";
    const cleanJsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let result = { skor: 0, umpanBalik: "Gagal mengevaluasi." };
    try {
      result = JSON.parse(cleanJsonString);
    } catch(e) {
      console.error("JSON parse error:", e, responseText);
      // Fallback fallback
      result = { skor: 50, umpanBalik: "Umpan balik tidak bisa diurai dengan format yg benar." };
    }

    res.json(result);
  } catch (error) {
    console.error("Evaluation error:", error);
    res.status(500).json({ error: "Gagal memproses penilaian asesmen." });
  }
});

app.post("/api/generate-case", async (req, res) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Anda adalah asisten dosen untuk mata kuliah Pemodelan Matematika.
Buatkan satu buah soal studi kasus baru yang unik dan bervariasi bergantung situasi (misal musim kemarau, banjir, panen raya, hari raya, dsb) tentang pemodelan perubahan harga beras dengan persamaan diferensial dP/dt = k(Qd - Qs).
Berikan juga kunci jawabannya secara komprehensif.

Berikan output HANYA dalam format JSON dengan dua key:
1. "studiKasus": String yang berisi teks narasi studi kasus/soalnya (jangan sebutkan nilai Qd dan Qs secara angkanya jika tidak perlu, atau gunakan angka bervariasi).
2. "kunciJawaban": String yang berisi kunci jawaban analisis dari soal tersebut.

Kembalikan HANYA format JSON yang valid. Jangan gunakan backtick markdown \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const responseText = response.text || "{}";
    const cleanJsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let result;
    try {
      result = JSON.parse(cleanJsonString);
    } catch(e) {
      console.error("JSON parse error:", e, responseText);
      // Fallback
      result = { 
        studiKasus: "Terjadi kemarau panjang yang menyebabkan kegagalan panen di berbagai daerah penghasil beras utama. Berdasarkan persamaan dP/dt = k(Qd - Qs), apa yang akan terjadi pada harga beras?", 
        kunciJawaban: "Karena kegagalan panen, pasokan (Qs) turun drastis sementara permintaan (Qd) relatif stabil. Akibatnya nilai (Qd - Qs) menjadi positif. Dengan k > 0, maka dP/dt akan bernilai positif yang menandakan harga beras akan mengalami kenaikan."
      };
    }

    res.json(result);
  } catch (error) {
    console.error("Generate case error:", error);
    res.status(500).json({ error: "Gagal membuat studi kasus studi kasus baru." });
  }
});

app.post("/api/generate-game", async (req, res) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Anda adalah game master untuk permainan edukasi mahasiswa S2 Matematika tentang pemodelan matematika laju perubahan harga beras (dP/dt = k(Qd - Qs)).
Buatkan satu soal isian singkat yang unik (bisa berupa teori, contoh kasus hitungan sederhana, atau konsep).
Jawabannya harus singkat (satu/beberapa kata atau satu kalimat pendek).
Berikan juga 3 tingkat petunjuk (hint):
1. Hint Kecil (Petunjuk samar)
2. Hint Sedang (Petunjuk cukup jelas)
3. Hint Besar (Hampir memberikan jawaban secara langsung)

Berikan output HANYA dalam format JSON dengan key:
"pertanyaan": string,
"jawaban": string,
"hintKecil": string,
"hintSedang": string,
"hintBesar": string

Pastikan JSON valid tanpa backtick markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const responseText = response.text || "{}";
    const cleanJsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let result;
    try {
      result = JSON.parse(cleanJsonString);
    } catch(e) {
      console.error("JSON parse error:", e, responseText);
      result = { 
        pertanyaan: "Dalam persamaan dP/dt = k(Qd - Qs), apa arti variabel k?", 
        jawaban: "Konstanta proporsionalitas reaktivitas pasar",
        hintKecil: "Huruf awalan K",
        hintSedang: "Ada hubungannya dengan proporsional",
        hintBesar: "Konstanta proporsionalitas..."
      };
    }

    res.json(result);
  } catch (error) {
    console.error("Generate game case error:", error);
    res.status(500).json({ error: "Gagal membuat pertanyaan baru." });
  }
});

// API route for Chatbot
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages) {
      res.status(400).json({ error: "Missing messages" });
      return;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const systemPrompt = `Anda adalah asisten chatbot cerdas untuk mahasiswa S2 Pendidikan Matematika UNS. 
Topik Anda DIBATASI ketat pada persamaan diferensial untuk pemodelan laju perubahan harga beras (dP/dt = k(Qd - Qs)).
Jangan menjawab pertanyaan di luar topik ini. Jawab dengan singkat dan jelas.`;

    const formattedMessages = messages.map((m: any) => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedMessages,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Gagal memproses obrolan." });
  }
});


async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
