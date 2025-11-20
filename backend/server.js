import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import stationRoutes from './routes/StationRoutes.js'; // <-- Import your new routes
import authRoutes from './routes/authRoutes.js'

// Load environment variables from .env file
dotenv.config();

// --- Connect to Database ---
// Call the connect function right at the start
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// --- Middleware ---
// Enable CORS for all routes (allows your React app to make requests)
app.use(cors()); 
// Enable the server to read JSON from request bodies
app.use(express.json()); 

// --- API Routes ---
// Tell the app to use your station routes
// Any request to /api/stations will be handled by the 'stationRoutes' router
app.use('/api/stations', stationRoutes);
//auth

app.use('/api/auth',authRoutes)

// --- Start the server --
app.listen(PORT, () => {
  console.log(`Backend API server running at http://127.0.0.1:${PORT}`);
});