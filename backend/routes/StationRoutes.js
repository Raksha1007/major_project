import express from 'express';
import { getStations } from '../controllers/SationControllers.js';

const router = express.Router();

// Define the route
// GET /api/stations/
router.get('/', getStations);

export default router;