import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut 
} from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getFunctions, httpsCallable } from 'firebase/functions';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);

// Inicializar App Check ANTES de instanciar Firestore, Auth y Functions
if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_KEY || '6LftpzssAAAAAKTseEWaQigx2vpoehl02c5fmwGu';
    initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true
    });
}

export const auth = getAuth(app);
export const functions = getFunctions(app);
export { httpsCallable };

// Forzamos el uso de Long Polling para evitar errores de red (Fetch API / CORS)
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  localCache: persistentLocalCache()
});

export const ADMIN_EMAILS = [
  'escueladetangoventarron@gmail.com',
  'chenkuoche@gmail.com'
];

export const isAuthorizedAdminEmail = (email) =>
  ADMIN_EMAILS.includes(String(email || '').toLowerCase().trim());

export const googleProvider = new GoogleAuthProvider();

// Permitir elegir entre las cuentas administradoras autorizadas
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const loginWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        if (!isAuthorizedAdminEmail(result.user?.email)) {
            await signOut(auth);
            throw new Error("No tienes permisos de administrador.");
        }
        return result.user;
    } catch (error) {
        throw error;
    }
};

export const logout = () => signOut(auth);
