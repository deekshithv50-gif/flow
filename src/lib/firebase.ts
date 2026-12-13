import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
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
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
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
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export async function signInWithGoogleAccount() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithEmailAccount(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmailAccount(
  name: string,
  email: string,
  password: string
) {
  const cred = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
  }
  await sendEmailVerification(cred.user);
  return cred;
}

export async function signOutAccount() {
  return signOut(auth);
}

export async function syncUserProfile(user: User) {
  if (!user.uid || !user.emailVerified) return;
  const path = `users/${user.uid}`;
  const providerId = user.providerData[0]?.providerId ?? "password";
  const provider = providerId.includes("google") ? "google" : "email";
  try {
    await setDoc(
      doc(db, "users", user.uid),
      {
        uid: user.uid.slice(0, 128),
        displayName: (
          user.displayName ||
          user.email?.split("@")[0] ||
          "FreshMart Member"
        ).slice(0, 80),
        email: (user.email || "member@freshmart.in").slice(0, 160),
        provider,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SavedWorkspaceFile {
  id: string;
  filePath: string;
  content: string;
}

export async function loadUserWorkspaceFiles(
  uid: string
): Promise<SavedWorkspaceFile[]> {
  const path = `users/${uid}/workspaces`;
  try {
    const q = query(
      collection(db, path),
      where("ownerId", "==", uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      filePath: String(d.data().filePath ?? ""),
      content: String(d.data().content ?? ""),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserWorkspaceFile(
  user: User,
  fileId: string,
  filePath: string,
  content: string
) {
  if (!user.emailVerified) {
    throw new Error("Please verify your email address before saving to cloud.");
  }
  const safeDocId = fileId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
  const path = `users/${user.uid}/workspaces/${safeDocId}`;
  try {
    await setDoc(doc(db, `users/${user.uid}/workspaces`, safeDocId), {
      ownerId: user.uid.slice(0, 128),
      filePath: filePath.slice(0, 120),
      content: content.slice(0, 32000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserOrderToFirestore(
  user: User,
  order: {
    orderId: string;
    status: string;
    paymentMethod: string;
    total: number;
    itemCount: number;
    summary: string;
  }
) {
  if (!user.emailVerified) return;
  const safeOrderId = order.orderId
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 32);
  const path = `users/${user.uid}/orders/${safeOrderId}`;
  try {
    await setDoc(doc(db, `users/${user.uid}/orders`, safeOrderId), {
      ownerId: user.uid.slice(0, 128),
      orderId: safeOrderId,
      status: order.status.slice(0, 80),
      paymentMethod: order.paymentMethod.slice(0, 40),
      total: Number(order.total),
      itemCount: Math.max(1, Math.round(order.itemCount)),
      summary: order.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
