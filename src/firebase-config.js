// Import the functions you need from the SDKs you need
const { initializeApp } = require("firebase/app");
const { getAnalytics } = require("firebase/analytics");
const { getFirestore } = require("firebase/firestore");
const { getAuth } = require("firebase/auth");
const { getStorage } = require("firebase/storage");

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyClxuzgzG-xdbtmsjo3-mazPGTekhDRoDc",
  authDomain: "nagar-seva-h2s.firebaseapp.com",
  projectId: "nagar-seva-h2s",
  storageBucket: "nagar-seva-h2s.firebasestorage.app",
  messagingSenderId: "373956014751",
  appId: "1:373956014751:web:451813142534e0c177a8aa",
  measurementId: "G-8XJFXMGB7V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch(e) {
  console.warn('Analytics not available:', e.message);
}
const db = getFirestore(app, 'asia-south1');
const auth = getAuth(app);
const storage = getStorage(app);

module.exports = { app, analytics, db, auth, storage };
