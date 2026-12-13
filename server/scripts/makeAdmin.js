
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import User from "../models/User.js";

dotenv.config();

const ADMIN_EMAIL = "td534975@gmail.com";

const makeAdmin = async () => {
  try {
    const connected = await connectDB();

    if (!connected) {
      throw new Error("Database connection failed. No changes made.");
    }

    const user = await User.findOne({ email: ADMIN_EMAIL });

    if (!user) {
      console.log("User not found. No changes made.");
      return;
    }

    if (user.role === "admin") {
      console.log("This account is already an admin.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Admin role assigned successfully!");
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

makeAdmin();
