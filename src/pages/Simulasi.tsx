import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Simulasi() {
  const [qPermintaan, setQPermintaan] = useState<number>(127.191); // Ton/hari (Qd)
  const [qPasokan, setQPasokan] = useState<number>(370); // Ton/hari (Qs)
  
  const [hargaAwal, setHargaAwal] = useState<number>(14250); // Rata-rata 13k - 15.5k
  const [k, setK] = useState<number>(0.5);
  const [dataGrafik, setDataGrafik] = useState<any[]>([]);

  useEffect(() => {
    // Generate data 30 hari ke depan
    const dataBaru = [];
    let hargaSaatIni = hargaAwal;

    for (let hari = 0; hari <= 30; hari++) {
      // dP = k * (Qd - Qs) * dt (dt = 1 hari)
      const perubahanHarga = k * (qPermintaan - qPasokan);
      
      dataBaru.push({
        hari: hari,
        harga: Math.max(0, hargaSaatIni) // Harga batas bawah 0
      });
      
      hargaSaatIni += perubahanHarga;
    }
    
    setDataGrafik(dataBaru);
  }, [k, hargaAwal, qPermintaan, qPasokan]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-6 md:p-8 flex flex-col h-full gap-4">
          <div className="mb-4">
            <div className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold rounded mb-1 tracking-wider">STUDI KASUS: KOTA SOLO</div>
            <h2 className="text-2xl font-bold text-slate-800 leading-tight">Simulasi Interaktif Laju Perubahan Harga Beras</h2>
            <p className="text-sm text-slate-600 max-w-2xl mt-1">Eksplorasi pengaruh parameter sistem terhadap proyeksi laju harga beras selama 30 hari ke depan.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 space-y-6 flex flex-col">
              <div className="space-y-6 pt-4 border-slate-100">
                {/* Permintaan (Qd) */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Permintaan (Qd) <span className="normal-case font-normal text-[10px]">ton/hr</span></label>
                    <input 
                      type="number" 
                      value={qPermintaan}
                      onChange={(e) => setQPermintaan(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-sm border border-slate-300 rounded text-right font-mono font-bold text-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <input 
                    type="range" 
                    min="0" max="1000" step="1" 
                    value={qPermintaan} 
                    onChange={(e) => setQPermintaan(Number(e.target.value))} 
                    className="w-full accent-blue-700"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase mt-1">
                    <span>0</span>
                    <span>1000</span>
                  </div>
                </div>

                {/* Pasokan (Qs) */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Pasokan (Qs) <span className="normal-case font-normal text-[10px]">ton/hr</span></label>
                    <input 
                      type="number" 
                      value={qPasokan}
                      onChange={(e) => setQPasokan(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-sm border border-slate-300 rounded text-right font-mono font-bold text-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <input 
                    type="range" 
                    min="0" max="1000" step="1" 
                    value={qPasokan} 
                    onChange={(e) => setQPasokan(Number(e.target.value))} 
                    className="w-full accent-blue-700"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase mt-1">
                    <span>0</span>
                    <span>1000</span>
                  </div>
                </div>

                {/* Harga Awal (P0) */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Harga Awal (P₀)</label>
                    <input 
                      type="number" 
                      value={hargaAwal}
                      onChange={(e) => setHargaAwal(Number(e.target.value))}
                      className="w-28 px-2 py-1 text-sm border border-slate-300 rounded text-right font-mono font-bold text-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <input 
                    type="range" 
                    min="10000" max="20000" step="500" 
                    value={hargaAwal} 
                    onChange={(e) => setHargaAwal(Number(e.target.value))} 
                    className="w-full accent-blue-700"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase mt-1">
                    <span>10k</span>
                    <span>20k</span>
                  </div>
                </div>

                {/* Konstanta k */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Konstanta k</label>
                    <input 
                      type="number" 
                      value={k}
                      onChange={(e) => setK(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-sm border border-slate-300 rounded text-right font-mono font-bold text-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <input 
                    type="range" 
                    min="-5" max="5" step="0.1" 
                    value={k} 
                    onChange={(e) => setK(Number(e.target.value))} 
                    className="w-full accent-blue-700"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase mt-1">
                    <span>-5.0</span>
                    <span>5.0</span>
                  </div>
                </div>
                
                <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm w-full">
                  <p className="text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Laju (dP/dt)</p>
                  <p className="text-2xl font-bold text-blue-900">{(k * (qPermintaan - qPasokan)).toFixed(2)} <span className="text-[10px] text-slate-400 font-normal tracking-normal lowercase">rp / hari</span></p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col h-[500px]">
              <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm p-4 text-xs relative flex flex-col">
                <div className="p-2 bg-slate-50 border border-slate-100 rounded text-center w-fit mb-4">
                  <code className="text-sm font-bold text-blue-700 italic">dP/dt = k(Qd - Qs)</code>
                </div>
                <div className="flex-1 min-h-0 w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dataGrafik} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="hari" 
                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickLine={false}
                      />
                      <YAxis 
                        domain={['auto', 'auto']}
                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => `${value / 1000}k`}
                      />
                      <Tooltip 
                        formatter={(value: any) => [`Rp ${Number(value).toLocaleString('id-ID')}`, 'Harga']}
                        labelFormatter={(label) => `Hari ke-${label}`}
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="harga" 
                        name="Proyeksi Harga (P)" 
                        stroke="#1E3A8A" 
                        strokeWidth={3}
                        dot={{ r: 0 }}
                        activeDot={{ r: 5, fill: '#F59E0B', stroke: '#fff', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Kalkulator k */}
          <div className="mt-8 border-t border-slate-200 pt-8">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Kalkulator Konstanta Reaktivitas Pasar (k)</h3>
            <p className="text-sm text-slate-600 mb-6 max-w-2xl">Hitung nilai konstanta reaktivitas pasar (k) berdasarkan data observasi historis perubahan harga terhadap waktu, permintaan, dan pasokan.</p>
            
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Perubahan Harga (ΔP)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">Rp</span>
                      <input type="number" id="calc-dp" className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Cth: -500" />
                    </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Lama Waktu (Δt)</label>
                    <div className="relative">
                      <input type="number" id="calc-dt" className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Cth: 5" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold uppercase">Hari</span>
                    </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Permintaan (Qd)</label>
                    <div className="relative">
                      <input type="number" id="calc-qd" className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Cth: 127" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold uppercase">Ton</span>
                    </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Pasokan (Qs)</label>
                    <div className="relative">
                      <input type="number" id="calc-qs" className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Cth: 370" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold uppercase">Ton</span>
                    </div>
                 </div>
               </div>
               
               <div className="flex items-center justify-between bg-white px-6 py-4 rounded-lg border border-blue-200">
                  <div className="flex flex-col">
                     <span className="text-xs font-bold text-slate-400 uppercase mb-1">Hasil Perhitungan k</span>
                     <div className="flex items-center gap-3">
                        <code className="text-blue-700 font-bold bg-blue-50 px-2 py-1 rounded">k = (ΔP / Δt) / (Qd - Qs)</code>
                     </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                     <button 
                       onClick={() => {
                          const dp = Number((document.getElementById('calc-dp') as HTMLInputElement).value);
                          const dt = Number((document.getElementById('calc-dt') as HTMLInputElement).value);
                          const qd = Number((document.getElementById('calc-qd') as HTMLInputElement).value);
                          const qs = Number((document.getElementById('calc-qs') as HTMLInputElement).value);
                          const resultElement = document.getElementById('calc-result');
                          
                          if (dt === 0 || (qd - qs) === 0) {
                             if(resultElement) resultElement.innerText = '0.0000';
                             return;
                          }
                          
                          const kVal = (dp / dt) / (qd - qs);
                          if(resultElement) resultElement.innerText = kVal.toFixed(4);
                       }}
                       className="bg-blue-900 text-white font-bold px-6 py-2 rounded shadow-sm hover:bg-blue-800 text-sm uppercase tracking-wider transition-colors">
                       Hitung k
                     </button>
                     <div className="flex flex-col items-end min-w-[120px]">
                        <span id="calc-result" className="text-2xl font-bold text-blue-900">0.0000</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
