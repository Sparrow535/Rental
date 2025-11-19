import express from "express";
import multer from "multer";
import fs from "fs";

import path from "path";
import { validationResult } from "express-validator";
import { requireAuth } from "../middleware/auth.js";
import Item from "../models/Item.js";
import { validateItemCreate } from "../utils/validators.js";
import { sanitizeInput } from "../utils/security.js";

const router = express.Router();

// Multer storage for item images
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.resolve("uploads"));
  },
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});
const upload = multer({ storage });

// Create item
router.post(
  "/",
  requireAuth,
  upload.array("images", 5),
  validateItemCreate,
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const uploaded = (req.files || []).map(
        (f) => `/uploads/${path.basename(f.path)}`
      );
      const coverIndex = Number.isInteger(Number(req.body.coverIndex))
        ? Math.max(
            0,
            Math.min(uploaded.length - 1, Number(req.body.coverIndex))
          )
        : 0;

      const payload = {
        ...req.body,
        owner: req.user.id,
        images: uploaded,
        coverIndex,
      };
      ["title", "description", "category", "city"].forEach((key) => {
        if (payload[key]) payload[key] = sanitizeInput(payload[key]);
      });
      const item = await Item.create(payload);
      res.status(201).json({ item });
    } catch (e) {
      next(e);
    }
  }
);

// Query/search items
router.get("/", async (req, res, next) => {
  try {
    const {
      q, // keyword
      category,
      city,
      minPrice,
      maxPrice,
      startDate, // availability window start (optional)
      endDate, // availability window end (optional)
      page = 1,
      limit = 24,
    } = req.query;

    const where = {};

    // Keyword on title/description
    if (q) {
      where.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }

    if (category) where.category = category;
    if (city) where.city = { $regex: `^${city}$`, $options: "i" }; // case-insensitive exact city

    // Price range
    if (minPrice || maxPrice) {
      where.pricePerDay = {};
      if (minPrice) where.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) where.pricePerDay.$lte = Number(maxPrice);
    }

    // Availability overlap logic:
    // If the item has an availability window (availableFrom/availableTo),
    // we keep items whose window intersects the requested [startDate, endDate].
    // If the item has NO window set, we treat it as "generally available".
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      // Items with no window
      const noWindow = {
        $and: [
          {
            $or: [
              { availableFrom: { $exists: false } },
              { availableFrom: null },
            ],
          },
          { $or: [{ availableTo: { $exists: false } }, { availableTo: null }] },
        ],
      };

      // Items with window must intersect the requested window
      const hasWindow = { $and: [] };

      // Intersection conditions:
      // (availableFrom <= end) AND (availableTo >= start)
      // guard if only one side provided
      if (end) {
        hasWindow.$and.push({
          $or: [
            { availableFrom: { $lte: end } },
            { availableFrom: null },
            { availableFrom: { $exists: false } },
          ],
        });
      }
      if (start) {
        hasWindow.$and.push({
          $or: [
            { availableTo: { $gte: start } },
            { availableTo: null },
            { availableTo: { $exists: false } },
          ],
        });
      }

      // If start or end wasn’t provided, $and might be empty; handle that:
      const hasWindowClause = hasWindow.$and.length ? hasWindow : {};

      where.$or = (where.$or || []).concat([
        noWindow,
        {
          $and: [
            // explicitly has some window set
            {
              $or: [
                { availableFrom: { $ne: null } },
                { availableTo: { $ne: null } },
              ],
            },
            hasWindowClause,
          ],
        },
      ]);
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Item.find(where)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("owner", "name city phone avatarUrl _id"),
      Item.countDocuments(where),
    ]);

    res.json({
      items,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (e) {
    next(e);
  }
});

// Item detail
router.get("/:id", async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      "owner",
      "name city phone avatarUrl _id"
    );

    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ item });
  } catch (e) {
    next(e);
  }
});

// UPDATE item (with keepImages + new uploads)
router.put(
  "/:id",
  requireAuth,
  (req, res, next) =>
    upload.array("images", 5)(req, res, (err) => {
      if (err)
        return res
          .status(400)
          .json({ message: err.message || "Upload failed" });
      next();
    }),
  async (req, res, next) => {
    try {
      const item = await Item.findById(req.params.id);
      if (!item) return res.status(404).json({ message: "Item not found" });
      if (
        String(item.owner) !== String(req.user.id) &&
        req.user.role !== "admin"
      )
        return res.status(403).json({ message: "Forbidden" });

      // Parse keepImages array from form-data (JSON string)
      let keepImages = [];
      if (req.body.keepImages) {
        try {
          keepImages = JSON.parse(req.body.keepImages);
        } catch (_) {
          keepImages = [];
        }
      }

      // build newImages from uploaded files
      const newImages = (req.files || []).map(
        (f) => `/uploads/${path.basename(f.path)}`
      );

      // images to delete = old ones not present in keepImages
      const toDelete = (item.images || []).filter(
        (p) => !keepImages.includes(p)
      );

      // update fields
      const fields = [
        "title",
        "description",
        "category",
        "pricePerDay",
        "deposit",
        "city",
        "availableFrom",
        "availableTo",
      ];
      fields.forEach((k) => {
        if (k in req.body) {
          if (["pricePerDay", "deposit"].includes(k)) {
            item[k] = req.body[k] === "" ? undefined : Number(req.body[k]);
          } else if (["availableFrom", "availableTo"].includes(k)) {
            item[k] = req.body[k] ? new Date(req.body[k]) : undefined;
          } else {
            item[k] = sanitizeInput(req.body[k]);
          }
        }
      });

      // merge images (keep + new)
      item.images = [...keepImages, ...newImages];

      // set/validate coverIndex relative to merged array
      let coverIndex = 0;
      if (req.body.coverIndex !== undefined) {
        const n = Number(req.body.coverIndex);
        if (Number.isInteger(n))
          coverIndex = Math.max(0, Math.min(item.images.length - 1, n));
      } else {
        // if user didn’t send one and current cover goes out of range after deletions,
        // clamp it to 0
        coverIndex = Math.max(
          0,
          Math.min(item.images.length - 1, item.coverIndex || 0)
        );
      }
      item.coverIndex = coverIndex;

      await item.save();

      // physically delete removed files (best-effort)
      for (const p of toDelete) {
        const abs = path.join(__dirname, "..", p.replace(/^\//, "")); // from /uploads/xx -> server/uploads/xx
        fs.promises.unlink(abs).catch(() => {});
      }

      res.json({ item });
    } catch (e) {
      next(e);
    }
  }
);

// Delete item
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.owner.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    await item.deleteOne();
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
});

// Owner's items
router.get("/mine/list", requireAuth, async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .populate("owner", "name city phone avatarUrl _id");

    res.json({ items });
  } catch (e) {
    next(e);
  }
});

export default router;
