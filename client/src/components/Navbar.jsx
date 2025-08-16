
import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  return (
    <nav style={{ display:'flex', gap:12, alignItems:'center', justifyContent:'space-between', marginBottom: 20 }}>
      <div style={{ display:'flex', gap:12 }}>
        <Link to={user ? (user.role==='admin' ? '/admin' : '/student') : '/login'}>Home</Link>
        {user?.role === 'admin' && <Link to="/admin/exams/new">Create Exam</Link>}
        {user?.role === 'student' && <Link to="/student/results">My Results</Link>}
      </div>
      <div style={{ display:'flex', gap:12 }}>
        {user ? (
          <>
            <span>Hello, {user.name}</span>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
