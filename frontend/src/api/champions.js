import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/v1/champions/";

export async function getAllChampions(role, offset = 0, limit = 50) {
  const params = { offset, limit };
  if (role && role !== "ALL") {
    params.role = role.toUpperCase();
  }
  
  try {
    const res = await axios.get(API_URL, { params });
    return res.data;
  } catch (err) {
    console.error("Error fetching champions:", err);
    throw err;
  }
}

export async function createChampion(championData) {
  try {
    const res = await axios.post(API_URL, championData);
    return res.data;
  } catch (err) {
    console.error("Error creating champion:", err);
    throw err;
  }
}

export async function updateChampion(id, championData) {
  try {
    const res = await axios.put(`${API_URL}${id}`, championData);
    return res.data;
  } catch (err) {
    console.error("Error updating champion:", err);
    throw err;
  }
}

export async function getChampionById(id) {
  try {
    const res = await axios.get(`${API_URL}${id}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching champion detail:", err);
    throw err;
  }
}

export async function resetDatabase() {
  try {
    const res = await axios.post(`${API_URL}reset`);
    return res.data;
  } catch (err) {
    console.error("Error resetting database:", err);
    throw err;
  }
}

export async function getChampionStats() {
  try {
    // Fetch all for stats calculation
    const res = await axios.get(API_URL, { params: { limit: 1000 } });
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
