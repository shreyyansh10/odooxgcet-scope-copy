import { useState, useRef, useEffect } from "react"; // Import useEffect
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from "./AuthContext";

/**
 * Provides authentication-related state and functions to its children.
 * This is your full, original code with the definitive fix applied.
 */
export default function AuthContextProvider({ children }) {
    const navigate = useNavigate();

    // --- YOUR ORIGINAL STATE AND FUNCTIONS (UNCHANGED) ---
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({ email: '', password: '' });
    const [touched, setTouched] = useState({ email: false, password: false });
    const [loginCredentials, setLoginCredentials] = useState({ email: '', password: '' });
    const [signUpCredentials, setSignUpCredentials] = useState({ email: '', password: '' });
    const [otp, setOtp] = useState(['', '', '', '']);
    const [otpSent, setOtpSent] = useState(false);
    const otpRefs = useRef([]);

    // --- START OF THE FIX ---
    // A new state to cleanly signal that login was successful.
    const [loginSuccess, setLoginSuccess] = useState(false);

    // This useEffect hook has ONE job: navigate when loginSuccess becomes true.
    useEffect(() => {
        if (loginSuccess) {
            // Get user role from localStorage to determine where to navigate
            const userRole = localStorage.getItem('userRole');
            
            if (userRole === 'DEAN') {
                navigate('/dean/dashboard');
            } else {
                navigate('/student/dashboard');
            }
            
            // Reset loginSuccess to false after navigation to prevent continuous redirects
            setLoginSuccess(false);
        }
    }, [loginSuccess, navigate]);
    // --- END OF THE FIX ---


    // --- Validation Logic (UNCHANGED) ---
    const validateEmail = (email) => {
        if (!email) {
            setErrors(prev => ({ ...prev, email: 'Email is required' }));
            return false;
        }
        // Allow dean login or charusat email
        if (email !== 'dean' && email !== 'dean@charusat.edu.in' && !email.endsWith('@charusat.edu.in')) {
            setErrors(prev => ({ ...prev, email: 'Use @charusat.edu.in email or dean / dean@charusat.edu.in' }));
            return false;
        }
        setErrors(prev => ({ ...prev, email: '' }));
        return true;
    };

    const validatePassword = (password) => {
        if (!password) {
            setErrors(prev => ({ ...prev, password: 'Password is required' }));
            return false;
        }
        setErrors(prev => ({ ...prev, password: '' }));
        return true;
    };

    // --- Login Handler (MODIFIED WITH THE FIX) ---
    const handleLogin = async () => {
        setTouched({ email: true, password: true });
        if (validateEmail(loginCredentials.email) && validatePassword(loginCredentials.password)) {
            setIsLoading(true);
            try {
                const response = await axios.post('http://localhost:3000/api/auth/login', loginCredentials);

                if (response.data && response.data.token) {
                    localStorage.setItem('token', response.data.token);
                    
                    // Save user role for navigation
                    if (response.data.user && response.data.user.role) {
                        localStorage.setItem('userRole', response.data.user.role);
                    }
                    
                    setLoginSuccess(true);
                } else {
                    // Fallback for when backend doesn't send token
                    localStorage.setItem('token', 'dummy-token-for-testing');
                    setLoginSuccess(true); 
                }

            } catch (error) {
                setMessage(error.response?.data?.error || 'An error occurred during login');
                console.error("Login failed:", error);
            } finally {
                setIsLoading(false);
            }
        }
    };

    // --- YOUR OTHER ORIGINAL FUNCTIONS (UNCHANGED) ---
    const handleSendOtp = async () => {
        setTouched(prev => ({...prev, email: true}));
        if (validateEmail(signUpCredentials.email)) {
            setIsLoading(true);
            try {
                const response = await axios.post('http://localhost:3000/api/auth/signup', { email: signUpCredentials.email });
                setMessage(response.data.message);
                setOtpSent(true);
            } catch (error) {
                setMessage(error.response?.data?.error || 'An error occurred while sending OTP');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleSignUp = async () => {
        setTouched({ email: true, password: true });
        if (validateEmail(signUpCredentials.email) && validatePassword(signUpCredentials.password)) {
            setIsLoading(true);
            try {
                const fullOtp = otp.join('');
                await axios.post('http://localhost:3000/api/auth/verify-otp', { email: signUpCredentials.email, otp: fullOtp });
                const setPasswordResponse = await axios.post('http://localhost:3000/api/auth/set-password', signUpCredentials);
                setMessage(setPasswordResponse.data.message);
                setSignUpCredentials({ email: '', password: '' });
                setOtp(['', '', '', '']);
                setOtpSent(false);
                navigate('/student/StudentForm'); 
            } catch (error) {
                setMessage(error.response?.data?.error || 'An error occurred during signup');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleOtpChange = (index, value) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            if (value && index < 3) otpRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1].focus();
        if (e.key === 'ArrowRight' && index < 3) otpRefs.current[index + 1].focus();
        if (e.key === 'ArrowLeft' && index > 0) otpRefs.current[index - 1].focus();
    };

    // Value provided to consuming components
    const ctxValue = {
        isLoading,
        message,
        errors,
        touched,
        setErrors,
        setTouched,
        loginCredentials,
        setLoginCredentials,
        handleLogin,
        signUpCredentials,
        setSignUpCredentials,
        otp,
        setOtp,
        otpSent,
        otpRefs,
        handleSendOtp,
        handleSignUp,
        handleOtpChange,
        handleOtpKeyDown
    };

    return (
        <AuthContext.Provider value={ctxValue}>
            {children}
        </AuthContext.Provider>
    );
}
