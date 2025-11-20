import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Station from './models/Station.js'; // Imports from your 'models' folder

// Load environment variables from .env
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MongoDB URI not found. Please set MONGO_URI in your .env file.");
  process.exit(1);
}

// Your initial station data - NOW FROM YOUR SPREADSHEET
const initialStations = [
  { id: 1, name: "JW Marriott Hotel - UB City", address: "Statiq / Hotel", lat: 12.9716, lng: 77.5946 },
  { id: 2, name: "Forum Rexwalk Mall, Brigade Road", address: "GLIDA / Mall Parking", lat: 12.9739, lng: 77.6041 },
  { id: 3, name: "ITC Gardenia Station", address: "Statiq / Hotel", lat: 12.9718, lng: 77.5960 },
  { id: 4, name: "MB Sundaram Motors (Kasturba Rd)", address: "Statiq / Dealership", lat: 12.9734, lng: 77.5939 },
  { id: 5, name: "Nexon EV Service Center (Silk Board)", address: "Tata Power EZ Charge / Service Center", lat: 12.9150, lng: 77.6258 },
  { id: 6, name: "Tata Power - Vivanta Whitefield", address: "Tata Power EZ Charge / Hotel", lat: 12.9863, lng: 77.7470 },
  { id: 7, name: "Mahindra - Mantri Square Mall", address: "Mahindra / Mall Parking", lat: 12.9922, lng: 77.5750 },
  { id: 8, name: "Shell Recharge - Prestige Minsk Square", address: "Shell Recharge / Petrol Pump", lat: 12.9818, lng: 77.5937 },
  { id: 9, name: "BESCOM - SDO Jayanagar", address: "BESCOM / Govt. Office", lat: 12.9234, lng: 77.5835 },
  { id: 10, name: "BESCOM - Vikasa Soudha", address: "BESCOM / Govt. Office", lat: 12.9785, lng: 77.5855 },
  { id: 11, name: "Ather Grid - Indiranagar", address: "Ather Grid / Commercial Area", lat: 12.9774, lng: 77.6404 },
  { id: 12, name: "Ather Grid - Koramangala 6th Block", address: "Ather Grid / Commercial Area", lat: 12.9348, lng: 77.6288 },
  { id: 13, name: "Statiq - Divyasree Chambers", address: "Statiq / Office Complex", lat: 12.9806, lng: 77.6006 },
  { id: 14, name: "Jio-BP Pulse - Begur (Electronic City)", address: "Jio-BP Pulse / Petrol Pump", lat: 12.8791, lng: 77.6534 },
  { id: 15, name: "Kazam - Koramangala", address: "Kazam / Commercial Area", lat: 12.9287, lng: 77.6280 },
  { id: 16, name: "Zeon Charging Station - GT World Mall", address: "Zeon / Mall Parking", lat: 12.9745, lng: 77.5533 },
  { id: 17, name: "ElectricPe - BTM Layout", address: "ElectricPe / Commercial Area", lat: 12.9148, lng: 77.6083 },
  { id: 18, name: "ChargeZone - The Leela Palace", address: "ChargeZone / Hotel", lat: 12.9620, lng: 77.6466 },
  { id: 19, name: "Relux - RMZ Ecoworld (Sarjapur)", address: "Relux / Office Complex", lat: 12.9199, lng: 77.6833 },
  { id: 20, name: "BPCL - COCO (Koramangala)", address: "BPCL / Petrol Pump", lat: 12.9377, lng: 77.6133 },
  { id: 21, name: "Statiq - Prestige Tech Park (Sarjapur)", address: "Statiq / Office Complex", lat: 12.9208, lng: 77.6800 },
  { id: 22, name: "Tata Power - Concorde Motors (Mysore Rd)", address: "Tata Power EZ Charge / Dealership", lat: 12.9467, lng: 77.5303 },
  { id: 23, name: "Ather Grid - Whitefield", address: "Ather Grid / Commercial Area", lat: 12.9716, lng: 77.7497 },
  { id: 24, name: "GOEC - HSR Layout", address: "GOEC / Commercial Area", lat: 12.9121, lng: 77.6446 },
  { id: 25, name: "Jio-BP Pulse - Bellandur", address: "Jio-BP Pulse / Petrol Pump", lat: 12.9261, lng: 77.6750 }
];

/**
 * Connects to DB, clears the stations collection,
 * and inserts the initial data.
 */
const initDB = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.");

    // Clear the existing stations collection
    console.log("Removing old stations...");
    await Station.deleteMany({});
    
    // Insert the new initial stations
    // We add the default fields here
    const stationsToInsert = initialStations.map(s => ({
      ...s,
      status: "Available",
      busy: 0.0,
      total_checks: 0,
      total_occupied: 0
    }));

    console.log("Inserting initial stations...");
    await Station.insertMany(stationsToInsert);

    console.log(`Database initialized with ${stationsToInsert.length} stations.`);

  } catch (error) {
    console.error("Error initializing database:", error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

// Run the function
initDB();