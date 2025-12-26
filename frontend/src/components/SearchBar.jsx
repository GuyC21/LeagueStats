import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllChampions } from "../api/champions";
import { ROLE_ICONS } from "../utils/icons";
import "../App.css"; // Ensure styles are available

const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [champions, setChampions] = useState([]);
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  // Fetch all champions once on mount for the search
  useEffect(() => {
    const fetchChampions = async () => {
      try {
        const data = await getAllChampions("ALL", 0, 1000);
        setChampions(data);
      } catch (err) {
        console.error("Failed to fetch champions for search", err);
      }
    };
    fetchChampions();
  }, []);

  // Filter results when searchTerm changes
  useEffect(() => {
    if (searchTerm.length > 0) {
      const filtered = champions.filter((c) =>
        c.name.toLowerCase().startsWith(searchTerm.toLowerCase())
      );
      setResults(filtered);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [searchTerm, champions]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleSelect = (id) => {
    navigate(`/champion/${id}`);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="search-container" ref={wrapperRef}>
      <input
        className="search-bar"
        placeholder="Search Champion..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onFocus={() => searchTerm.length > 0 && setIsOpen(true)}
      />
      {isOpen && results.length > 0 && (
        <ul className="search-dropdown">
          {results.map((result) => (
            <li
              key={`${result.id}-${result.role || 'default'}`}
              className="search-item"
              onClick={() => handleSelect(result.id)}
            >
              <img src={result.image_url} alt={result.name} className="search-thumb" />
              <div className="search-info">
                <span className="search-name">{result.name}</span>
                {result.role && (
                   <div className="role-badge">
                      {ROLE_ICONS[result.role] || null}
                      <span className="role-text">{result.role}</span>
                   </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
