import { AssetType, pathJoiner, subject } from "@/app/AthenaeumMaster";
import { SubKey } from "@/app/BgcMaster";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "@firebase/auth";
import { child } from "@firebase/database";
import { collection, getFirestore } from "@firebase/firestore";
import { getDownloadURL, getStorage, ref as storageRef } from "@firebase/storage";
import axios from "axios";
import { initializeApp, initializeServerApp } from "firebase/app";
import { getDatabase, ref as rtdbRef } from "firebase/database";
import { NextRequest } from "next/server";
import React from "react";
import { useAuthState, useCreateUserWithEmailAndPassword, useDeleteUser, useSendEmailVerification, useSendPasswordResetEmail, useSignInWithEmailAndPassword, useSignInWithGoogle, useSignOut } from "react-firebase-hooks/auth";


// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
	  apiKey: "AIzaSyDU-4dO8KSPzl4bMxkZNuZBIQucls4ZV0w",
	  authDomain: "bgc-buddy.firebaseapp.com",
	  projectId: "bgc-buddy",
	  storageBucket: "bgc-buddy.firebasestorage.app",
	  messagingSenderId: "1039545501383",
	  appId: "1:1039545501383:web:b4fbe19962a138979060e2"
};


// INITIALISE FIREBASE
const firebaseClientApp = initializeApp(firebaseConfig);
// INITIALISE SERVICES
const rtDb = getDatabase(firebaseClientApp);
const fsDb = getFirestore(firebaseClientApp);
const storage = getStorage(firebaseClientApp);


// EXPORT SERVICES

const auth = getAuth(firebaseClientApp);
// const RTDB_ROOT_REF = rtdbRef(rtDb);
// const FIRESTORE_ROOT_REF = fsDb;
const STORAGE_ROOT_REF = storage;

export const useFirebaseUid = () => {
	  return useAuthState(auth)[0]?.uid /* || "apxdgtl" */;
	  // const [ user ] = useAuthState(auth);
	  // if ( /*NOT->*/ ! user) return undefined;
	  // const uid = user.uid;
	  // if ( /*NOT->*/ ! uid) return undefined;
	  // return uid;
	  // if (isInRestrictedList(user.email)) return uid;
	  // return user?.emailVerified ? uid : undefined;
};

export const useFirebaseUserEmail = () => useAuthState(auth)[0]?.email?.toLowerCase() /* || "apxdgtl@gmail.com" */;
export const useFirebaseUserData = () => {
	  const { displayName = "—", email = "", photoURL = "" } = useAuthState(auth)[0] || {};
	  return { displayName, email, photoURL };
};

export const useFirebaseAccountModifiers = () => {
	  const [ createUserWithEmailAndPassword ] = useCreateUserWithEmailAndPassword(auth);
	  const [ sendEmailVerification ] = useSendEmailVerification(auth);
	  const [ signInWithEmailAndPassword ] = useSignInWithEmailAndPassword(auth);
	  const [ sendPasswordResetEmail ] = useSendPasswordResetEmail(auth);
	  const [ signInWithGoogle ] = useSignInWithGoogle(auth);
	  const signOut = () => auth.signOut();
	  return { signInWithGoogle, createUserWithEmailAndPassword, sendEmailVerification, signOut, signInWithEmailAndPassword, sendPasswordResetEmail };
};

export const useFirebaseSignOut = () => {
	  const uid = useFirebaseUid();
	  const [ signOut, signingOut, signOutError ] = useSignOut(auth);
	  return { uid, signOut, signingOut, signOutError };
};

export const useFirebaseDeleteUser = () => {
	  const uid = useFirebaseUid();
	  const [ deleteUser, deleting, deletionError ] = useDeleteUser(auth);
	  return { uid, deleteUser, deleting, deletionError };
};

export const getStorageDownloadUrl = (path: string): Promise<string> => {
	  if (path.startsWith("http://") || path.startsWith("https://")) return Promise.resolve(path);
	  return getDownloadURL(storageRef(STORAGE_ROOT_REF, path));
};

export const useStorageDownloadUrls = (paths: string[]) => {
	  const [ mediaUrls, setMediaUrls ] = React.useState<string[]>([]);
	  React.useEffect(() => {
			 const validPaths = paths.filter(Boolean);
			 if ( /*NOT->*/ ! validPaths.length) {
					setMediaUrls([]);
					return;
			 }
			 const urls = validPaths.map(path => (path.startsWith("http://") || path.startsWith("https://")) ? Promise.resolve(path) : getDownloadURL(storageRef(STORAGE_ROOT_REF, path)));
			 Promise.all(urls).then(urls => setMediaUrls(urls));
	  }, [ paths ]);
	  return { mediaUrls };
};

const googlePopup = () => signInWithPopup(
		  auth,
		  new GoogleAuthProvider()
					 .setCustomParameters({ client_id: "xxx.apps.googleusercontent.com", prompt: "select_account" })
);


const CONTENT_COLLECTION = "CONTENT";
const SHARDS_COLLECTION = "SHARDS";

const SHARD_PREFIX = "SHARD";

const ADMIN_NODE = "ADMIN";
const BGC_ID_NODE = "BGC_ID";
const BUILDER_META_NODE = "BUILDER_META";
const BUILDER_CONTRIB_NODE = "BUILDER_CONTRIB";


export {
	  // RTDB_ROOT_REF, FIRESTORE_ROOT_REF, STORAGE_ROOT_REF,
	  // BGC_ID_NODE
};


//********************************************************************************
//* SERVER APP
//********************************************************************************


// RTDB keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"

const BEARER = "Bearer ";

const invokeServerApp = (request?: NextRequest) => {
	  const authIdToken = request?.headers?.get("authorization")?.split(BEARER)[1] || undefined;
	  // if ( /*NOT->*/ ! authIdToken) return;
	  const firebaseServerApp = initializeServerApp(firebaseClientApp, { authIdToken, releaseOnDeref: request?.headers });
	  const auth = getAuth(firebaseServerApp);
	  return auth.authStateReady().then(() => {
			 const user = auth.currentUser;
			 // if (  /*NOT->*/ ! user) return;
			 
			 const rtdbRoot = rtdbRef(getDatabase(firebaseServerApp));
			 const firestoreRoot = getFirestore(firebaseServerApp);
			 const storageRoot = getStorage(firebaseServerApp);
			 
			 const adminNodeRef = child(rtdbRoot, ADMIN_NODE);
			 const bgcIdNodeRef = child(rtdbRoot, BGC_ID_NODE);
			 const builderMetaNodeRef = child(rtdbRoot, BUILDER_META_NODE);
			 const builderContribNodeRef = child(rtdbRoot, BUILDER_CONTRIB_NODE);
			 const createSubjectNodeRef = (sub: SubKey, assetType: AssetType) => child(rtdbRoot, pathJoiner(subject, sub, assetType));
			 const createAssetCollectionRef = (assetType: AssetType) => collection(firestoreRoot, assetType);
			 const createStorageRef = (path: string) => storageRef(storageRoot, path);
			 
			 return ({
					uid: user?.uid,
					email: user?.email,
					adminNodeRef,
					bgcIdNodeRef, builderMetaNodeRef, builderContribNodeRef,
					createSubjectNodeRef, createAssetCollectionRef, createStorageRef
			 });
	  });
};

const api = axios.create({ baseURL: "/api" });
api.interceptors.request.use(async config => {
	  const user = auth.currentUser;
	  if (user) {
			 const idToken = await user.getIdToken();
			 config.headers = config.headers || {};
			 config.headers.Authorization = BEARER + idToken;
	  }
	  return config;
});
export { invokeServerApp, api };
