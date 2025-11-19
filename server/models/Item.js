import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, index: true },
    pricePerDay: { type: Number, required: true, min: 0 },
    deposit: { type: Number, default: 0 },
    city: String,
    images: [{ type: String }],
    coverIndex: { type: Number, default: 0 },
    availableFrom: Date,
    availableTo: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

itemSchema.index({ title: "text", description: "text" });
itemSchema.index({
  category: 1,
  city: 1,
  pricePerDay: 1,
  availableFrom: 1,
  availableTo: 1,
});

export default mongoose.model("Item", itemSchema);
