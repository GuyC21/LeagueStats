import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/champions";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await login(username, password);
      navigate("/");
      window.location.reload(); // Quick way to update navbar state
    } catch (err) {
      setError("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="card login-card">
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Login</h2>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "#aaa", fontSize: "0.9rem" }}>Email</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="login-input"
              required
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "#aaa", fontSize: "0.9rem" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
              placeholder="••••••"
            />
          </div>
          {error && <div className="text-red" style={{ textAlign: "center" }}>{error}</div>}
          <button 
            type="submit" 
            className="login-btn"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
