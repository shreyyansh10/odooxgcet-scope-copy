import express from 'express';
import { signup, verifyOTP, setPassword, login, saveStudentProfile } from '../controllers/authController.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/verify-otp', verifyOTP);
router.post('/set-password', setPassword);
router.post('/login', login);
router.post('/student/saveStudentProfile', saveStudentProfile);

export default router;