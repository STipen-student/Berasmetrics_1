import React from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../lib/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { BookOpen, LogOut } from 'lucide-react';

export default function Navbar() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shadow-sm w-full">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-4 group">
          <div className="w-10 h-10 bg-blue-900 rounded flex items-center justify-center text-white font-bold text-xl group-hover:bg-blue-800 transition-colors">UNS</div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-900">Pemodelan Matematika</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">S2 Pendidikan Matematika UNS</p>
          </div>
        </Link>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex gap-4 text-sm font-medium items-center">
          {currentUser ? (
             <>
               <Link to="/" className="text-slate-500 hover:text-blue-700">Dasbor</Link>
               <Link to="/materi" className="text-slate-500 hover:text-blue-700">Materi</Link>
               <Link to="/simulasi" className="text-slate-500 hover:text-blue-700">Simulasi</Link>
               <Link to="/asesmen" className="text-slate-500 hover:text-blue-700">Asesmen</Link>
               <Link to="/permainan" className="text-slate-500 hover:text-blue-700">Kuis</Link>
               <div className="flex items-center gap-2 pl-6 border-l border-slate-200">
                 <button onClick={handleLogout} className="flex items-center space-x-1 text-slate-500 hover:text-red-600 transition-colors">
                   <LogOut className="w-4 h-4" />
                   <span className="text-sm font-medium">Keluar</span>
                 </button>
               </div>
             </>
          ) : (
             <>
               <Link to="/login" className="text-slate-500 hover:text-blue-700">Masuk</Link>
               <Link to="/register" className="bg-blue-900 text-white hover:bg-blue-800 px-4 py-2 rounded font-bold transition-colors">Daftar</Link>
             </>
          )}
        </div>
      </div>
    </nav>
  );
}
