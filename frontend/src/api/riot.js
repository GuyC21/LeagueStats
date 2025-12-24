import axios from "axios";

async function getLatestVersion() {
  try {
    const res = await axios.get(
      "https://ddragon.leagueoflegends.com/api/versions.json"
    );
    return res.data[0]; //0 is always the newest availabe version
  } catch (err) {
    console.error("Error fetching DDragon version:", err);
    return "15.24.1"; // Fallback to a known version just in case
  }
}

export async function getChampionSkins(name) {
  const cleanName = name.replace(/[' .]/g, "");
  const version = await getLatestVersion();

  try {
    const ddragonRes = await axios.get(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion/${cleanName}.json`
    );
    const skinData = ddragonRes.data.data[cleanName].skins;
    return skinData;
  } catch (err) {
    console.warn("Could not load skins", err);
    return [];
  }
}
