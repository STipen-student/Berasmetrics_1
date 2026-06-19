import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { AssessmentResult } from '../types';
import { CheckCircle, AlertCircle, RefreshCw, Loader2, Sparkles } from 'lucide-react';

export default function Asesmen() {
  const { currentUser } = useAuth();
  const [jawaban, setJawaban] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<AssessmentResult[]>([]);
  const [error, setError] = useState('');
  
  const [studiKasus, setStudiKasus] = useState<string>('');
  const [kunciJawabanData, setKunciJawabanData] = useState<string>('');
  const [loadingKasus, setLoadingKasus] = useState<boolean>(true);

  // Kunci jawaban fallback (static)
  const defaultStudiKasus = "Gagal memuat kasus baru. Dalam minggu ini, terjadi panen raya di area penyangga Kota Solo yang menyebabkan kuantitas pasokan (Qs) harian meroket tajam melebihi rata-rata permintaan (Qd). Berdasarkan pemahaman Anda mengenai persamaan pemodelan diferensial dP/dt = k(Qd - Qs), apa yang secara matematis akan terjadi pada proyeksi harga beras (P), dan bagaimana peran konstanta (k) jika pasar sangat reaktif?";
  const defaultKunciJawabanText = "Berdasarkan model dP/dt = k(Qd - Qs), mengingat pasokan lokal (Qs) jauh melebihi rata-rata permintaan (Qd), nilai (Qd - Qs) menjadi sangat negatif. Hal ini mengakibatkan dP/dt bernilai negatif tajam, yang secara matematis memproyeksikan terjadinya deflasi atau penurunan harga beras yang drastis. Tingkat reaktivitas pasar yang tinggi (k > 1) akan semakin mempercepat laju penurunan harga tersebut.";

  useEffect(() => {
    if (currentUser) {
      loadHistory();
      generateNewCase();
    }
  }, [currentUser]);

  const generateNewCase = async () => {
    try {
      setLoadingKasus(true);
      setError('');
      
      const res = await fetch('/api/generate-case', {
        method: 'POST'
      });
      
      if (!res.ok) throw new Error("Gagal generate kasus dari server");
      
      const data = await res.json();
      setStudiKasus(data.studiKasus || defaultStudiKasus);
      setKunciJawabanData(data.kunciJawaban || defaultKunciJawabanText);
    } catch (err: any) {
      console.error(err);
      setStudiKasus(defaultStudiKasus);
      setKunciJawabanData(defaultKunciJawabanText);
    } finally {
      setLoadingKasus(false);
    }
  };

  const loadHistory = async () => {
    try {
      const q = query(
        collection(db, "assessments"), 
        where("userId", "==", currentUser!.uid)
      );
      const querySnapshot = await getDocs(q);
      const data: AssessmentResult[] = [];
      querySnapshot.forEach((doc) => {
         data.push({ id: doc.id, ...doc.data() } as AssessmentResult);
      });
      // Sort in memory since we may not have a composite index created yet
      data.sort((a, b) => b.timestamp - a.timestamp);
      setHistory(data);
    } catch (err) {
       console.error("Gagal memuat riwayat", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jawaban.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jawabanMahasiswa: jawaban,
          kunciJawaban: kunciJawabanData,
          studiKasus: studiKasus
        })
      });

      if (!res.ok) {
        throw new Error("Respon server gagal: " + res.statusText);
      }

      const evalData = await res.json();
      
      // Simpan ke Firestore
      const docData: AssessmentResult = {
         userId: currentUser!.uid,
         studiKasus: studiKasus,
         jawabanMahasiswa: jawaban,
         kunciJawaban: kunciJawabanData,
         nilaiSimilaritas: evalData.skor,
         umpanBalikAI: evalData.umpanBalik,
         timestamp: Date.now()
      };

      const { addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, "assessments"), docData);

      setJawaban('');
      loadHistory();
      
      // Regenerate case for the next round
      generateNewCase();
    } catch (err: any) {
       setError("Terjadi kesalahan saat menilai ujian: " + err.message);
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Kolom Soal dan Input */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit flex flex-col">
          <div className="p-6 md:p-8 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Evaluasi (Case Method)</h2>
              <button 
                onClick={generateNewCase}
                disabled={loadingKasus || loading}
                title="Regenerate Kasus Baru"
                className="p-2 bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 disabled:opacity-50 transition-colors"
               >
                 <Sparkles className="w-4 h-4" />
              </button>
            </div>
            
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 min-h-[140px] flex flex-col justify-center relative">
              <h3 className="text-sm font-bold text-slate-800 mb-2">Studi Kasus AI</h3>
              {loadingKasus ? (
                <div className="flex flex-col items-center justify-center flex-1 gap-2 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                  <span className="text-xs font-medium">Merancang kasus studi dengan AI...</span>
                </div>
              ) : (
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {studiKasus}
                </p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 border border-red-200 p-4 rounded-lg text-xs flex items-center shadow-sm font-medium">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Jawaban Analisis Anda</label>
              <textarea
                className="w-full text-sm border border-slate-200 bg-slate-50 rounded-lg p-4 min-h-[160px] focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
                placeholder="Ketik jawaban Anda di sini..."
                value={jawaban}
                onChange={(e) => setJawaban(e.target.value)}
                disabled={loading || loadingKasus}
              />
              <button
                type="submit"
                disabled={loading || !jawaban.trim() || loadingKasus}
                className="w-full bg-blue-900 text-white font-bold text-sm py-3 px-4 rounded hover:bg-blue-800 disabled:opacity-50 flex justify-center items-center transition-colors shadow-sm"
              >
                {loading ? (
                  <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> MENILAI JAWABAN AI...</>
                ) : (
                  'KIRIM & CEK NILAI AI'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Kolom Riwayat Evaluasi AI */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-2">Riwayat Penilaian AI</h3>
          {history.length === 0 ? (
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-8 text-center text-sm text-slate-500">
              Belum ada jawaban yang dikirimkan.
            </div>
          ) : (
             history.map((item, idx) => (
                <div key={item.id || idx} className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col">
                  <div className="bg-slate-50 border-b border-slate-200 p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">#{history.length - idx} • {new Date(item.timestamp).toLocaleString('id-ID')}</span>
                      <span className={`font-bold text-[10px] uppercase tracking-wider px-2 py-1 rounded border ${item.nilaiSimilaritas >= 70 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                        Skor AI: {item.nilaiSimilaritas}/100
                      </span>
                    </div>
                    {item.studiKasus && (
                      <p className="text-xs text-slate-700 leading-relaxed font-medium line-clamp-3">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 block mb-1">Kasus:</span>
                        {item.studiKasus}
                      </p>
                    )}
                  </div>
                  
                  <div className="p-4 space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Jawaban Anda</p>
                      <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-100 leading-relaxed italic">
                        "{item.jawabanMahasiswa}"
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 mb-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Umpan Balik AI</p>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.umpanBalikAI}
                      </p>
                    </div>
                  </div>
                </div>
             ))
          )}
        </div>

      </div>
    </div>
  );
}
