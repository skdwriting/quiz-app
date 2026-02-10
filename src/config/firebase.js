import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = JSON.parse(__firebase_config);

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const appId = typeof __app_id !== 'undefined' ? __app_id : 'genai-training-final';
export const apiKey = ""; // API Key provided by environment
