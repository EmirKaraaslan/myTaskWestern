import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { KanbanBoard } from './components/KanbanBoard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthProvider, useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/board"
        element={
          <ProtectedRoute>
            <main className="app-main">
              <KanbanBoard />
            </main>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <main className="app-main">
              <ProfilePage />
            </main>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/board" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <AppRoutes />

          <style>{`
            .app-container {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
            }

            .app-main {
              flex: 1;
              padding: 0;
              max-width: none;
              margin: 0;
              width: 100%;
              display: flex;
              flex-direction: column;
            }
          `}</style>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
