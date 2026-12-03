import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  gamesPlayed: number;
  gamesWon: number;
  totalCuts: number;
  preferredTheme: 'parchment' | 'sandalwood';
}

function sanitizeDisplayName(raw: string | null | undefined, email: string | null | undefined): string {
  const candidate = (raw || email?.split('@')[0] || 'Player').trim();
  return candidate.slice(0, 50) || 'Player';
}

function sanitizePhotoUrl(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 500) return undefined;
  return trimmed;
}

export async function syncUserToFirestore(
  user: User,
  preferredTheme: 'parchment' | 'sandalwood' = 'parchment',
): Promise<void> {
  if (!user.emailVerified) return;

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/account`;
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'account');

  const safeName = sanitizeDisplayName(user.displayName, user.email);
  const safePhoto = sanitizePhotoUrl(user.photoURL);
  const safeEmail = (user.email || 'unknown@example.com').slice(0, 200);
  const providerId = (user.providerData[0]?.providerId || 'password').slice(0, 40);

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      const profilePayload: Record<string, unknown> = {
        uid: user.uid,
        displayName: safeName,
        gamesPlayed: 0,
        gamesWon: 0,
        totalCuts: 0,
        preferredTheme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) {
        profilePayload.photoURL = safePhoto;
      }
      await setDoc(userRef, profilePayload);
    } else {
      const updatePayload: Record<string, unknown> = {
        displayName: safeName,
        preferredTheme: existingSnap.data().preferredTheme ?? preferredTheme,
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) {
        updatePayload.photoURL = safePhoto;
      }
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const privateSnap = await getDoc(privateRef);
    if (!privateSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: safeEmail,
        provider: providerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privateRef, {
        email: safeEmail,
        provider: providerId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
}

export function subscribeUserProfile(
  uid: string,
  onUpdate: (profile: UserPublicProfile | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      const data = snap.data();
      onUpdate({
        uid: String(data.uid ?? uid),
        displayName: String(data.displayName ?? 'Player'),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        gamesPlayed: typeof data.gamesPlayed === 'number' ? data.gamesPlayed : 0,
        gamesWon: typeof data.gamesWon === 'number' ? data.gamesWon : 0,
        totalCuts: typeof data.totalCuts === 'number' ? data.totalCuts : 0,
        preferredTheme: data.preferredTheme === 'sandalwood' ? 'sandalwood' : 'parchment',
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function recordMatchStats(
  user: User,
  won: boolean,
  cutsCount: number,
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeCuts = Math.max(0, Math.floor(cutsCount));

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await syncUserToFirestore(user);
    }
    await updateDoc(ref, {
      gamesPlayed: increment(1),
      gamesWon: increment(won ? 1 : 0),
      totalCuts: increment(safeCuts),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function savePreferredTheme(
  user: User,
  theme: 'parchment' | 'sandalwood',
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      preferredTheme: theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAccountAndData(user: User): Promise<void> {
  if (user.emailVerified) {
    const privatePath = `users/${user.uid}/private/account`;
    const userPath = `users/${user.uid}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'private', 'account'));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, privatePath);
    }
    try {
      await deleteDoc(doc(db, 'users', user.uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, userPath);
    }
  }
  await deleteUser(user);
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  try {
    await syncUserToFirestore(result.user);
  } catch (syncErr) {
    console.warn('Firestore profile sync deferred after Google sign-in:', syncErr);
  }
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (result.user.emailVerified) {
    try {
      await syncUserToFirestore(result.user);
    } catch (syncErr) {
      console.warn('Firestore profile sync deferred after email sign-in:', syncErr);
    }
  }
  return result.user;
}

export async function signUpWithEmail(
  displayName: string,
  email: string,
  password: string,
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const safeName = sanitizeDisplayName(displayName, email);
  await updateProfile(result.user, { displayName: safeName });
  try {
    await sendEmailVerification(result.user);
  } catch (verifyErr) {
    console.warn('Verification email send deferred:', verifyErr);
  }
  return result.user;
}

export async function resendVerification(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}
