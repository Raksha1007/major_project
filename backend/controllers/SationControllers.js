import Station from '../models/Station.js';

/**
 * @desc    Get all charging stations
 * @route   GET /api/stations
 * @access  Public
 */
export const getStations = async (req, res) => {
  try {
    // Find all stations and select only the fields the frontend needs
    const stations = await Station.find({}, 'id name address lat lng status busy -_id');
    
    res.json(stations);
  } catch (error) {
    console.error("Error fetching stations:", error);
    res.status(500).json({ error: "Server error" });
  }
};