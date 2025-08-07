// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // Ana uygulama bileşeniniz
import LoginSignup from './components/LoginSignup'; // Giriş/Kayıt bileşeniniz
import './index.css'; // Global CSS stilleri


import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';


import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';


declare const __app_id: string | undefined;
declare const __firebase_config: string | undefined;
declare const __initial_auth_token: string | undefined;

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

let firebaseApp: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let isFirebaseInitialized = false;

let currentUserId: string | null = null;
let isAuthReady = false; // Başlangıçta false olarak kalacak
let forceRender = () => {};

try {

  const yourFirebaseConfig = {
    apiKey: "AIzaSyCbuAZ853CjLPfQYgdBbUhGmP69SjHk8ak",
    authDomain: "gorevyonetimuygulamasi-fe018.firebaseapp.com",
    projectId: "gorevyonetimuygulamasi-fe018",
    storageBucket: "gorevyonetimuygulamasi-fe018.firebasestorage.app",
    messagingSenderId: "39491524910",
    appId: "1:39491524910:web:a9d2e0bac7ecedb60f42bf",
    measurementId: "G-XXEQ24WZZB"
  };

  let firebaseConfigToUse = yourFirebaseConfig;

  if (typeof __firebase_config !== 'undefined' && __firebase_config && __firebase_config !== 'null') {
    try {
      const parsedCanvasConfig = JSON.parse(__firebase_config);
      if (typeof parsedCanvasConfig === 'object' && parsedCanvasConfig !== null) {
        firebaseConfigToUse = parsedCanvasConfig;
        console.log("Firebase config provided by environment (Canvas).");
      } else {
        console.warn("Canvas provided __firebase_config but it's not a valid object. Using your hardcoded config.");
      }
    } catch (e) {
      console.error("Failed to parse __firebase_config from Canvas. Using your hardcoded config.", e);
    }
  } else {
    console.warn("Firebase config (__firebase_config) not provided by environment. Using your hardcoded config.");
  }
  
  firebaseApp = initializeApp(firebaseConfigToUse);
  dbInstance = getFirestore(firebaseApp);
  authInstance = getAuth(firebaseApp);
  isFirebaseInitialized = true;


  onAuthStateChanged(authInstance, async (user) => {
    if (user) {
      currentUserId = user.uid;
      console.log("Firebase: User signed in:", user.uid);
    } else {
      currentUserId = null;
      console.log("Firebase: User signed out or not authenticated.");
    }
    isAuthReady = true; 
    forceRender();
  });

  const authenticateUser = async () => {
    try {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token && __initial_auth_token !== 'null') {
        await signInWithCustomToken(authInstance!, __initial_auth_token);
        console.log("Firebase: Signed in with custom token.");
      } else {
        
        console.log("Firebase: No custom token provided. Waiting for user authentication.");
      
      }
    } catch (error) {
      console.error("Firebase authentication error:", error);
      
      isAuthReady = true; 
      forceRender();
    }
  };
  authenticateUser();
  
} catch (e) {
  console.error("Failed to initialize Firebase. Authentication and Firestore will not work correctly.", e);
  isFirebaseInitialized = false;
  isAuthReady = true; 
  forceRender();
}


const renderApp = () => {
  const root = ReactDOM.createRoot(document.getElementById('root')!);
  forceRender = () => {
    root.render(
      <React.StrictMode>
        {isFirebaseInitialized ? (
          isAuthReady ? ( 
            currentUserId ? ( 
              <App db={dbInstance!} auth={authInstance!} userId={currentUserId} isAuthReady={isAuthReady} appId={appId} />
            ) : ( 
              <LoginSignup auth={authInstance!} />
            )
          ) : (
           
            <div className="min-h-screen bg-gray-100 flex items-center justify-center text-gray-700 text-xl">
              Firebase Kimlik Doğrulaması Yükleniyor...
            </div>
          )
        ) : (
          <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 text-center">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
              <strong className="font-bold">Uyarı!</strong>
              <span className="block sm:inline"> Firebase yapılandırması sağlanamadı. Kimlik doğrulama ve veri kalıcılığı çalışmayacaktır. Lütfen tarayıcı konsolunu kontrol edin.</span>
            </div>
          </div>
        )}
      </React.StrictMode>,
    );
  };
  forceRender();
};


window.onload = renderApp;
