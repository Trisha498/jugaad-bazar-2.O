
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// Cookie configuration
const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

// Send authentication cookie
const sendTokenCookie = (res, userId) => {
  const token = generateToken(userId);
  res.cookie("token", token, getCookieOptions());
};

// Format user response
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  college: user.college,
  course: user.course,
  avatar: user.avatar,
  bio: user.bio,
  city: user.city,
  role: user.role,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

// REGISTER
export const registerUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      college,
      course,
    } = req.body;

    // Required field validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Basic email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 60 characters.",
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must contain between 8 and 72 characters.",
      });
    }

    // Check duplicate email
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Always create a student account.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      college: college?.trim() || "",
      course: course?.trim() || "",
      role: "student",
    });

    // Generate authentication cookie
    sendTokenCookie(res, user._id);

    return res.status(201).json({
      success: true,
      message: "Your account has been created successfully!",
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
};

// LOGIN
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Password is excluded by default in the User model.
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been restricted. Contact support.",
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    user.lastLogin = new Date();
    await user.save();

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT
export const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// GET CURRENT LOGGED-IN USER
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.isBlocked) {
      return res.status(401).json({
        success: false,
        message: "Your account is unavailable. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};
