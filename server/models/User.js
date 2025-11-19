import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { decryptField, encryptField, sanitizeInput } from "../utils/security.js";

const sensitiveString = {
  type: String,
  get: decryptField,
  set: encryptField,
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      set: sanitizeInput,
    },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    phone: sensitiveString,
    city: sensitiveString,
    bio: { type: String, set: sanitizeInput },
    avatarUrl: String,
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.isAdmin = function () {
  return this.role === "admin";
};

export default mongoose.model("User", userSchema);
