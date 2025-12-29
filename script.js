// 🔥 Firebase imports (MUST be at top)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// 🔑 FIREBASE CONFIG (PASTE YOUR REAL ONE HERE)
const firebaseConfig = {
  apiKey: "AIzaSyA32FSSp5dZsJ2ghltq7GMKI7w1qjYzWrQ",
  authDomain: "newyear-d63ea.firebaseapp.com",
  projectId: "newyear-d63ea",
  storageBucket: "newyear-d63ea.firebasestorage.app",
  messagingSenderId: "596159640178",
  appId: "1:596159640178:web:e9f06850069bc6bcdf08eb",
  measurementId: "G-ZGJ00QBM5P"
};

// 🔥 Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ================= ROOM SYSTEM =================
let roomId =
  new URLSearchParams(window.location.search).get("room") ||
  crypto.randomUUID().slice(0, 6);

const roomInfo = document.getElementById("roomInfo");
if (roomInfo) {
  roomInfo.innerText = `Room ID: ${roomId}`;
}

// ================= FRIEND NAME =================
const params = new URLSearchParams(window.location.search);

const friend = params.get("name") || "Hooman";
const fromUser = params.get("from") || "Jai Surya";

document.getElementById("friend").innerText = friend;


// ================= DOM ELEMENTS =================
const cat = document.getElementById("cat");
const text = document.getElementById("text");
const counter = document.getElementById("counter");
const final = document.getElementById("final");
const roastEl = document.getElementById("roast");

const aboutMe = document.getElementById("aboutMe");
const userText = document.getElementById("userText");
const userTextBox = document.getElementById("userTextBox");
const whatsapp = document.getElementById("whatsapp");

const bgMusic = document.getElementById("bgMusic");
const meow = document.getElementById("meow");
const angry = document.getElementById("angry");

// ================= GAME STATE =================
let taps = 0;
let finalRoast = "";

const roasts = [
  "😾 Cat says: You click slower than my internet.",
  "🙀 Even my litter box is more organized than you.",
  "😼 You survived… somehow.",
  "🐱 I’ve seen smarter humans at 3 AM.",
  "😹 Respect earned. Slightly."
];

// ================= GAME LOGIC =================
function tapCat() {
  if (bgMusic.paused) {
    bgMusic.volume = 0.4;
    bgMusic.play();
  }

  taps++;
  counter.innerText = `Taps: ${taps} / 5`;
  (Math.random() > 0.5 ? meow : angry).play();
  text.innerText = roasts[Math.floor(Math.random() * roasts.length)];

  if (taps >= 5) winGame();
}

function winGame() {
  cat.style.display = "none";
  counter.style.display = "none";
  text.style.display = "none";

  final.classList.remove("hidden");

  finalRoast = roasts[Math.floor(Math.random() * roasts.length)];
  roastEl.innerText = finalRoast;

  startFireworks();
  showMessages();
}

// ================= SAVE MESSAGE (ROOM BASED) =================
function saveText() {
  const message = aboutMe.value.trim();
  if (!message) return;

  addDoc(collection(db, "rooms", roomId, "messages"), {
    text: message,
    typedBy: friend,
    sharedBy: fromUser,
    time: new Date()
  });

  aboutMe.value = "";
}


// ================= SHOW MESSAGES (ROOM ONLY) =================
function showMessages() {
  const q = query(
    collection(db, "rooms", roomId, "messages"),
    orderBy("time", "desc")
  );

  onSnapshot(q, (snapshot) => {
    const messagesDiv = document.getElementById("messages");
    if (!messagesDiv) return;

    messagesDiv.innerHTML = "";

    snapshot.forEach(doc => {
  const msg = doc.data();
  messagesDiv.innerHTML += `
    <div class="msg">
      "${msg.text}"<br>
      <small>
        — ${msg.typedBy}
        ${msg.sharedBy ? `(via ${msg.sharedBy})` : ""}
      </small>
    </div>
  `;
});
  });
}

// ================= SHARE NEW LINK (CHAIN SYSTEM) =================
const newLinkBtn = document.getElementById("newLinkBtn");

if (newLinkBtn) {
  newLinkBtn.onclick = () => {
    const newRoom = crypto.randomUUID().slice(0, 6);

    const newLink =
      `${location.origin}${location.pathname}` +
      `?room=${newRoom}&from=${encodeURIComponent(friend)}&name=`;

    navigator.clipboard.writeText(newLink);
    alert("🔗 New link copied! Share it with your friend.");
  };
}


// ================= FIREWORKS =================
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
canvas.width = innerWidth;
canvas.height = innerHeight;

function startFireworks() {
  setInterval(() => {
    explode(Math.random() * canvas.width, Math.random() * canvas.height / 2);
  }, 400);
}

function explode(x, y) {
  for (let i = 0; i < 30; i++) {
    let angle = Math.random() * Math.PI * 2;
    let speed = Math.random() * 5 + 2;
    let life = 50;
    let px = x, py = y;
    let color = `hsl(${Math.random() * 360},100%,50%)`;

    function anim() {
      if (life-- <= 0) return;
      ctx.fillStyle = color;
      ctx.fillRect(px, py, 4, 4);
      px += Math.cos(angle) * speed;
      py += Math.sin(angle) * speed;
      requestAnimationFrame(anim);
    }
    anim();
  }
}

// 👇 Expose functions for HTML onclick (MODULE FIX)
window.tapCat = tapCat;
window.saveText = saveText;
