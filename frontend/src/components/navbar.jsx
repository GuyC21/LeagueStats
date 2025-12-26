import { useState } from "react";
import { Link } from "react-router-dom";
import { SearchBar, AddChampionModal } from "./index";

const Navbar = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" style={{ textDecoration: "none" }}>
        <h1>⚡ LeagueStats.gg</h1>
      </Link>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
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