import prisma from '../utils/prisma.js';
import { sendEmail } from '../mail/sendEmail.js';
import { randomInt } from 'crypto';

// Generate a 4-digit OTP
const generateOTP = () => randomInt(1000, 9999).toString();

// Signup and send OTP
export const signup = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'Email already registered' });

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    // Create User and Student records together
    const user = await prisma.user.create({
      data: {
        email,
        otp,
        otpExpires,
        isVerified: false,
      },
    });

    // Create a corresponding Student record with minimal data
    await prisma.student.create({
      data: {
        userId: user.id,
        enrollmentYear: new Date().getFullYear(), // Default to current year
        department: 'Default Department', // Set a default or make configurable
      },
    });

    await sendEmail(email, 'Your OTP for Verification', `Your OTP is: ${otp}. It expires in 5 minutes.`);
    res.status(200).json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

// Verify OTP
export const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.otp !== otp || new Date() > user.otpExpires) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    await prisma.user.update({
      where: { email },
      data: { otp: null, otpExpires: null },
    });
    res.status(200).json({ message: 'OTP verified. Please set your password' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
};

// Set password
export const setPassword = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.isVerified) return res.status(400).json({ error: 'User not found or already verified' });

    await prisma.user.update({
      where: { email },
      data: { password, isVerified: true },
    });
    res.status(200).json({ message: 'Password set successfully. Account verified' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to set password' });
  }
};

// Login
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  try {
    // Temporary dean login for testing
    if ((email === 'dean' || email === 'dean@charusat.edu.in') && password === '1234') {
      return res.status(200).json({ 
        message: 'Login successful',
        user: {
          id: 'dean-temp-id',
          email: email,
          name: 'Dean User',
          role: 'DEAN'
        },
        token: 'dean-temp-token'
      });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isVerified || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    res.status(200).json({ 
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token: 'student-temp-token'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to login' });
  }
};

// Save Student Profile
export const saveStudentProfile = async (req, res) => {
  const { userEmail, ...profileData } = req.body;
  if (!userEmail) return res.status(400).json({ error: 'User email is required' });

  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user || !user.isVerified) return res.status(400).json({ error: 'User not found or not verified' });

    const student = await prisma.student.findUnique({ where: { userId: user.id } });
    if (!student) return res.status(404).json({ error: 'Student record not found' });

    const existingProfile = await prisma.studentProfile.findUnique({ where: { studentId: student.id } });
    if (existingProfile) return res.status(400).json({ error: 'Student profile already exists' });

    // Validate required fields
    if (!profileData.studentName) {
      return res.status(400).json({ error: 'Student name is required' });
    }
    if (!profileData.mobileNo || !/^\d{10}$/.test(profileData.mobileNo)) {
      return res.status(400).json({ error: 'Valid mobile number is required' });
    }

    // Create student profile
    const studentProfile = await prisma.studentProfile.create({
      data: {
        studentId: student.id,
        admissionDate: profileData.admissionDate ? new Date(profileData.admissionDate) : null,
        registrationDate: profileData.registrationDate ? new Date(profileData.registrationDate) : null,
        currentSemester: profileData.currentSemester ? parseInt(profileData.currentSemester) : null,
        gender: profileData.gender,
        birthDate: profileData.birthDate ? new Date(profileData.birthDate) : null,
        admissionCastCategory: profileData.admissionCastCategory,
        actualCastCategory: profileData.actualCastCategory,
        nationality: profileData.nationality,
        localFullAddress: profileData.localAddress,
        permanentFullAddress: profileData.permanentAddress,
        country: profileData.country,
        mobileNo: profileData.mobileNo,
        guardianMobileNo: profileData.guardianMobileNo,
        guardianEmail: profileData.guardianEmail,
        personalEmail: profileData.personalEmail,
        isHandicapped: profileData.isHandicapped,
        disability: profileData.disability,
        photoUploaded: profileData.profilePhoto ? true : false, // Assuming profilePhoto indicates upload
        belongsToSamaj: profileData.belongsToSamaj,
        hostelNameAndAddress: profileData.hostelNameAddress,
        aadhaarNumber: profileData.aadhaarNumber,
        pancardNumber: profileData.pancardNumber,
        nameOfGuide: profileData.nameOfGuide,
        scholarshipAmount: profileData.scholarshipAmount ? parseInt(profileData.scholarshipAmount) : null,
        contingencyAmount: profileData.contingencyAmount ? parseInt(profileData.contingencyAmount) : null,
        scholarshipType: profileData.scholarshipType,
        ugcId: profileData.ugcId,
      },
    });

    res.status(201).json({ message: 'Student profile saved successfully', studentId: student.id });
  } catch (error) {
    console.error('Save student profile error:', error.message);
    res.status(500).json({ error: 'Failed to save student profile' });
  }
};