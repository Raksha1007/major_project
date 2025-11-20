import User from '../models/User.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, vehicleType } = req.body;

    // 1. Check if all fields are present
    if (!name || !email || !password || !vehicleType) {
      return res.status(400).json({ success: false, message: "Please provide all fields (name, email, password, vehicleType)" });
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // 3. Create new user
    const user = await User.create({
      name,
      email,
      password, // Note: In a production app, you should hash this password (e.g., using bcrypt)
      vehicleType
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          vehicleType: user.vehicleType
        }
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid user data" });
    }

  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @desc    Login user & get details
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });

    // 2. Check user and password match
    // Note: We are doing a simple string comparison here. 
    if (user && user.password === password) {
      res.json({
        success: true,
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          vehicleType: user.vehicleType
        },
        // Placeholder token
        token: "fake-jwt-token-123456" 
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * @desc    Get user profile
 * @route   GET /api/auth/me
 * @access  Public (Testing: Pass ?id=USER_ID in URL)
 */
export const getUser = async (req, res) => {
  try {
    // For testing purposes, we look for ID in the query string (e.g. /api/auth/me?id=123)
    // In a full app, this would come from req.user.id set by authentication middleware
    const userId = req.query.id;

    if (!userId) {
      return res.status(400).json({ success: false, message: "Please provide a user ID (e.g. ?id=...)" });
    }

    const user = await User.findById(userId).select('-password'); // Exclude password from result

    if (user) {
      res.json({
        success: true,
        user
      });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error) {
    console.error("Get User Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};