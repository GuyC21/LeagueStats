import { useState } from "react";
import { createChampion } from "../api/champions";

export function AddChampionModal({ onClose, onChampionAdded }) {
  const [formData, setFormData] = useState({
    name: "",
    champion_class: "Fighter",
    role: "TOP",
    tier: "God",
    win_rate: 50.0,
    pick_rate: 10.0,
    ban_rate: 5.0,
    kda: 2.5,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createChampion(formData);
      onChampionAdded(); // Refresh list or notify
      onClose();
    } catch (err) {
      setError("Failed to create champion. Check inputs.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "name" || name === "champion_class" || name === "role" || name === "tier" ? value : parseFloat(value),
    }));
  };

  return (
    <div className="modal-overlay" style={overlayStyle}>
      <div className="modal-content" style={contentStyle}>
        <h2>Add New Champion</h2>
        {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}
        <form onSubmit={handleSubmit} style={formStyle}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" required value={formData.name} onChange={handleChange} placeholder="e.g. Yone" />
          </div>
          
          <div className="form-row">
            <div className="form-group">
               <label>Role</label>
               <select name="role" value={formData.role} onChange={handleChange}>
                 <option value="TOP">Top</option>
                 <option value="JUNGLE">Jungle</option>
                 <option value="MID">Mid</option>
                 <option value="ADC">ADC</option>
                 <option value="SUPPORT">Support</option>
               </select>
            </div>
            <div className="form-group">
               <label>Tier</label>
               <select name="tier" value={formData.tier} onChange={handleChange}>
                 <option value="God">God</option>
                 <option value="S">S</option>
                 <option value="A">A</option>
                 <option value="B">B</option>
                 <option value="C">C</option>
                 <option value="D">D</option>
               </select>
            </div>
          </div>

          <div className="form-group">
             <label>Class</label>
             <input name="champion_class" value={formData.champion_class} onChange={handleChange} />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Win Rate %</label>
              <input type="number" step="0.1" name="win_rate" value={formData.win_rate} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>KDA</label>
              <input type="number" step="0.1" name="kda" value={formData.kda} onChange={handleChange} />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
            <button type="submit" disabled={loading} style={submitBtnStyle}>
              {loading ? "Adding..." : "Add Champion"}
            </button>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Simple inline styles for speed
const overlayStyle = {
  position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: "rgba(0,0,0,0.7)", zIndex: 1000,
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: "20px", boxSizing: "border-box"
};
const contentStyle = {
  backgroundColor: "#1e1e20", padding: "25px", borderRadius: "10px",
  width: "min(400px, 100%)", maxHeight: "90vh", overflowY: "auto",
  color: "white", border: "1px solid #333"
};
const formStyle = { display: "flex", flexDirection: "column", gap: "15px" };
const submitBtnStyle = {
  padding: "10px", backgroundColor: "#007bff", color: "white", border: "none",
  borderRadius: "5px", cursor: "pointer", flex: 1
};
const cancelBtnStyle = {
  padding: "10px", backgroundColor: "#444", color: "white", border: "none",
  borderRadius: "5px", cursor: "pointer", flex: 1
};
