import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, index: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, default: "" },
    bio: { type: String, trim: true, maxlength: 300, default: "" },
    travelInterests: [{ type: String, enum: ["Adventure", "Beaches", "Culture", "Food", "Nature", "Relaxation", "Shopping"] }],
    preferredCurrency: { type: String, enum: ["INR", "USD", "EUR", "GBP"], default: "INR" },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
);

userSchema.index({ email: 1 }, { unique: true });
const User = mongoose.model("User", userSchema);
export default User;
