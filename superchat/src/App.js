import React from 'react'
import './App.css'
import logo from './images/logo.png'

import firebase from 'firebase/compat/app'
import 'firebase/compat/firestore'
import 'firebase/compat/auth'

import { useState, useRef } from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import { useCollectionData } from 'react-firebase-hooks/firestore'
import { collection, query, orderBy, limit, addDoc } from 'firebase/firestore'

firebase.initializeApp({
  apiKey: 'AIzaSyB2EPf64Js5VJzwa-dh78yuMd6OIVwvPYI',
  authDomain: 'waterloo-524e1.firebaseapp.com',
  projectId: 'waterloo-524e1',
  storageBucket: 'waterloo-524e1.firebasestorage.app',
  messagingSenderId: '816677476580',
  appId: '1:816677476580:web:d9123c6067099430e074f1',
  measurementId: 'G-ET8J4H2VPM',
})

const auth = firebase.auth()
const firestore = firebase.firestore()

function App() {
  const [user] = useAuthState(auth) // Knowing if user is Logged in

  return (
    <div className="App">
      {user && (
        <header className="logo-container">
          <h1>
            <b>
              <i>Waterloo🌊</i>
            </b>
          </h1>
          {user && <SignOut />}
        </header>
      )}
      <section>{user ? <ChatRoom /> : <SignIn />}</section>
    </div>
  )
}

function SignIn() {
  const signInWithGoogle = () => {
    const provider = new firebase.auth.GoogleAuthProvider() //Funkcija za logiranje so google
    auth
      .signInWithPopup(provider)
      .then((result) => {
        // User signed in successfully
        console.log('User signed in:', result.user)
      })
      .catch((error) => {
        // Handle specific error when user closes the popup
        if (error.code === 'auth/popup-closed-by-user') {
          console.log('User closed the popup before signing in.')
        } else {
          // Handle other types of errors
          console.error('Error during sign-in:', error.message)
        }
      })
  }

  return (
    <div className="sign-in-container">
      <img src={logo} alt="App Logo" className="app-logo" />
      <h1>Welcome to Waterloo 🌊</h1>
      <p>Chat freely without a trace, anytime, anywhere.</p>
      <button className="google-sign-in" onClick={signInWithGoogle}>
        Sign in with Google
      </button>
      <div /*className="sign-in-bar"*/></div>
    </div>
  )
}

function SignOut() {
  const signOut = () => {
    return auth.signOut()
  }
  return auth.currentUser && <button onClick={signOut}>Sign Out</button>
}

function ChatRoom() {
  const dummy = useRef()

  const messagesRef = collection(firestore, 'messages')
  const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(25))
  const [messages, loading, error] = useCollectionData(messagesQuery, { idField: 'id' })
  const [formValue, setFormValue] = useState('')

  const sendMessage = async (e) => {
    e.preventDefault()

    if (!formValue.trim()) {
      return
    }

    const { uid, photoURL } = auth.currentUser
    try {
      console.log(photoURL)
      await addDoc(collection(firestore, 'messages'), {
        text: formValue,
        uid: uid,
        createdAt: new Date(),
        photoURL,
      })
    } catch (error) {
      console.error('Error sending message: ', error)
    }

    setFormValue('')

    dummy.current.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div>
      <main>
        {messages &&
          messages.reverse().map((msg) => <ChatMessage key={msg.id} message={msg} />)}
        <div ref={dummy}></div>
      </main>

      <form onSubmit={sendMessage}>
        <input value={formValue} onChange={(e) => setFormValue(e.target.value)} />
        <button type="submit">🕊️</button>
      </form>
    </div>
  )
}

function ChatMessage(props) {
  const { text, uid, photoURL } = props.message
  const messageClass = uid === auth.currentUser.uid ? 'sent' : 'received'

  return (
    <div className={`message ${messageClass}`}>
      <img src={photoURL} />
      <p>{text}</p>
    </div>
  )
}
export default App
