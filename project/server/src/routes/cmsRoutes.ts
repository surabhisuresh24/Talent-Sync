// server/src/routes/cmsRoutes.ts
import { Router } from "express";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";

import { authenticateToken, requireAdmin } from "../middleware/auth.js";
import {
  getHeroSection,
  updateHeroSection,
  getCoreValues,
  createCoreValue,
  updateCoreValue,
  deleteCoreValue,
  getLeaders,
  createLeader,
  updateLeader,
  deleteLeader,
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getLifeAtLakshya,
  createLifeAtLakshya,
  updateLifeAtLakshya,
  deleteLifeAtLakshya,
  getGlimpseOfLakshya,
  createGlimpseOfLakshya,
  updateGlimpseOfLakshya,
  deleteGlimpseOfLakshya,
  getPerks,
  createPerk,
  updatePerk,
  deletePerk,
  getWhatMakesDifferent,
  createWhatMakesDifferent,
  updateWhatMakesDifferent,
  deleteWhatMakesDifferent,
  getNews,
  createNews,
  updateNews,
  deleteNews,
  submitContact,
  getContactSubmissions,
} from "../controllers/cmsController.js";

/* ------------------------------------------------------------------
   ESM-safe __dirname / __filename
------------------------------------------------------------------- */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ------------------------------------------------------------------
   DATA FILES IN server/data
------------------------------------------------------------------- */

const dataDir = path.join(__dirname, "..", "data");

// Gallery media JSON
const galleryFile = path.join(dataDir, "gallery_media.json");

// Lakshyans-at-Work JSON
const lakshyansFile = path.join(dataDir, "lakshyans_work.json");

type Orientation = "portrait" | "landscape";

interface GalleryItem {
  id: number;
  title?: string;
  image?: string;
  type?: "image" | "video";
  video_url?: string;
  display_order?: number;
  orientation?: Orientation;
  featured?: boolean;
}

interface LakshyanWorkItem {
  id: number;
  type: "image" | "video";
  image_url?: string;
  video_url?: string;
  name: string;
  role?: string;
  testimonial: string;
  display_order?: number;

  card_bg_color?: string;
  card_border_radius?: number;
  card_shadow?: boolean;

  media_height?: number;
  media_border_radius?: number;

  name_color?: string;
  name_font_size?: number;
  role_color?: string;
  role_font_size?: number;
  text_color?: string;
  text_font_size?: number;
}

/* ------------------------------------------------------------------
   HELPERS – GALLERY
------------------------------------------------------------------- */

async function readGallery(): Promise<GalleryItem[]> {
  try {
    const raw = await fs.readFile(galleryFile, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err: any) {
    if (err.code === "ENOENT") {
      // file not found → treat as empty list
      return [];
    }
    throw err;
  }
}

async function writeGallery(items: GalleryItem[]) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(galleryFile, JSON.stringify(items, null, 2), "utf-8");
}

/* ------------------------------------------------------------------
   HELPERS – LAKSHYANS AT WORK
------------------------------------------------------------------- */

