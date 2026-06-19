import React from 'react';
import { BookOpen, FileText, Download } from 'lucide-react';

export default function Materi() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
      {/* Profil Mata Kuliah */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center gap-2">
           <BookOpen className="w-5 h-5 text-blue-800" />
           <h2 className="text-xl font-bold text-slate-800">
             Profil Mata Kuliah
           </h2>
        </div>
          
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50">
          <div className="md:col-span-2 space-y-4">
            <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
               <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mata Kuliah</h3>
               <p className="text-sm font-bold text-slate-800 leading-tight">PEMODELAN MATEMATIKA (2 SKS)</p>
               <p className="text-xs text-slate-500 mt-1">Dosen Pengampu: Dr. Rubono Setiawan, S.Si., M.Sc.</p>
            </div>

            <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Deskripsi Mata Kuliah</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dalam mata kuliah ini dipelajari prinsip dasar pemodelan matematika mulai dari formulasi sampai representasi. Penerapan konsep analisis, aljabar, geometri, dan statistika dalam membangun model matematis yang dapat digunakan untuk menyelesaikan berbagai permasalahan sains, teknik, ekonomi, pendidikan, serta melakukan analisis menggunakan simulasi komputasi.
              </p>
            </div>

            <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Capaian Pembelajaran (CPMK)</h3>
              <ol className="list-decimal list-inside text-sm text-slate-600 space-y-2 leading-relaxed">
                <li>Memahami dan menjelaskan prinsip dasar pemodelan matematika, termasuk identifikasi variabel, formulasi model, dan interpretasi solusi.</li>
                <li>Menerapkan konsep analisis, aljabar, geometri, dan statistika dalam membangun model matematis.</li>
                <li>Mengkaji dan mengembangkan model matematika untuk meningkatkan efektivitas pembelajaran matematika dengan pendekatan lintas disiplin.</li>
                <li>Mengolah dan menganalisis hasil simulasi model matematika dengan pendekatan berbasis teknologi.</li>
              </ol>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col items-start h-fit shadow-sm">
             <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-3">Dokumen Kuliah</h3>
             <div className="flex flex-col w-full gap-2">
               <a 
                  href="/RPS-Pemodelan.pdf" download="RPS-Pemodelan.pdf"
                  className="flex items-center gap-2 p-2 bg-slate-50 rounded text-xs font-bold hover:bg-slate-100 border border-slate-200 w-full hover:border-blue-300 transition-colors">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span className="text-slate-700">FILE RPS</span>
               </a>
               <a 
                  href="/Modul-Belajar.pdf" download="Modul-Belajar.pdf"
                  className="flex items-center gap-2 p-2 bg-slate-50 rounded text-xs font-bold hover:bg-slate-100 border border-slate-200 w-full hover:border-blue-300 transition-colors">
                  <Download className="w-4 h-4 text-blue-600" />
                  <span className="text-slate-700">MODUL BELAJAR DASAR</span>
               </a>
             </div>
          </div>
        </div>
      </div>

      {/* Materi Interaktif Pemodelan Beras */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-800" />
          <h2 className="text-xl font-bold text-slate-800">Model Matematika Laju Harga Beras</h2>
        </div>
        <div className="p-6 bg-white prose max-w-none text-slate-700">
          <p className="text-sm">
            Perubahan harga komoditas utama, seperti beras, sangat dipengaruhi oleh keseimbangan antara tingkat ketersediaan (pasokan) dan jumlah yang dibutuhkan masyarakat (permintaan). Kita dapat memodelkan fenomena ini ke dalam persamaan diferensial sederhana.
          </p>
          <div className="bg-slate-50 py-4 px-4 rounded-lg border border-slate-200 my-4 flex items-center justify-center">
             <code className="text-base md:text-lg font-bold text-blue-700 italic">
               dP/dt = k(Q<sub>d</sub> - Q<sub>s</sub>)
             </code>
          </div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 mt-4">Penjelasan Variabel:</p>
          <ul className="space-y-3 mb-4 list-none pl-0">
            <li className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded shadow-sm">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-700 rounded font-bold">P</span>
              <div>
                <strong className="text-sm text-slate-800">Harga beras</strong><br/>
                <span className="text-xs text-slate-500">Nilai ekonomi beras pada waktu tertentu.</span>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded shadow-sm">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-emerald-100 text-emerald-700 rounded font-bold">t</span>
              <div>
                <strong className="text-sm text-slate-800">Waktu (hari)</strong><br/>
                <span className="text-xs text-slate-500">Variabel independen yang menunjukkan laju perubahan harian.</span>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded shadow-sm">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-purple-100 text-purple-700 rounded font-bold">k</span>
              <div>
                <strong className="text-sm text-slate-800">Konstanta Proporsionalitas</strong><br/>
                <span className="text-xs text-slate-500">Menentukan seberapa reaktif pasar. Semakin besar nilai $k$, semakin cepat harga merespon ketidakseimbangan.</span>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded shadow-sm">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-amber-100 text-amber-700 rounded font-bold">Q<sub>d</sub></span>
              <div>
                <strong className="text-sm text-slate-800">Kuantitas Permintaan (Quantity Demanded)</strong><br/>
                <span className="text-xs text-slate-500">Jumlah beras yang dibutuhkan dan siap dibeli oleh masyarakat pada suatu periode.</span>
              </div>
            </li>
            <li className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded shadow-sm">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-rose-100 text-rose-700 rounded font-bold">Q<sub>s</sub></span>
              <div>
                <strong className="text-sm text-slate-800">Kuantitas Pasokan (Quantity Supplied)</strong><br/>
                <span className="text-xs text-slate-500">Jumlah beras yang didistribusikan ke pasar dan tersedia untuk dibeli.</span>
              </div>
            </li>
          </ul>
          <p className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600">
            <strong className="text-slate-800">Interpretasi:</strong> Jika permintaan <code>Q<sub>d</sub></code> lebih besar daripada pasokan <code>Q<sub>s</sub></code>, maka <code>(Q<sub>d</sub> - Q<sub>s</sub>)</code> akan bernilai positif. Ini menyebabkan laju perubahan harga <code>dP/dt</code> bernilai positif, yang berarti harga akan <strong className="text-slate-800">naik</strong> seiring waktu. Sebaliknya, saat stok melimpah, harga cenderung turun.
          </p>
        </div>
      </div>
    </div>
  );
}
