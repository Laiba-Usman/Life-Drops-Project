import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import DonorSearch from './pages/donors/DonorSearch';
import DonorRegister from './pages/donors/DonorRegister';
import DonorProfile from './pages/donors/DonorProfile';
import RequestList from './pages/requests/RequestList';
import CreateRequest from './pages/requests/CreateRequest';
import MyRequests from './pages/requests/MyRequests';
import Inventory from './pages/Inventory';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import UserManagement from './pages/admin/UserManagement';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Toaster position="top-right" toastOptions={{
            style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' },
          }} />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/donors" element={<DonorSearch />} />
            <Route path="/inventory" element={<Inventory />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/donors/register" element={<ProtectedRoute><DonorRegister /></ProtectedRoute>} />
            <Route path="/donors/profile" element={<ProtectedRoute><DonorProfile /></ProtectedRoute>} />
            <Route path="/requests" element={<ProtectedRoute><RequestList /></ProtectedRoute>} />
            <Route path="/requests/create" element={<ProtectedRoute><CreateRequest /></ProtectedRoute>} />
            <Route path="/requests/my" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
