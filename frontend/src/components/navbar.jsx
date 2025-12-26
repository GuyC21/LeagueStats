import { Link } from "react-router-dom"; // Essential for the logo link

const Navbar = ({ onSearch }) => (
  <nav className="navbar">
    <Link to="/" style={{ textDecoration: "none" }}>
      <h1>⚡ LeagueStats.gg</h1>
    </Link>
    <input
      className="search-bar"
      placeholder="Search Champion..."
      onChange={(e) => onSearch(e.target.value)}
    />
  </nav>
);

export default Navbar;