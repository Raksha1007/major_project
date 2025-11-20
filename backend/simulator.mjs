import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Station from './models/Station.js'; // Imports from your 'models' folder

// Load environment variables
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const OCCUPANCY_BIAS = 0.6; // 60% chance of "Occupied"
const UPDATE_INTERVAL = 20000; // 20000ms = 20 seconds

// Helper function to sleep
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Connects to the DB, fetches all stations, and updates their
 * status and busy rate based on the random generator.
 */
const updateStationStatus = async () => {
  try {
    // Get all stations
    // We select only the fields we need for the update
    const stations = await Station.find({}, 'id total_checks total_occupied');
    
    if (stations.length === 0) {
      console.log("Simulator: No stations found. DB might be empty. Waiting...");
      return;
    }
    
    // We will prepare a list of operations to send to the DB at once
    const bulkOperations = [];

    for (const station of stations) {
      // 1. Generate new status
      const isOccupied = Math.random() < OCCUPANCY_BIAS;
      const newStatus = isOccupied ? "Occupied" : "Available";

      // 2. Update historical counts
      const newTotalChecks = station.total_checks + 1;
      const newTotalOccupied = station.total_occupied + (isOccupied ? 1 : 0);

      // 3. Calculate new busy rate (avoids division by zero)
      const newBusyRate = (newTotalOccupied / newTotalChecks);

      // 4. Create the update operation for this station
      bulkOperations.push({
        updateOne: {
          filter: { id: station.id },
          update: {
            $set: {
              status: newStatus,
              busy: newBusyRate,
              total_checks: newTotalChecks,
              total_occupied: newTotalOccupied
            }
          }
        }
      });
    }

    // 5. Apply all updates at once for efficiency
    await Station.bulkWrite(bulkOperations);
    
    const firstStatus = bulkOperations[0]?.updateOne?.update?.$set?.status || 'N/A';
    console.log(`Simulator: Updated ${bulkOperations.length} stations. (e.g., Station 1 is ${firstStatus})`);

  } catch (error) {
    console.error("Simulator: Error during update:", error);
  }
};

/**
 * Main function to start the simulator loop
 */
const startSimulator = async () => {
  try {
    if (!MONGO_URI) {
      console.error("Simulator: MongoDB URI not found. Please set MONGO_URI in your .env file.");
      process.exit(1);
    }
    console.log("Simulator: Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Simulator: Connected.");
    
    console.log(`Starting fake model simulator...`);
    console.log(`Will update statuses every ${UPDATE_INTERVAL / 1000} seconds with a ${OCCUPANCY_BIAS * 100}% 'Occupied' bias.`);

    // Run the update loop indefinitely
    while (true) {
      await updateStationStatus();
      await delay(UPDATE_INTERVAL);
    }

  } catch (error) {
    console.error("Simulator: Failed to connect to MongoDB. Exiting.", error);
    process.exit(1);
  }
};

// Run the simulator
startSimulator();