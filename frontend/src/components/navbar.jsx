import { Link } from "react-router-dom";
import SearchBar from "./SearchBar";

const Navbar = () => {
  return (
    <nav className="navbar">
      <Link to="/" style={{ textDecoration: "none" }}>
        <h1>⚡ LeagueStats.gg</h1>
      </Link>
      <SearchBar />
    </nav>
  );
};

export default Navbar;