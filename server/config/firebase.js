const admin = require('firebase-admin');

// NOTE: You must replace this with your actual service account key content
// or path to the file. For security, standard practice is using environment variables.
// const serviceAccount = require('./path/to/serviceAccountKey.json');

const initializeFirebase = () => {
    try {
        if (process.env.FIREBASE_SERVICE_ACCOUNT) {
            // If provided via Env Var (JSON string)
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
            console.log('Firebase Admin Initialized');
        } else {
            console.warn('FIREBASE_SERVICE_ACCOUNT not found. Push notifications will be skipped.');
        }
    } catch (error) {
        console.error('Firebase Admin Init Error:', error.message);
    }
};

const sendPushNotification = async (tokens, title, body, data = {}) => {
    if (!tokens || tokens.length === 0) return;
    if (admin.apps.length === 0) return; // Not initialized

    try {
        const message = {
            notification: { title, body },
            data: { ...data, click_action: '/notifications' },
            tokens: tokens
        };

        const response = await admin.messaging().sendEachForMulticast(message);
        console.log('Successfully sent message:', response.successCount);
        if (response.failureCount > 0) {
            console.log('Failed tokens:', response.responses.filter(r => !r.success));
        }
    } catch (error) {
        console.error('Error sending message:', error);
    }
};

module.exports = { initializeFirebase, sendPushNotification };