async function readLakshyans(): Promise<LakshyanWorkItem[]> {
  try {
    const raw = await fs.readFile(lakshyansFile, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err: any) {
    if (err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeLakshyans(items: LakshyanWorkItem[]) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(lakshyansFile, JSON.stringify(items, null, 2), "utf-8");
}

/* ------------------------------------------------------------------
   ROUTER
------------------------------------------------------------------- */

const router = Router();

/* ------------------------------------------------------------------
   PUBLIC ROUTES (no auth) – frontend can read content
------------------------------------------------------------------- */

// hero
router.get("/hero", getHeroSection);

// core values
router.get("/core-values", getCoreValues);

// leaders
router.get("/leaders", getLeaders);

// jobs
router.get("/jobs", getJobs);

// life at lakshya
router.get("/life-at-lakshya", getLifeAtLakshya);

// glimpse of lakshya
router.get("/glimpse", getGlimpseOfLakshya);

// perks
router.get("/perks", getPerks);

// what makes different
router.get("/what-makes-different", getWhatMakesDifferent);

// news
router.get("/news", getNews);

// contact form submit (public)
router.post("/contact", submitContact);

// ⭐ GALLERY – PUBLIC GET (used by career page + /gallery page)
router.get("/gallery-media", async (_req, res) => {
  try {
    const items = await readGallery();
    res.json(items);
  } catch (err) {
    console.error("GET /gallery-media failed:", err);
    res.status(500).json({ error: "Failed to load gallery" });
  }
});

// ⭐ LAKSHYANS AT WORK – PUBLIC GET
router.get("/lakshyans-work", async (_req, res) => {
  try {
    const items = await readLakshyans();
    const sorted = items.sort(
      (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
    );
    res.json(sorted);
  } catch (err) {
    console.error("GET /lakshyans-work failed:", err);
    res.status(500).json({ error: "Failed to load testimonials" });
  }
});

/* ------------------------------------------------------------------
   ADMIN-ONLY ROUTES (CMS editing)
   All routes below require a valid JWT with role = 'admin'
------------------------------------------------------------------- */

router.use(authenticateToken, requireAdmin);

// hero
router.put("/hero", updateHeroSection);

// core values
router.post("/core-values", createCoreValue);
router.put("/core-values/:id", updateCoreValue);
router.delete("/core-values/:id", deleteCoreValue);

// leaders
router.post("/leaders", createLeader);
router.put("/leaders/:id", updateLeader);
router.delete("/leaders/:id", deleteLeader);

// jobs
router.post("/jobs", createJob);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);

// life at lakshya
router.post("/life-at-lakshya", createLifeAtLakshya);
router.put("/life-at-lakshya/:id", updateLifeAtLakshya);
router.delete("/life-at-lakshya/:id", deleteLifeAtLakshya);

// glimpse of lakshya
router.post("/glimpse", createGlimpseOfLakshya);
router.put("/glimpse/:id", updateGlimpseOfLakshya);
router.delete("/glimpse/:id", deleteGlimpseOfLakshya);

// perks
router.post("/perks", createPerk);
router.put("/perks/:id", updatePerk);
router.delete("/perks/:id", deletePerk);

// what makes different
router.post("/what-makes-different", createWhatMakesDifferent);
router.put("/what-makes-different/:id", updateWhatMakesDifferent);
router.delete("/what-makes-different/:id", deleteWhatMakesDifferent);

// news
router.post("/news", createNews);
router.put("/news/:id", updateNews);
router.delete("/news/:id", deleteNews);

// contact submissions list (admin only)
router.get("/contact", getContactSubmissions);

/* ---------- GALLERY – ADMIN CRUD (uses gallery_media.json) ---------- */

// POST /api/cms/gallery-media
router.post("/gallery-media", async (req, res) => {
  try {
    const items = await readGallery();

    const {
      title,
      image,
      type = "image",
      video_url,
      display_order,
      orientation = "landscape",
      featured = false,
    } = req.body || {};

    if (type === "image" && !image) {
      return res
        .status(400)
        .json({ error: "Image URL is required for image type." });
    }
    if (type === "video" && !video_url) {
      return res
        .status(400)
        .json({ error: "Video URL is required for video type." });
    }

    const maxId = items.reduce(
      (max, item) => Math.max(max, item.id || 0),
      0
    );
    const id = maxId + 1;

    const newItem: GalleryItem = {
      id,
      title,
      image,
      type,
      video_url,
      orientation,
      featured,
      display_order:
        typeof display_order === "number" ? display_order : items.length,
    };

    items.push(newItem);
    await writeGallery(items);

    res.status(201).json(newItem);
  } catch (err) {
    console.error("POST /gallery-media failed:", err);
    res.status(500).json({ error: "Failed to create gallery item" });
  }
});

// PUT /api/cms/gallery-media/:id
router.put("/gallery-media/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const items = await readGallery();

    const index = items.findIndex((i) => i.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Gallery item not found" });
    }

    const current = items[index];

    const {
      title,
      image,
      type = current.type || "image",
      video_url,
      display_order,
      orientation,
      featured,
    } = req.body || {};

    const updated: GalleryItem = {
      ...current,
      title: title ?? current.title,
      image: image ?? current.image,
      type,
      video_url: video_url ?? current.video_url,
      orientation:
        (orientation as Orientation) ?? current.orientation ?? "landscape",
      featured:
        typeof featured === "boolean" ? featured : current.featured,
      display_order:
        typeof display_order === "number"
          ? display_order
          : current.display_order,
    };

    items[index] = updated;
    await writeGallery(items);

    res.json(updated);
  } catch (err) {
    console.error("PUT /gallery-media/:id failed:", err);
    res.status(500).json({ error: "Failed to update gallery item" });
  }
});

// DELETE /api/cms/gallery-media/:id
router.delete("/gallery-media/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const items = await readGallery();

    const filtered = items.filter((i) => i.id !== id);
    if (filtered.length === items.length) {
      return res.status(404).json({ error: "Gallery item not found" });
    }

    await writeGallery(filtered);
    res.status(204).send();
  } catch (err) {
    console.error("DELETE /gallery-media/:id failed:", err);
    res.status(500).json({ error: "Failed to delete gallery item" });
  }
});

