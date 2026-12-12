import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FindTrainers from './pages/FindTrainers';
import MyQueries from './pages/MyQueries';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import {
  Library,
  UploadMaterial,
  MyMaterials,
  TrainerRequests,
  Suggestions,
} from './pages/OtherPages';
import ForgotPassword from './pages/ForgotPassword';

import './index.css';

function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-content">
        <Header onMenuToggle={() => setMobileOpen(o => !o)} />
        <main>{children}</main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Routes wrapped in AppLayout */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><Profile /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Learner Routes */}
      <Route path="/trainers" element={
        <ProtectedRoute roles={['learner']}>
          <AppLayout><FindTrainers /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/library" element={
        <ProtectedRoute>
          <AppLayout><Library /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Trainer Routes */}
      <Route path="/requests" element={
        <ProtectedRoute roles={['trainer']}>
          <AppLayout><TrainerRequests /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/upload-material" element={
        <ProtectedRoute roles={['trainer']}>
          <AppLayout><UploadMaterial /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/my-materials" element={
        <ProtectedRoute roles={['trainer']}>
          <AppLayout><MyMaterials /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Shared Routes */}
      <Route path="/my-queries" element={
        <ProtectedRoute roles={['learner', 'trainer']}>
          <AppLayout><MyQueries /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/suggestions" element={
        <ProtectedRoute roles={['learner', 'trainer']}>
          <AppLayout><Suggestions /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}>
          <AppLayout><AdminPanel /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute roles={['admin']}>
          <AppLayout><AdminPanel /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/queries" element={
        <ProtectedRoute roles={['admin']}>
          <AppLayout><AdminPanel /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/materials" element={
        <ProtectedRoute roles={['admin']}>
          <AppLayout><AdminPanel /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/suggestions" element={
        <ProtectedRoute roles={['admin']}>
          <AppLayout><AdminPanel /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.08)',
              fontFamily: "'Sora', sans-serif",
              fontSize: '0.875rem',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
