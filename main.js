let currentUser = null;
let ws;
let messages = [];

// ---------------------- Регистрация ----------------------
async function registerUser() {
  const username = document.getElementById("reg-username").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;

  if (!username || !email || !password) {
    alert("Заполните все поля!");
    return;
  }

  const res = await fetch('http://localhost:3000/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });

  const data = await res.json();
  if(data.success){
    alert("Регистрация успешна!");
    window.location.href = "login.html";
  } else {
    alert("Ошибка регистрации!");
  }
}

// ---------------------- Авторизация ----------------------
async function loginUser() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  if(!email || !password){
    alert("Заполните все поля!");
    return;
  }

  const res = await fetch('http://localhost:3000/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  if(data.success){
    currentUser = { username: data.username, email };
    window.location.href = "index.html";
  } else {
    alert("Неверные данные!");
  }
}

// ---------------------- Профиль ----------------------
function showProfile() {
  if(currentUser){
    document.getElementById("profile-username").innerText = currentUser.username;
    document.getElementById("profile-email").innerText = currentUser.email;
  }
}

function changeUsername() {
  const newName = prompt("Введите новый ник:");
  if(newName && currentUser){
    currentUser.username = newName;
    alert("Ник обновлён!");
    showProfile();
  }
}

// ---------------------- Чат ----------------------
function connectChat() {
  ws = new WebSocket('ws://localhost:3001');

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if(data.type === 'init'){
      messages = data.messages;
      renderMessages();
    }
    if(data.type === 'message'){
      messages.push(data.msg);
      renderMessages();
    }
  };
}

function sendMessage() {
  const msgInput = document.getElementById("msg-input");
  const msg = msgInput.value;
  if(msg && currentUser){
    ws.send(JSON.stringify({ user: currentUser.username, text: msg }));
    msgInput.value = "";
  }
}

function renderMessages() {
  const chatList = document.getElementById("chat-list");
  chatList.innerHTML = "";
  messages.forEach(m => {
    const li = document.createElement("li");
    li.textContent = `${m.user}: ${m.text}`;
    chatList.appendChild(li);
  });
}
