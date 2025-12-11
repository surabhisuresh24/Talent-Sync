// server/src/galleryMediaRoutes.ts
import { Router } from "express";
import path from "path";
import fs from "fs/promises";

const router = Router();

// Resolve server/data folder (adjust if your structure is different)
const dataDir = path.join(__dirname, "..", "data");
const galleryFile = path.join(dataDir, "gallery_media.json");

interface GalleryItem {
  id: number;
  title?: string;
  image?: string;
  type?: "image" | "video";
  video_url?: string;
  display_order?: number;
  orientation?: "portrait" | "landscape";
  featured?: boolean;
}

async function readGallery(): Promise<GalleryItem[]> {
  try {
    const raw = await fs.readFile(galleryFile, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err: any) {
    // if file not found, treat as empty list
    if (err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeGallery(items: GalleryItem[]) {
  await fs.writeFile(galleryFile, JSON.stringify(items, null, 2), "utf-8");
}

/**
 * GET /api/cms/gallery-media
 * Returns full gallery list
 */
router.get("/gallery-media", async (_req, res) => {
  try {
    const items = await readGallery();
    res.json(items);
  } catch (err) {
    console.error("GET /gallery-media failed:", err);
    res.status(500).json({ error: "Failed to load gallery" });
  }
});

/**
 * POST /api/cms/gallery-media
 * Create new item
 */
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

    // Simple validation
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

    const maxId = items.reduce((max, item) => Math.max(max, item.id || 0), 0);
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

/**
 * PUT /api/cms/gallery-media/:id
 * Update existing item
 */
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
      orientation: (orientation as any) ?? current.orientation ?? "landscape",
      featured: typeof featured === "boolean" ? featured : current.featured,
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

/**
 * DELETE /api/cms/gallery-media/:id
 */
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

export default router;
