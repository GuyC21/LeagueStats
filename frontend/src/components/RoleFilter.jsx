const RoleFilter = ({ current, onSelect }) => (
  <div className="filters">
    {["ALL", "TOP", "JUNGLE", "MID", "ADC", "SUPPORT"].map((role) => (
      <button
        key={role}
        className={`role-btn ${current === role ? "active" : ""}`}
        onClick={() => onSelect(role)}
      >
        {role}
      </button>
    ))}
  </div>
);

export default RoleFilter;