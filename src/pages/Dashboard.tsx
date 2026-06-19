import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { User, BookOpen } from 'lucide-react';

export default function Dashboard() {
  const { userProfile } = useAuth();

  const developers = [
    { nama: "Nurul Huda Satriyanto", nim: "S852508014" },
    { nama: "Ririn Mardiyanti", nim: "S852508015" },
    { nama: "Dr. Rubono Setiawan, S.Si., M.Sc.", nim: "NIP: 198509252010121005" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-6 flex flex-col items-start gap-2">
        <div className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold rounded mb-1 tracking-wider uppercase">Dasbor Utama</div>
        <h1 className="text-2xl font-bold text-slate-800 leading-tight">
          Selamat datang, {userProfile?.nama || 'Mahasiswa S2 Pendidikan Matematika UNS'}
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Aplikasi pembelajaran interaktif ini ditujukan untuk memfasilitasi pemahaman Anda mengenai "Pemodelan Laju Perubahan Harga Beras terhadap Waktu" menggunakan persamaan diferensial.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="border-b border-slate-200 p-4 bg-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">
            Profil Pengembang
          </h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50">
          {developers.map((dev, index) => (
            <div key={index} className="flex flex-col items-center text-center p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-200 transition-colors shadow-sm">
              <div className="w-16 h-16 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mb-3 text-slate-400">
                <User className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">{dev.nama}</h3>
              <p className="text-xs text-slate-500 mt-1">{dev.nim}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
