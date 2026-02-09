import axios from "axios";

export async function getLatestVersion() {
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

export function getRiotName(name) {
  if (!name) return "";

  const exceptions = {
    Wukong: "MonkeyKing",
    "Renata Glasc": "Renata",
    LeBlanc: "Leblanc",
    "Kha'Zix": "Khazix",
    "Vel'Koz": "Velkoz",
    "Cho'Gath": "Chogath",
    "Bel'Veth": "Belveth",
    "Kai'Sa": "Kaisa",
    "Kog'Maw": "KogMaw",
    "Rek'Sai": "RekSai",
    "Nunu & Willump": "Nunu",
  };

  if (exceptions[name]) return exceptions[name];

  return name.replace(/[' .]/g, "");
}

export async function getChampionSkins(name) {
  const cleanName = getRiotName(name);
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
export async function getRunes() {
  const version = await getLatestVersion();
  try {
    const res = await axios.get(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/runesReforged.json`
    );
    return res.data;
  } catch (err) {
    console.error("Error fetching runes:", err);
    return [];
  }
}

export async function getSummonerSpells() {
  const version = await getLatestVersion();
  try {
    const res = await axios.get(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/summoner.json`
    );
    return res.data.data;
  } catch (err) {
    console.error("Error fetching spells:", err);
    return {};
  }
}

export async function getItems() {
  const version = await getLatestVersion();
  try {
    const res = await axios.get(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`
    );
    return res.data.data;
  } catch (err) {
    console.error("Error fetching items:", err);
    return {};
  }
}
