
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import Category from "../models/Category.js";

dotenv.config();

const categories = [
  {
    name: "Books & Notes",
    description: "Academic books, textbooks, notes and study materials.",
    icon: "book-open",
  },
  {
    name: "Electronics",
    description: "Gadgets, calculators, headphones and electronic items.",
    icon: "laptop",
  },
  {
    name: "Fashion",
    description: "Clothing, footwear and fashion essentials.",
    icon: "shirt",
  },
  {
    name: "Stationery",
    description: "Notebooks, pens, art supplies and stationery.",
    icon: "pencil",
  },
  {
    name: "Accessories",
    description: "Bags, watches, jewellery and everyday accessories.",
    icon: "watch",
  },
  {
    name: "Hostel Essentials",
    description: "Useful items for hostel and everyday campus life.",
    icon: "house",
  },
  {
    name: "Sports & Fitness",
    description: "Sports equipment and fitness accessories.",
    icon: "dumbbell",
  },
  {
    name: "Others",
    description: "Other useful items for students.",
    icon: "package",
  },
];

const seedCategories = async () => {
  try {
    const connected = await connectDB();

    if (!connected) {
      throw new Error("Database connection failed.");
    }

    for (const category of categories) {
      const existing = await Category.findOne({
        $or: [
          { name: category.name },
          { slug: category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") },
        ],
      });

      if (existing) {
        console.log(`Already exists: ${category.name}`);
        continue;
      }

      await Category.create({
        ...category,
        slug: category.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        createdBy: null,
      });

      console.log(`Created: ${category.name}`);
    }

    console.log("\nCategory seeding completed!");
  } catch (error) {
    console.error("Category seeding failed:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedCategories();
