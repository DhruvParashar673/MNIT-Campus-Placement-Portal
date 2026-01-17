// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getMessaging, getToken } from "firebase/messaging";

// Your web app's Firebase configuration
// REPLACE WITH YOUR ACTUAL FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "AIzaVyD1234567890abcdef",
    authDomain: "mnit-placement-portal.firebaseapp.com",
    projectId: "mnit-placement-portal",
    storageBucket: "mnit-placement-portal.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestPermission = async () => {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            const token = await getToken(messaging, {
                // REPLACE WITH YOUR VAPID KEY from Project Settings > Cloud Messaging > Web Push Certificates
                vapidKey: 'BM_1234567890abcdef1234567890abcdef'
            });
            return token;
        } else {
            console.log('Unable to get permission to notify.');
        }
    } catch (error) {
        console.error('Error getting token', error);
    }
};
