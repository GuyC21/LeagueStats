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

export async function deleteChampion(id) {
  try {
    await axios.delete(`${API_URL}champions/${id}`, {
      headers: getAuthHeader()
    });
    return true;
  } catch (err) {
    console.error("Error deleting champion:", err);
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
    const res = await axios.get(`${API_URL}champions/stats/summary`);
    
    // Map backend keys to frontend expected keys (camelCase matches, just need to ensure consistency)
    return {
      total: res.data.total_champions,
      avgWinRate: res.data.avg_win_rate,
      avgPickRate: res.data.avg_pick_rate,
      avgBanRate: res.data.avg_ban_rate,
      topClass: res.data.top_class,
      topRole: res.data.top_role
    };
  } catch (err) {
    console.error("Error fetching stats:", err);
    return { 
      total: 0, 
      avgWinRate: 0,
      avgPickRate: 0,
      avgBanRate: 0,
      topClass: "N/A",
      topRole: "N/A"
    };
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
export async function getChampionRecommendations(id) {
  try {
    const res = await axios.get(`${API_URL}champions/${id}/recommendations`);
    return res.data;
  } catch (err) {
    console.warn("Could not load recommendations for this champion", err);
    return null;
  }
}
