import express from 'express';
import { registerUser, loginUser, getUser } from '../controllers/authController.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', registerUser);

// POST /api/auth/login
router.post('/login', loginUser);

// GET /api/auth/me (requires ?id=USER_ID for now)
router.get('/me', getUser);

export default router;