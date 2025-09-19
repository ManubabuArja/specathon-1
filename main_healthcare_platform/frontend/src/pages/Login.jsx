import React, { useEffect, useState } from 'react';
import { GoogleAuthProvider, OAuthProvider, signInWithPopup, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged } from 'firebase/auth';
import { auth, AUTH_ENABLED } from '../services/firebase';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    }
  }, []);

  const doGoogle = async () => {
    try {
      setError('');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      setError('Google sign-in failed');
    }
  };

  const doApple = async () => {
    try {
      setError('');
      const provider = new OAuthProvider('apple.com');
      await signInWithPopup(auth, provider);
    } catch (e) {
      setError('Apple sign-in failed');
    }
  };

  const sendOtp = async () => {
    try {
      setError('');
      const appVerifier = window.recaptchaVerifier;
      const confirmationResult = await signInWithPhoneNumber(auth, phone, appVerifier);
      setConfirmation(confirmationResult);
    } catch (e) {
      setError('Failed to send OTP');
    }
  };

  const verifyOtp = async () => {
    try {
      setError('');
      if (!confirmation) return;
      await confirmation.confirm(otp);
    } catch (e) {
      setError('OTP verification failed');
    }
  };

  if (!AUTH_ENABLED) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign in disabled</h1>
          <p className="text-sm text-gray-600">Missing Firebase config. App runs without login in this mode.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign in</h1>
        <div className="space-y-3">
          <button onClick={doGoogle} className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Continue with Google</button>
          <button onClick={doApple} className="w-full h-10 bg-black text-white rounded-lg">Continue with Apple</button>
        </div>
        <div className="mt-6">
          <label className="block text-sm text-gray-600 mb-1">Phone (with country code)</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g., +919703630025" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
          {!confirmation ? (
            <button onClick={sendOtp} className="mt-3 w-full h-10 bg-green-600 hover:bg-green-700 text-white rounded-lg">Send OTP</button>
          ) : (
            <div className="mt-3">
              <input value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter OTP" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              <button onClick={verifyOtp} className="mt-3 w-full h-10 bg-green-600 hover:bg-green-700 text-white rounded-lg">Verify OTP</button>
            </div>
          )}
        </div>
        {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
        <div id="recaptcha-container" />
      </div>
    </div>
  );
};

export default Login;



