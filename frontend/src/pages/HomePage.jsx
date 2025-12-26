import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllChampions } from "../api/champions";
import { RoleFilter } from "../components"; // Using your new barrel file!
import { TIER_WEIGHTS } from "../utils/constants";

function HomePage({ searchTerm }) {
  const [champions, setChampions] = useState([]);
  const [role, setRole] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({ key: "tier", direction: "desc" });
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      const data = await getAllChampions(role);
      setChampions(data);
    };
    loadData();
  }, [role]);

  const requestSort = (key) => {
    let direction = "desc";
    if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (name) => {
    if (sortConfig.key !== name) return null;
    return sortConfig.direction === "asc" ? " ▲" : " ▼";
  };

  const processedData = [...champions]
    .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      if (sortConfig.key === "tier") {
        valA = TIER_WEIGHTS[valA] || 0;
        valB = TIER_WEIGHTS[valB] || 0;
      }

      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  return (
    <div className="container">
      <RoleFilter current={role} onSelect={setRole} />
      <table className="stats-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th onClick={() => requestSort("name")}>Champion {getSortIcon("name")}</th>
            <th onClick={() => requestSort("tier")}>Tier {getSortIcon("tier")}</th>
            <th onClick={() => requestSort("win_rate")}>Win Rate {getSortIcon("win_rate")}</th>
            <th onClick={() => requestSort("pick_rate")}>Pick Rate {getSortIcon("pick_rate")}</th>
            <th onClick={() => requestSort("ban_rate")}>Ban Rate {getSortIcon("ban_rate")}</th>
            <th onClick={() => requestSort("kda")}>KDA {getSortIcon("kda")}</th>
          </tr>
        </thead>
        <tbody>
          {processedData.map((champ, idx) => (
            <tr key={champ.id} onClick={() => navigate(`/champion/${champ.id}`)}>
              <td style={{ color: "#999" }}>{idx + 1}</td>
              <td>
                <div className="champ-cell">
                  <img src={champ.image_url} className="table-img" alt={champ.name} />
                  <span>{champ.name}</span>
                </div>
              </td>
              <td><span className="tier-badge">{champ.tier}</span></td>
              <td className={champ.win_rate >= 50 ? "text-green" : "text-red"}>{champ.win_rate}%</td>
              <td>{champ.pick_rate}%</td>
              <td>{champ.ban_rate}%</td>
              <td>{champ.kda}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HomePage;