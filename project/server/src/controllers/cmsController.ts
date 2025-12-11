import { Request, Response } from "express";
import fs from "fs";
import path from "path";

// ---------------------------------------------
// Helper: Load JSON
// ---------------------------------------------
function loadJSON(file: string) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8") || "[]");
}

function saveJSON(file: string, data: any) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ---------------------------------------------
// File paths
// ---------------------------------------------
const DATA_DIR = path.join(process.cwd(), "server/data");

const FILES = {
  hero: path.join(DATA_DIR, "hero.json"),
  core_values: path.join(DATA_DIR, "core_values.json"),
  leaders: path.join(DATA_DIR, "leaders.json"),
  jobs: path.join(DATA_DIR, "jobs.json"),
  life: path.join(DATA_DIR, "life_at_lakshya.json"),
  glimpse: path.join(DATA_DIR, "glimpse.json"),
  perks: path.join(DATA_DIR, "perks.json"),
  different: path.join(DATA_DIR, "what_makes_different.json"),
  news: path.join(DATA_DIR, "news.json"),
  contact: path.join(DATA_DIR, "contact.json"),
};

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ======================================================
// HERO SECTION
// ======================================================
export const getHeroSection = (req: Request, res: Response) => {
  try {
    const data = loadJSON(FILES.hero);
    res.json(data || {});
  } catch (err) {
    res.status(500).json({ error: "Failed to load hero section" });
  }
};

export const updateHeroSection = (req: Request, res: Response) => {
  try {
    saveJSON(FILES.hero, req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update hero section" });
  }
};

// ======================================================
// CORE VALUES
// ======================================================
export const getCoreValues = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.core_values));
};

export const createCoreValue = (req: Request, res: Response) => {
  const items = loadJSON(FILES.core_values);
  const newItem = { id: Date.now(), ...req.body };
  items.push(newItem);
  saveJSON(FILES.core_values, items);
  res.status(201).json(newItem);
};

export const updateCoreValue = (req: Request, res: Response) => {
  const items = loadJSON(FILES.core_values);
  const id = Number(req.params.id);

  const index = items.findIndex((i: any) => i.id === id);
  if (index === -1) return res.status(404).json({ error: "Not found" });

  items[index] = { ...items[index], ...req.body };
  saveJSON(FILES.core_values, items);
  res.json(items[index]);
};

export const deleteCoreValue = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.core_values);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.core_values, items);
  res.status(204).send();
};

// ======================================================
// LEADERS
// ======================================================
export const getLeaders = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.leaders));
};

export const createLeader = (req: Request, res: Response) => {
  const items = loadJSON(FILES.leaders);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.leaders, items);
  res.status(201).json(item);
};

export const updateLeader = (req: Request, res: Response) => {
  const items = loadJSON(FILES.leaders);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.leaders, items);
  res.json(items[idx]);
};

export const deleteLeader = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.leaders);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.leaders, items);
  res.status(204).send();
};

// ======================================================
// JOBS
// ======================================================
export const getJobs = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.jobs));
};

export const createJob = (req: Request, res: Response) => {
  const items = loadJSON(FILES.jobs);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.jobs, items);
  res.status(201).json(item);
};

export const updateJob = (req: Request, res: Response) => {
  const items = loadJSON(FILES.jobs);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.jobs, items);
  res.json(items[idx]);
};

export const deleteJob = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.jobs);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.jobs, items);
  res.status(204).send();
};

// ======================================================
// LIFE AT LAKSHYA
// ======================================================
export const getLifeAtLakshya = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.life));
};

export const createLifeAtLakshya = (req: Request, res: Response) => {
  const items = loadJSON(FILES.life);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.life, items);
  res.status(201).json(item);
};

export const updateLifeAtLakshya = (req: Request, res: Response) => {
  const items = loadJSON(FILES.life);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.life, items);
  res.json(items[idx]);
};

export const deleteLifeAtLakshya = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.life);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.life, items);
  res.status(204).send();
};

// ======================================================
// GLIMPSE OF LAKSHYA
// ======================================================
export const getGlimpseOfLakshya = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.glimpse));
};

export const createGlimpseOfLakshya = (req: Request, res: Response) => {
  const items = loadJSON(FILES.glimpse);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.glimpse, items);
  res.status(201).json(item);
};

export const updateGlimpseOfLakshya = (req: Request, res: Response) => {
  const items = loadJSON(FILES.glimpse);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.glimpse, items);
  res.json(items[idx]);
};

export const deleteGlimpseOfLakshya = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.glimpse);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.glimpse, items);
  res.status(204).send();
};

// ======================================================
// PERKS
// ======================================================
export const getPerks = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.perks));
};

export const createPerk = (req: Request, res: Response) => {
  const items = loadJSON(FILES.perks);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.perks, items);
  res.status(201).json(item);
};

export const updatePerk = (req: Request, res: Response) => {
  const items = loadJSON(FILES.perks);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.perks, items);
  res.json(items[idx]);
};

export const deletePerk = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.perks);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.perks, items);
  res.status(204).send();
};

// ======================================================
// WHAT MAKES DIFFERENT
// ======================================================
export const getWhatMakesDifferent = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.different));
};

export const createWhatMakesDifferent = (req: Request, res: Response) => {
  const items = loadJSON(FILES.different);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.different, items);
  res.status(201).json(item);
};

export const updateWhatMakesDifferent = (req: Request, res: Response) => {
  const items = loadJSON(FILES.different);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.different, items);
  res.json(items[idx]);
};

export const deleteWhatMakesDifferent = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.different);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.different, items);
  res.status(204).send();
};

// ======================================================
// NEWS
// ======================================================
export const getNews = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.news));
};

export const createNews = (req: Request, res: Response) => {
  const items = loadJSON(FILES.news);
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  saveJSON(FILES.news, items);
  res.status(201).json(item);
};

export const updateNews = (req: Request, res: Response) => {
  const items = loadJSON(FILES.news);
  const id = Number(req.params.id);

  const idx = items.findIndex((i: any) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  items[idx] = { ...items[idx], ...req.body };
  saveJSON(FILES.news, items);
  res.json(items[idx]);
};

export const deleteNews = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  let items = loadJSON(FILES.news);
  items = items.filter((i: any) => i.id !== id);
  saveJSON(FILES.news, items);
  res.status(204).send();
};

// ======================================================
// CONTACT FORM
// ======================================================
export const submitContact = (req: Request, res: Response) => {
  const items = loadJSON(FILES.contact);
  const newItem = { id: Date.now(), ...req.body };
  items.push(newItem);
  saveJSON(FILES.contact, items);
  res.status(201).json(newItem);
};

export const getContactSubmissions = (req: Request, res: Response) => {
  res.json(loadJSON(FILES.contact));
};
