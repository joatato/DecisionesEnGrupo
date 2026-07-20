import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Firebase web config is safe to expose publicly: these values ship in the
// client bundle of any deployed Firebase web app. Access is controlled by the
// Realtime Database security rules (see database.rules.json), not by hiding
// these keys. See https://firebase.google.com/docs/projects/api-keys
const firebaseConfig = {
  apiKey: "AIzaSyD5yNxVn8iBO2FEGjCKD_SHL43npM625K4",
  authDomain: "decisionesengrupo.firebaseapp.com",
  databaseURL: "https://decisionesengrupo-default-rtdb.firebaseio.com",
  projectId: "decisionesengrupo",
  storageBucket: "decisionesengrupo.firebasestorage.app",
  messagingSenderId: "595520446559",
  appId: "1:595520446559:web:40fce8f55ebb7abad4fbea",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
