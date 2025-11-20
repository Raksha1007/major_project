import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables (good to have here as a fallback)
dotenv.config();

/**
 * Connects to the MongoDB database.
 */
const connectDB = async () => {
  try {
    // Get the MongoDB connection URI from environment variables
    const MONGO_URI = process.env.MONGO_URI;
    
    if (!MONGO_URI) {
      console.error("MongoDB URI not found. Please set MONGO_URI in your .env file.");
      process.exit(1);
    }

    // Attempt to connect to the database
    const conn = await mongoose.connect(MONGO_URI);
    
    console.log(`Successfully connected to MongoDB: ${conn.connection.host}`);
  } catch (err) {
    // Log the error and exit the application if connection fails
    console.error(`Connection error: ${err.message}`);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;