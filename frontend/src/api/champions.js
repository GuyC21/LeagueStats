import axios from "axios";

const API_URL = "http://localhost:8000/api/v1/"; // Updated to base API URL

// Helper to get auth header
function getAuthHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function login(username, password) {
  const formData = new URLSearchParams();
  formData.append("username", username);
  formData.append("password", password);

  try {
    const res = await axios.post(`${API_URL}login/access-token`, formData);
    if (res.data.access_token) {
      localStorage.setItem("token", res.data.access_token);
    }
    return res.data;
  } catch (err) {
    console.error("Login failed:", err);
    throw err;
  }
}

export function logout() {
  localStorage.removeItem("token");
}

export async function getAllChampions(role, offset = 0, limit = 50) {
  const params = { offset, limit };
  if (role && role !== "ALL") {
    params.role = role.toUpperCase();
  }
  
  try {
    const res = await axios.get(`${API_URL}champions/`, { params });
    return res.data;
  } catch (err) {
    console.error("Error fetching champions:", err);
    throw err;
  }
}

export async function createChampion(championData) {
  try {
    const res = await axios.post(`${API_URL}champions/`, championData, {
      headers: getAuthHeader()
    });
    return res.data;
  } catch (err) {
    console.error("Error creating champion:", err);
    throw err;
  }
}

export async function updateChampion(id, championData) {
  try {
    const res = await axios.put(`${API_URL}champions/${id}`, championData, {
      headers: getAuthHeader()
    });
    return res.data;
  } catch (err) {
    console.error("Error updating champion:", err);
    throw err;
  }
}

export async function getChampionById(id) {
  try {
    const res = await axios.get(`${API_URL}champions/${id}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching champion detail:", err);
    throw err;
  }
}

export async function resetDatabase() {
  try {
    const res = await axios.post(`${API_URL}champions/reset`, {}, {
      headers: getAuthHeader()
    });
    return res.data;
  } catch (err) {
    console.error("Error resetting database:", err);
    throw err;
  }
}

export async function getChampionStats() {
  try {
    // Fetch all for stats calculation
    const res = await axios.get(`${API_URL}champions/`, { params: { limit: 1000 } });
    const champions = res.data;
    const total = champions.length;
    const avgWinRate = total > 0 
      ? (champions.reduce((acc, c) => acc + c.win_rate, 0) / total).toFixed(1) 
      : 0;
    return { total, avgWinRate };
  } catch (err) {
    console.error("Error fetching stats:", err);
    return { total: 0, avgWinRate: 0 };
  }
}

export async function chatWithChampion(championName, message) {
  try {
    const res = await axios.post(`${API_URL}chat/`, {
      champion: championName,
      message: message
    });
    return res.data;
  } catch (err) {
    console.error("Chat failed:", err);
    throw err;
  }
}