/* ---------- LAKSHYANS AT WORK – ADMIN CRUD (lakshyans_work.json) --- */

// POST /api/cms/lakshyans-work
router.post("/lakshyans-work", async (req, res) => {
  try {
    const items = await readLakshyans();

    const {
      type = "image",
      image_url,
      video_url,
      name,
      role,
      testimonial,
      display_order,
      card_bg_color,
      card_border_radius,
      card_shadow,
      media_height,
      media_border_radius,
      name_color,
      name_font_size,
      role_color,
      role_font_size,
      text_color,
      text_font_size,
    } = req.body || {};

    if (!name || !testimonial) {
      return res
        .status(400)
        .json({ error: "Name and testimonial are required." });
    }

    if (type === "image" && !image_url) {
      return res
        .status(400)
        .json({ error: "Image URL is required for image type." });
    }
    if (type === "video" && !video_url) {
      return res
        .status(400)
        .json({ error: "Video URL is required for video type." });
    }

    const maxId = items.reduce(
      (max, item) => Math.max(max, item.id || 0),
      0
    );
    const id = maxId + 1;

    const newItem: LakshyanWorkItem = {
      id,
      type,
      image_url,
      video_url,
      name,
      role,
      testimonial,
      display_order:
        typeof display_order === "number" ? display_order : items.length,
      card_bg_color,
      card_border_radius,
      card_shadow,
      media_height,
      media_border_radius,
      name_color,
      name_font_size,
      role_color,
      role_font_size,
      text_color,
      text_font_size,
    };

    items.push(newItem);
    await writeLakshyans(items);

    res.status(201).json(newItem);
  } catch (err) {
    console.error("POST /lakshyans-work failed:", err);
    res.status(500).json({ error: "Failed to create testimonial" });
  }
});

// PUT /api/cms/lakshyans-work/:id
router.put("/lakshyans-work/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const items = await readLakshyans();

    const index = items.findIndex((i) => i.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    const current = items[index];

    const updated: LakshyanWorkItem = {
      ...current,
      ...req.body,
      id: current.id, // never change id
    };

    items[index] = updated;
    await writeLakshyans(items);

    res.json(updated);
  } catch (err) {
    console.error("PUT /lakshyans-work/:id failed:", err);
    res.status(500).json({ error: "Failed to update testimonial" });
  }
});

// DELETE /api/cms/lakshyans-work/:id
router.delete("/lakshyans-work/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const items = await readLakshyans();

    const filtered = items.filter((i) => i.id !== id);
    if (filtered.length === items.length) {
      return res.status(404).json({ error: "Testimonial not found" });
    }

    await writeLakshyans(filtered);
    res.status(204).send();
  } catch (err) {
    console.error("DELETE /lakshyans-work/:id failed:", err);
    res.status(500).json({ error: "Failed to delete testimonial" });
  }
});

export default router;
