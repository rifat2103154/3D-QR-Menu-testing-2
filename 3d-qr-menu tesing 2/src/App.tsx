import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CustomerView from './pages/CustomerView';

// Dashboard Pages
import { DashboardLayout } from './components/layout/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import MenuItems from './pages/MenuItems';
import AddMenuItem from './pages/AddMenuItem';
import EditMenuItem from './pages/EditMenuItem';
import QRCodes from './pages/QRCodes';
import Settings from './pages/Settings';

// Admin Pages
import AdminLogin from './pages/AdminLogin';
import AdminHome from './pages/AdminHome';
import AdminUsers from './pages/AdminUsers';
import AdminAnalytics from './pages/AdminAnalytics';

import AdminSettings from './pages/AdminSettings';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  
  if (!user) {
    if (requireAdmin) {
      return <Navigate to="/admin/login" />;
    }
    return <Navigate to="/login" />;
  }
  
  if (requireAdmin) {
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      return <Navigate to="/dashboard" />;
    }
  } else {
    if (user.role === 'admin' || user.role === 'super_admin') {
      // Prevent admins from accessing normal dashboard routes
      if (location.pathname.startsWith('/dashboard')) {
        return <Navigate to="/admin-dashboard" />;
      }
    }
  }
  
  return <>{children}</>;
};

function AppRoutes() {
  // Initialize theme
  useTheme();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/view/:id" element={<CustomerView />} />

      {/* Restaurant Dashboard */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout>
            <DashboardHome />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/items" element={
        <ProtectedRoute>
          <DashboardLayout>
            <MenuItems />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/items/add" element={
        <ProtectedRoute>
          <DashboardLayout>
            <AddMenuItem />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/items/edit/:id" element={
        <ProtectedRoute>
          <DashboardLayout>
            <EditMenuItem />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/qr" element={
        <ProtectedRoute>
          <DashboardLayout>
            <QRCodes />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/settings" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Settings />
          </DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Admin Dashboard */}
      <Route path="/admin-dashboard" element={
        <ProtectedRoute requireAdmin>
          <DashboardLayout>
            <AdminHome />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin-dashboard/users" element={
        <ProtectedRoute requireAdmin>
          <DashboardLayout>
            <AdminUsers />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin-dashboard/analytics" element={
        <ProtectedRoute requireAdmin>
          <DashboardLayout>
            <AdminAnalytics />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin-dashboard/settings" element={
        <ProtectedRoute requireAdmin>
          <DashboardLayout>
            <AdminSettings />
          </DashboardLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
