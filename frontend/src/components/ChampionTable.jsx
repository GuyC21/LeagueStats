import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TIER_WEIGHTS, ROLE_WEIGHTS } from "../utils/constants";
import { ROLE_ICONS } from "../utils/icons";
import { useChampions } from "../hooks/useChampions";

export function ChampionTable({ role }) {
  const [sortConfig, setSortConfig] = useState({ key: "tier", direction: "desc" });
  const navigate = useNavigate();
  
  // role is constant for this instance due to key={role} in parent
  const { champions, loading, hasMore, loadMore } = useChampions(role);

  // Infinite Scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 100 >=
        document.documentElement.offsetHeight
      ) {
        loadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMore]);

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
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      if (sortConfig.key === "tier") {
        valA = TIER_WEIGHTS[valA] || 0;
        valB = TIER_WEIGHTS[valB] || 0;
      }
      if (sortConfig.key === "role") {
        valA = ROLE_WEIGHTS[valA] || 0;
        valB = ROLE_WEIGHTS[valB] || 0;
      }

      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  return (
    <>
      <table className="stats-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th onClick={() => requestSort("name")}>Champion {getSortIcon("name")}</th>
            <th onClick={() => requestSort("role")}>Role {getSortIcon("role")}</th>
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
              <td>
                 <div className="role-icon-cell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {ROLE_ICONS[champ.role]}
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
      {loading && <div style={{ textAlign: "center", padding: "20px" }}>Loading...</div>}
      {!hasMore && champions.length > 0 && (
         <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>No more champions to load</div>
      )}
      {!loading && champions.length === 0 && (
         <div style={{ textAlign: "center", padding: "20px" }}>No champions found</div>
      )}
    </>
  );
}
