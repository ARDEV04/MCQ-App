
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import CreateExam from './pages/CreateExam';
import ManageExam from './pages/ManageExam';
import StudentDashboard from './pages/StudentDashboard';
import TakeExam from './pages/TakeExam';
import MyResults from './pages/MyResults';
import { getToken } from './api';

export default function App() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!user && window.location.pathname !== '/register') {
      navigate('/login');
    }
  }, []);

  function handleLogin(u, token) {
    localStorage.setItem('user', JSON.stringify(u));
    localStorage.setItem('token', token);
    setUser(u);
    if (u.role === 'admin') navigate('/admin');
    else navigate('/student');
  }

  function handleLogout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 960, margin: '0 auto', padding: 16 }}>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onLogin={handleLogin} />} />
        <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
        <Route path="/admin/exams/new" element={user?.role === 'admin' ? <CreateExam /> : <Navigate to="/login" />} />
        <Route path="/admin/exams/:id" element={user?.role === 'admin' ? <ManageExam /> : <Navigate to="/login" />} />
        <Route path="/student" element={user?.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} />
        <Route path="/student/exams/:id/take" element={user?.role === 'student' ? <TakeExam /> : <Navigate to="/login" />} />
        <Route path="/student/results" element={user?.role === 'student' ? <MyResults /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={user ? (user.role==='admin'?'/admin':'/student') : '/login'} />} />
      </Routes>
    </div>
  );
}
