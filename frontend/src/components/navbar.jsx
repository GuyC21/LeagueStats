import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SearchBar, AddChampionModal } from "./index";
import { logout } from "../api/champions";

const Navbar = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if token exists
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, []);

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/" style={{ textDecoration: "none" }}>
        <h1>⚡ LeagueStats.gg</h1>
      </Link>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        {isLoggedIn ? (
          <>
            <button 
              onClick={() => setIsModalOpen(true)}
              style={{
                padding: "8px 16px",
                backgroundColor: "#2ecc71",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              + Add Champion
            </button>
            <button
              onClick={handleLogout}
              style={{
                padding: "8px 16px",
                backgroundColor: "#e74c3c",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">
            <button
              style={{
                padding: "8px 16px",
                backgroundColor: "#3498db",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Login
            </button>
          </Link>
        )}
        <SearchBar />
      </div>
      {isModalOpen && (
        <AddChampionModal 
          onClose={() => setIsModalOpen(false)} 
          onChampionAdded={() => window.location.reload()} 
        />
      )}
    </nav>
  );
};

export default Navbar;