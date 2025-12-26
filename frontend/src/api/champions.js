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
