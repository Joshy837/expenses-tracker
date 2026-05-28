import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import {
  getFirestore, collection, addDoc, deleteDoc, doc,
  query, where, orderBy, onSnapshot, Timestamp
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

// Auth
const provider = new GoogleAuthProvider()

export const loginWithGoogle = () => signInWithPopup(auth, provider)
export const logout = () => signOut(auth)
export const onAuth = (cb) => onAuthStateChanged(auth, cb)

// Firestore
export const addExpense = (uid, { amount, category, note }) =>
  addDoc(collection(db, 'users', uid, 'expenses'), {
    amount: parseFloat(amount),
    category,
    note: note || '',
    created_at: Timestamp.now()
  })

export const deleteExpense = (uid, id) =>
  deleteDoc(doc(db, 'users', uid, 'expenses', id))

export const subscribeTodayExpenses = (uid, cb) => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const q = query(
    collection(db, 'users', uid, 'expenses'),
    where('created_at', '>=', Timestamp.fromDate(start)),
    orderBy('created_at', 'desc')
  )
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const subscribeMonthExpenses = (uid, year, month, cb) => {
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 1)
  const q = query(
    collection(db, 'users', uid, 'expenses'),
    where('created_at', '>=', Timestamp.fromDate(start)),
    where('created_at', '<', Timestamp.fromDate(end)),
    orderBy('created_at', 'desc')
  )
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}
