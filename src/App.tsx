import React from 'react';
import { Routes, Route, Navigate } from 'react-router';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Materi from './pages/Materi';
import Simulasi from './pages/Simulasi';
import Asesmen from './pages/Asesmen';
import Permainan from './pages/Permainan';
import { useAuth } from './lib/AuthContext';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  return currentUser ? <>{children}</> : <Navigate to="/login" />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/materi"
            element={
              <PrivateRoute>
                <Materi />
              </PrivateRoute>
            }
          />
          <Route
            path="/simulasi"
            element={
              <PrivateRoute>
                <Simulasi />
              </PrivateRoute>
            }
          />
          <Route
            path="/asesmen"
            element={
              <PrivateRoute>
                <Asesmen />
              </PrivateRoute>
            }
          />
          <Route
            path="/permainan"
            element={
              <PrivateRoute>
                <Permainan />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
      <Chatbot />
    </div>
  );
}
