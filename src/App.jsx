import Menu from "./pages/Menu";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import { BrowserRouter, Routes, Route, Navigate  } from 'react-router-dom';
import Navbar from "./components/Navbar";

function AdminRoute({ children }) {
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  if (!token) return <Navigate to="/login" replace />;

  if (user?.role !== "admin") {
    return <Navigate to="/menu" replace />;
  }

  return children;
}

export default function App() {
  return (
    
     <BrowserRouter>
   
         <Navbar /> 
 
      <Routes>
        <Route path="/" element={<Navigate to="/menu" />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/menu" element={<Menu />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
      </Routes>   
      </BrowserRouter> 
  );
}