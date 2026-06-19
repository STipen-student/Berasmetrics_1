import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Dices, Users, RefreshCw, Loader2, Lightbulb, Clock } from 'lucide-react';


export default function Permainan() {
  const { currentUser, userProfile } = useAuth();
  const [gameState, setGameState] = useState<any>(null);
  const [roomId, setRoomId] = useState('');
  const [loading, setLoading] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  // Sesi Pertanyaan
  const [question, setQuestion] = useState<any>(null);
  const [answer, setAnswer] = useState('');
  const [msg, setMsg] = useState('');
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [fetchingQ, setFetchingQ] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState?.status === 'playing' && gameState?.startTime) {
       timer = setInterval(() => {
          const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
          const remain = 300 - elapsed;
          
          if (remain <= 0) {
             setTimeLeft(0);
             clearInterval(timer);
             // Timeout the game
             if (roomId) {
               updateDoc(doc(db, 'games', roomId), {
                 status: 'finished',
                 winner: 'timeout'
               }).catch(e => console.error(e));
             }
          } else {
             setTimeLeft(remain);
          }
       }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState?.status, gameState?.startTime, roomId]);

  useEffect(() => {
    if (!roomId) return;
    
    const unsub = onSnapshot(doc(db, 'games', roomId), (doc) => {
       if (doc.exists()) {
           setGameState(doc.data());
       } else {
           setGameState(null);
           setRoomId('');
       }
    });

    return () => unsub();
  }, [roomId]);

  const createRoom = async () => {
    setLoading(true);
    try {
      const roomRef = await addDoc(collection(db, 'games'), {
        status: 'waiting',
        player1: {
          uid: currentUser!.uid,
          name: userProfile?.nama || "Pemain 1",
          posisi: 0,
        },
        player2: null,
        turn: currentUser!.uid,
        winner: null
      });
      setRoomId(roomRef.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!joinCode) return;
    setLoading(true);
    try {
       const roomRef = doc(db, 'games', joinCode);
       await updateDoc(roomRef, {
         status: 'playing',
         startTime: Date.now(),
         player2: {
           uid: currentUser!.uid,
           name: userProfile?.nama || "Pemain 2",
           posisi: 0,
         }
       });
       setRoomId(joinCode);
    } catch (err) {
       console.error("Gagal gabung", err);
       alert("Kode ruangan tidak valid atau penuh");
    } finally {
       setLoading(false);
    }
  };

  const handleMulaiLempar = async () => {
    setFetchingQ(true);
    setMsg('');
    setAnswer('');
    setHintLevel(0);
    
    try {
      const res = await fetch('/api/generate-game', { method: 'POST' });
      if (!res.ok) throw new Error("Gagal mengambil soal");
      const data = await res.json();
      setQuestion(data);
    } catch (e) {
      console.error(e);
      setQuestion({
        pertanyaan: "Tejadi kesalahan jaringan. Apa arti Qd?",
        jawaban: "Permintaan",
        hintKecil: "Huruf awal P",
        hintSedang: "Lawan dari pasokan",
        hintBesar: "Permintaan"
      });
    } finally {
      setFetchingQ(false);
    }
  };

  const handleJawab = async () => {
     if (!question) return;

     // Pemeriksaan jawaban sederhana
     const isValid = answer.toLowerCase().includes(question.jawaban.toLowerCase()) || 
                     question.jawaban.toLowerCase().includes(answer.toLowerCase());
     
     if (isValid && answer.trim().length > 0) {
        setMsg("Jawaban Benar! Mengocok dadu...");
        setTimeout(() => processDadu(), 1500);
     } else {
        setMsg("Jawaban Salah! Giliran Anda hangus.");
        setTimeout(() => pindahGiliran(0), 1500);
     }
  };

  const processDadu = async () => {
     const langkah = Math.floor(Math.random() * 6) + 1;
     pindahGiliran(langkah);
  };

  const pindahGiliran = async (langkah: number) => {
     if (!gameState) return;
     const isPlayer1 = gameState.player1.uid === currentUser!.uid;
     const amIPlayer1 = isPlayer1;

     let myNewPos = amIPlayer1 ? gameState.player1.posisi + langkah : gameState.player2.posisi + langkah;
     if (myNewPos >= 20) myNewPos = 20; // 20 kotak menang

     const nextTurn = amIPlayer1 ? gameState.player2.uid : gameState.player1.uid;
     let winner = null;
     if (myNewPos === 20) {
        winner = currentUser!.uid;
     }

     const updates: any = {
        turn: nextTurn,
        winner: winner
     };

     if (amIPlayer1) {
        updates['player1.posisi'] = myNewPos;
     } else {
        updates['player2.posisi'] = myNewPos;
     }

     if (winner) updates.status = 'finished';

     setQuestion(null);
     setHintLevel(0);
     setMsg('');

     try {
       await updateDoc(doc(db, 'games', roomId), updates);
     } catch (err) {
       console.error(err);
     }
  };

  if (!roomId) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-bold text-center text-slate-800 mb-6 uppercase tracking-wider">Kuis Live Edukatif</h2>
         <div className="space-y-6">
           <button onClick={createRoom} disabled={loading} className="w-full bg-blue-900 text-white font-bold py-3 rounded hover:bg-blue-800 disabled:opacity-50 flex justify-center items-center transition-colors uppercase tracking-wider text-xs">
             <Dices className="w-4 h-4 mr-2" /> BUAT RUANGAN BARU
           </button>
           <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink-0 mx-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest">ATAU</span>
              <div className="flex-grow border-t border-slate-200"></div>
           </div>
           <div className="flex space-x-2">
             <input type="text" placeholder="KODE RUANGAN" className="flex-1 px-4 py-2 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-center font-mono font-bold tracking-widest text-slate-800" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
             <button onClick={joinRoom} disabled={loading || !joinCode} className="px-6 py-2 bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded hover:bg-slate-700 disabled:opacity-50 transition-colors">GABUNG</button>
           </div>
         </div>
      </div>
    );
  }

  const isMyTurn = gameState?.turn === currentUser?.uid && gameState.status === 'playing';

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 border-b-4 border-b-blue-800 mb-6 flex justify-between items-center">
        <div>
           <h2 className="text-xl font-bold text-slate-800">Room: <span className="font-mono text-blue-700">{roomId}</span></h2>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Berikan kode ini ke teman Anda</p>
        </div>
        <div className="flex items-center space-x-4">
           {gameState?.status === 'playing' && timeLeft !== null && (
             <div className="flex items-center px-3 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-700 uppercase tracking-wider">
               <Clock className="w-3 h-3 mr-2 text-slate-500" />
               {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
             </div>
           )}
           <span className={`flex items-center px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${gameState?.status === 'waiting' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
             {gameState?.status === 'waiting' ? 'Menunggu Lawan...' : gameState?.status === 'playing' ? 'Sedang Bermain' : 'Kuis Selesai'}
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
           {/* Arena Kuis */}
           <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 h-64 flex flex-col justify-center items-center relative overflow-hidden">
               {/* Jalur Papan Visualisasi Sederhana */}
               <div className="flex w-full px-4 justify-between relative mt-8">
                 <div className="absolute top-1/2 left-0 right-0 h-2 bg-slate-100 border border-slate-200 -translate-y-1/2 rounded-full"></div>
                 {/* Player 1 avatar */}
                 <div className="absolute top-1/2 -translate-y-1/2 transition-all duration-1000 z-10" style={{ left: `${(gameState?.player1?.posisi || 0) * 5}%`}}>
                    <div className="w-10 h-10 bg-blue-900 border-2 border-white rounded-full flex items-center justify-center text-white font-bold shadow-sm mb-8 ml-2">P1</div>
                 </div>
                 {/* Player 2 avatar */}
                 {gameState?.player2 && (
                   <div className="absolute top-1/2 -translate-y-1/2 transition-all duration-1000 z-10" style={{ left: `${(gameState?.player2?.posisi || 0) * 5}%`}}>
                      <div className="w-10 h-10 bg-rose-700 border-2 border-white rounded-full flex items-center justify-center text-white font-bold shadow-sm mt-8 ml-2">P2</div>
                   </div>
                 )}
                 <div className="absolute right-0 top-1/2 -translate-y-1/2 px-3 py-1 bg-amber-500 font-bold text-white text-[10px] uppercase tracking-wider rounded shadow-sm border-2 border-white z-0">FINISH</div>
               </div>
               <div className="mt-16 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center w-full">LINTASAN (KOTAK 0 - 20)</div>
           </div>

           {/* Feedback Interaksi */}
           <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6">
              {gameState?.status === 'waiting' && (
                <div className="text-center text-sm font-bold text-slate-400 uppercase tracking-widest py-4 flex flex-col items-center">
                   <Users className="w-8 h-8 mb-2 opacity-50" />
                   Silakan tunggu pemain 2 masuk menggunakan kode room...
                </div>
              )}
              {gameState?.status === 'finished' && (
                <div className="text-center py-4">
                  <h3 className="text-xl font-bold text-amber-500 mb-2 uppercase tracking-wider">Kuis Selesai!</h3>
                  <p className="text-sm font-bold text-slate-800">
                    {gameState.winner === 'timeout' 
                      ? "Waktu Habis! Pemenang Seri" 
                      : <>Pemenang: <span className="font-bold text-blue-900">{gameState.winner === gameState.player1.uid ? gameState.player1.name : gameState.player2.name}</span></>
                    }
                  </p>
                </div>
              )}
              {gameState?.status === 'playing' && (
                <div className="text-center py-4">
                  {isMyTurn ? (
                    <div>
                      <h3 className="text-sm font-bold items-center uppercase tracking-wider text-blue-800 mb-4 inline-flex">
                         <RefreshCw className="animate-spin w-4 h-4 mr-2" />
                         Giliran Anda!
                      </h3>
                      {!question ? (
                        <div>
                          <p className="text-xs text-slate-600 mb-4 leading-relaxed">Jawab pertanyaan pemodelan matematika dengan benar untuk mengocok dadu.</p>
                          <button onClick={handleMulaiLempar} disabled={fetchingQ} className="bg-blue-900 text-white px-6 py-2 rounded text-xs font-bold hover:bg-blue-800 shadow-sm shrink-0 transition-colors uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center">
                            {fetchingQ ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Dices className="w-4 h-4 mr-2" />}
                            {fetchingQ ? "Meracik Soal..." : "Tampilkan Pertanyaan"}
                          </button>
                        </div>
                      ) : (
                        <div className="text-left bg-slate-50 p-4 border border-slate-200 rounded-lg inline-block max-w-[32rem] mx-auto w-full">
                          <p className="text-sm font-bold text-slate-800 mb-3">{question.pertanyaan}</p>
                          <input type="text" className="w-full text-xs px-3 py-2 border border-slate-200 rounded mb-3 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Jawaban Anda..." value={answer} onChange={e => setAnswer(e.target.value)} />
                          <button onClick={handleJawab} className="w-full bg-blue-900 text-white rounded py-2 font-bold text-xs hover:bg-blue-800 transition-colors uppercase tracking-wider mb-4">Buktikan!</button>
                          
                          {/* Power Ups */}
                          <div className="pt-3 border-t border-slate-200">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2 flex items-center"><Lightbulb className="w-3 h-3 mr-1" /> Power-Up Bantuan (Pilih Salah Satu)</p>
                            <div className="flex gap-2">
                               <button disabled={hintLevel > 0} onClick={() => setHintLevel(1)} className="flex-1 py-1 px-2 border border-blue-200 bg-blue-50 text-blue-700 text-[10px] font-bold rounded uppercase hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Kecil</button>
                               <button disabled={hintLevel > 0} onClick={() => setHintLevel(2)} className="flex-1 py-1 px-2 border border-amber-200 bg-amber-50 text-amber-700 text-[10px] font-bold rounded uppercase hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Sedang</button>
                               <button disabled={hintLevel > 0} onClick={() => setHintLevel(3)} className="flex-1 py-1 px-2 border border-rose-200 bg-rose-50 text-rose-700 text-[10px] font-bold rounded uppercase hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Besar</button>
                            </div>
                            {hintLevel === 1 && <div className="mt-2 text-xs text-blue-700 italic border-l-2 border-blue-400 pl-2">"{question.hintKecil}"</div>}
                            {hintLevel === 2 && <div className="mt-2 text-xs text-amber-700 italic border-l-2 border-amber-400 pl-2">"{question.hintSedang}"</div>}
                            {hintLevel === 3 && <div className="mt-2 text-xs text-rose-700 italic border-l-2 border-rose-400 pl-2">"{question.hintBesar}"</div>}
                          </div>

                          {msg && <p className={`mt-3 text-[10px] uppercase font-bold tracking-wider ${msg.includes('Benar') ? 'text-green-600' : 'text-red-600'}`}>{msg}</p>}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">Menunggu giliran lawan...</div>
                  )}
                </div>
              )}
           </div>
        </div>

        {/* Info Pemain */}
        <div className="space-y-4">
           <div className={`bg-white shadow-sm border ${gameState?.turn === gameState?.player1?.uid ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200'} rounded-xl p-5`}>
             <div className="flex items-center space-x-3 mb-2">
               <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-800 font-bold">P1</div>
               <div>
                  <p className="text-sm font-bold text-slate-800">{gameState?.player1?.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pemain Utama</p>
               </div>
             </div>
             <p className="text-xs text-slate-600 ml-13">Posisi Lintas: <span className="font-mono font-bold text-blue-900">{gameState?.player1?.posisi || 0}</span></p>
           </div>

           {gameState?.player2 ? (
             <div className={`bg-white shadow-sm border ${gameState?.turn === gameState?.player2?.uid ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-200'} rounded-xl p-5`}>
               <div className="flex items-center space-x-3 mb-2">
                 <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center text-rose-800 font-bold">P2</div>
                 <div>
                    <p className="text-sm font-bold text-slate-800">{gameState?.player2?.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lawan</p>
                 </div>
               </div>
               <p className="text-xs text-slate-600 ml-13">Posisi Lintas: <span className="font-mono font-bold text-rose-900">{gameState?.player2?.posisi || 0}</span></p>
             </div>
           ) : (
             <div className="bg-slate-50 border border-slate-200 border-dashed rounded-xl p-5 flex items-center justify-center h-24 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               Pemain 2 Kosong
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
