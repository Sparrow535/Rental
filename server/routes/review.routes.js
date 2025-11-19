import express from "express";
import { body, validationResult } from "express-validator";
import { requireAuth } from "../middleware/auth.js";
import Rental from "../models/Rental.js";
import Review from "../models/Review.js";
import { sanitizeInput } from "../utils/security.js";

const router = express.Router();

router.post(
  "/",
  requireAuth,
  [
    body("rentalId").isMongoId(),
    body("rating").isInt({ min: 1, max: 5 }),
    body("comment").optional().isString(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const { rentalId, rating, comment } = req.body;
      const rental = await Rental.findById(rentalId).populate(
        "item owner renter"
      );
      if (!rental || rental.status !== "completed")
        return res
          .status(400)
          .json({ message: "Review allowed only after completion" });
      if (rental.renter.toString() !== req.user.id)
        return res.status(403).json({ message: "Forbidden" });

      const exists = await Review.findOne({
        rental: rentalId,
        reviewer: req.user.id,
      });
      if (exists) return res.status(409).json({ message: "Already reviewed" });

      const review = await Review.create({
        rental: rental._id,
        reviewer: req.user.id,
        reviewee: rental.owner,
        item: rental.item,
        rating,
        comment: sanitizeInput(comment),
      });
      res.status(201).json({ review });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
