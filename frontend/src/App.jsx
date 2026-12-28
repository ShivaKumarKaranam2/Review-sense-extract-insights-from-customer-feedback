import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import SingleAnalysisPage from './pages/SingleAnalysisPage';
import BatchAnalysisPage from './pages/BatchAnalysisPage';
import ActiveLearningPage from './pages/ActiveLearningPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function AppRoutes() {
  const { email, isAdmin } = useAuth();

  if (!email) {
    return <AuthPage />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/single" element={<SingleAnalysisPage />} />
        <Route path="/batch" element={<BatchAnalysisPage />} />
        <Route path="/active-learning" element={<ActiveLearningPage />} />
        {isAdmin && <Route path="/admin" element={<AdminDashboardPage />} />}
        <Route path="*" element={<Navigate to="/profile" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0f172a',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '13px',
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
