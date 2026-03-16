import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ContractList from './pages/ContractList';
import ContractEditor from './components/editor/ContractEditor';
import ClauseLibrary from './pages/ClauseLibrary';
import ApprovalCenter from './pages/ApprovalCenter';
import VersionComparison from './components/versions/VersionComparison';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" />;
  return (
    <div className="pl-64 min-h-screen bg-muted/30">
      <Navbar />
      <main className="max-w-7xl mx-auto">{children}</main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts"
          element={
            <ProtectedRoute>
              <ContractList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts/new"
          element={
            <ProtectedRoute>
              <ContractEditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts/edit/:id"
          element={
            <ProtectedRoute>
              <ContractEditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts/view/:id"
          element={
            <ProtectedRoute>
              <ContractEditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clauses"
          element={
            <ProtectedRoute>
              <ClauseLibrary />
            </ProtectedRoute>
          }
        />
        <Route
          path="/approvals"
          element={
            <ProtectedRoute>
              <ApprovalCenter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/versions"
          element={
            <ProtectedRoute>
              <VersionComparison />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
