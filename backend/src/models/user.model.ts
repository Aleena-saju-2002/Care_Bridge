import { model, Schema } from "mongoose";
import IUser from "../interfaces/models/user.interface";

// Typed with IUser, so the repositories get IUser back (not an unknown type)
const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    dob: {
      type: Date,
    },

    role: {
      type: String,
      enum: ["user", "admin", "hospital"],
      default: "user",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const UserModel = model<IUser>("User", userSchema);

export default UserModel;