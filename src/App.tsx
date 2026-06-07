import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Post from './pages/Post';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Login />} />
          <Route path="/login" element={<Navigate to="/admin" replace />} />
          <Route path="/post" element={<Post />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
