import { Router } from "express";
import { body, validationResult } from "express-validator";
import Rental from "../models/Rental.js";
import Item from "../models/Item.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { sanitizeInput } from "../utils/security.js";

const router = Router();

/**
 * POST /api/rentals
 * body: { itemId, startDate, endDate }
 * - requires auth
 * - cannot rent your own item
 * - dates must be valid and in the future
 * - no overlap with existing APPROVED or PENDING rentals on this item
 */
router.post(
  "/",
  requireAuth,
  [
    body("itemId").isMongoId().withMessage("Valid itemId is required"),
    body("startDate").isISO8601().withMessage("Valid startDate is required"),
    body("endDate").isISO8601().withMessage("Valid endDate is required"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ message: "Invalid payload", errors: errors.array() });
      }

      const { itemId, startDate, endDate } = req.body;
      const item = await Item.findById(itemId);
      if (!item) return res.status(404).json({ message: "Item not found" });

      // Block self-rental
      if (String(item.owner) === String(req.user.id)) {
        return res
          .status(400)
          .json({ message: "You can't request your own item" });
      }

      const start = new Date(startDate);
      const end = new Date(endDate);
      if (
        !(start instanceof Date) ||
        isNaN(start) ||
        !(end instanceof Date) ||
        isNaN(end)
      ) {
        return res.status(400).json({ message: "Invalid dates" });
      }
      if (end <= start)
        return res
          .status(400)
          .json({ message: "End date must be after start date" });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (start < today)
        return res
          .status(400)
          .json({ message: "Start date must be today or later" });

      // If item has availability window, ensure request fits inside it
      if (item.availableFrom && start < item.availableFrom) {
        return res
          .status(400)
          .json({ message: "Requested start is before item availability" });
      }
      if (item.availableTo && end > item.availableTo) {
        return res
          .status(400)
          .json({ message: "Requested end exceeds item availability" });
      }

      // Overlap check with existing rentals (PENDING/APPROVED)
      // overlap when new.start <= r.end && new.end >= r.start
      const overlapping = await Rental.findOne({
        item: item._id,
        status: { $in: ["PENDING", "APPROVED"] },
        $and: [{ startDate: { $lte: end } }, { endDate: { $gte: start } }],
      });

      if (overlapping) {
        return res
          .status(409)
          .json({ message: "Those dates conflict with an existing booking" });
      }

      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      const rental = await Rental.create({
        item: item._id,
        renter: req.user.id,
        owner: item.owner,
        startDate: start,
        endDate: end,
        days,
        pricePerDay: item.pricePerDay,
        status: "PENDING",
      });

      res.status(201).json({ rental });
    } catch (e) {
      next(e);
    }
  }
);

// List rentals where I am the RENTER
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const rentals = await Rental.find({ renter: req.user.id })
      .sort({ createdAt: -1 })
      .populate({
        path: "item",
        select: "title images coverIndex pricePerDay owner",
        populate: { path: "owner", select: "name phone city avatarUrl _id" },
      })
      .populate({ path: "owner", select: "name phone city avatarUrl _id" }); // the owner of the item (contact you’ll show)
    res.json({ rentals });
  } catch (e) {
    next(e);
  }
});

// List rentals where I am the OWNER (incoming requests for my items)
router.get("/incoming", requireAuth, async (req, res, next) => {
  try {
    const rentals = await Rental.find({ owner: req.user.id })
      .sort({ createdAt: -1 })
      .populate({
        path: "item",
        select: "title images coverIndex pricePerDay owner",
        populate: { path: "owner", select: "name phone city avatarUrl _id" },
      })
      .populate({ path: "renter", select: "name phone city avatarUrl _id" }); // renter contact!
    res.json({ rentals });
  } catch (e) {
    next(e);
  }
});

// Update rental status (owner can approve/reject; renter can cancel)
router.patch(
  "/:id/status",
  requireAuth,
  [body("action").isIn(["APPROVE", "REJECT", "CANCEL"])],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const action = sanitizeInput(req.body.action).toUpperCase();
      const rental = await Rental.findById(req.params.id).populate({
        path: "item",
        select: "owner",
      });

      if (!rental) return res.status(404).json({ message: "Rental not found" });

      const isOwner = String(rental.owner) === String(req.user.id);
      const isRenter = String(rental.renter) === String(req.user.id);

      if (action === "APPROVE" || action === "REJECT") {
        if (!isOwner && req.user.role !== "admin")
          return res
            .status(403)
            .json({ message: "Only owner can approve/reject" });
        if (rental.status !== "PENDING")
          return res.status(400).json({ message: "Already decided" });
        rental.status = action === "APPROVE" ? "APPROVED" : "REJECTED";
      } else if (action === "CANCEL") {
        if (!isRenter && req.user.role !== "admin")
          return res.status(403).json({ message: "Only renter can cancel" });
        if (!["PENDING", "APPROVED"].includes(rental.status)) {
          return res
            .status(400)
            .json({ message: "Cannot cancel at this stage" });
        }
        rental.status = "CANCELLED";
      } else {
        return res.status(400).json({ message: "Unknown action" });
      }

      await rental.save();
      res.json({ rental });
    } catch (e) {
      next(e);
    }
  }
);

router.get(
  "/admin/audit",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
    try {
      const rentals = await Rental.find()
        .sort({ createdAt: -1 })
        .populate({
          path: "item",
          select: "title owner",
          populate: { path: "owner", select: "name email city phone _id" },
        })
        .populate("owner", "name email city phone _id")
        .populate("renter", "name email city phone _id");
      res.json({ rentals });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
