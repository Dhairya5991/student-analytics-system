import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dark, setDark] = useState(
    document.documentElement.classList.contains("dark")
  );

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark");
    setDark(!dark);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 shadow">
      {/* Logo / Title */}
      <Link to="/" className="text-lg font-bold text-indigo-600">
        Student Analytics
      </Link>

      {/* Navigation */}
      <div className="flex items-center gap-6">
        {user?.role === "admin" && (
          <Link
            to="/admin"
            className="hover:text-indigo-500 transition"
          >
            Admin
          </Link>
        )}

        {user && (
          <Link
            to="/viewer"
            className="hover:text-indigo-500 transition"
          >
            Viewer
          </Link>
        )}

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          aria-label="Toggle Dark Mode"
          className="text-xl"
        >
          {dark ? "☀️" : "🌙"}
        </button>

        {/* Logout */}
        {user && (
          <button 
            onClick={handleLogout}
            className="btn btn-danger"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
