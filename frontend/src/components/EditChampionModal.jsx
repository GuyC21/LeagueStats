import { useState } from "react";
import { updateChampion } from "../api/champions";
import { useToast } from "./Toast";

export function EditChampionModal({ champion, onClose, onChampionUpdated }) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: champion.name,
    champion_class: champion.champion_class,
    role: champion.role,
    tier: champion.tier,
    win_rate: champion.win_rate,
    pick_rate: champion.pick_rate,
    ban_rate: champion.ban_rate,
    kda: champion.kda,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await updateChampion(champion.id, formData);
      showToast(`Champion ${formData.name} updated!`, "success");
      onChampionUpdated(); // Refresh parent
      onClose();
    } catch (err) {
      const errorMsg = "Failed to update champion.";
      setError(errorMsg);
      showToast(errorMsg, "error");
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
    <div className="modal-overlay" onClick={(e) => {
      if (e.target.className === "modal-overlay") onClose();
    }}>
      <div className="modal-content">
        <h2>Edit Champion: {champion.name}</h2>
        {error && <div className="text-red" style={{ marginBottom: "15px" }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" required value={formData.name} onChange={handleChange} />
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

          <div className="modal-actions">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
