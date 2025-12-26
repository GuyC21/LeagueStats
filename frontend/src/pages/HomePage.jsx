import { useState } from "react";
import { RoleFilter } from "../components";
import { ChampionTable } from "../components/ChampionTable";

function HomePage() {
  const [role, setRole] = useState("ALL");

  return (
    <div className="container">
      <RoleFilter current={role} onSelect={setRole} />
      <ChampionTable key={role} role={role} />
    </div>
  );
}

export { HomePage };