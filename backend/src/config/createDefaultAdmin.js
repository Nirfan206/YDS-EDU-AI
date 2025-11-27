const User = require("../models/User.model");
const bcrypt = require("bcryptjs");

async function createDefaultAdmin() {
  try {
    // -------------------------------------------
    // Default Admin credentials from .env
    // -------------------------------------------
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || "admin@yds.com";
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123";

    // -------------------------------------------
    // Check if admin exists
    // -------------------------------------------
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      console.log("✔ Default Admin already exists");
      return;
    }

    // -------------------------------------------
    // Hash password
    // -------------------------------------------
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // -------------------------------------------
    // Create admin
    // -------------------------------------------
    await User.create({
      name: "Super Admin",
      email: adminEmail,
      password: hashedPassword,
      roles: ["SUPER_ADMIN"],
      activeRole: "SUPER_ADMIN",
    });

    console.log("🔥 Default Admin Created Successfully!");

    // Do NOT print password in production
    if (process.env.NODE_ENV !== "production") {
      console.log("Login Email:", adminEmail);
      console.log("Password:", adminPassword);
    } else {
      console.log("Admin credentials stored safely. (Not displayed in production)");
    }

  } catch (error) {
    console.error("❌ Error creating default admin:", error);
  }
}

module.exports = createDefaultAdmin;
