// client.js

// Підключаємося до Socket.io
const socket = io();

// --- DOM-елементи ---
const lobbyDiv = document.getElementById('lobby');

const createRoomPanel = document.getElementById('create-room-panel');
const btnCreateRoom = document.getElementById('btn-create-room');
const newTopicInput = document.getElementById('new-topic');
const newCountInput = document.getElementById('new-player-count');
const newNameInputsDiv = document.getElementById('new-name-inputs');
const btnNewStart = document.getElementById('btn-new-start');
const btnNewCancel = document.getElementById('btn-new-cancel');
const infoNewCreate = document.getElementById('info-new-create');
const roomCodeContainer = document.getElementById('room-code-container');

const joinRoomPanel = document.getElementById('join-room-panel');
const btnJoinRoom = document.getElementById('btn-join-room');
const joinRoomIdInput = document.getElementById('join-room-id');
const joinPlayerNameInput = document.getElementById('join-player-name');
const btnJoinStart = document.getElementById('btn-join-start');
const btnJoinCancel = document.getElementById('btn-join-cancel');
const infoJoin = document.getElementById('info-join');

const gameDiv = document.getElementById('game');
const displayTopic = document.getElementById('display-topic');
const alphabetContainer = document.getElementById('alphabet');
const playersList = document.getElementById('players-list');
const scoreboardDiv = document.getElementById('scoreboard');
const currentPlayerSpan = document.getElementById('current-player');
const wordInput = document.getElementById('word-input');
const submitWordBtn = document.getElementById('submit-word');

const resultsDiv = document.getElementById('results');
const finalScoresDiv = document.getElementById('final-scores');

// Локальні змінні
let myName = '';
let myRoomId = '';
let players = [];
let currentTurnIndex = 0;
let alphabet = [];
let topic = '';

// --- Динамічне створення полів для введення імен ---
newCountInput.addEventListener('input', () => {
  newNameInputsDiv.innerHTML = '';
  const count = parseInt(newCountInput.value) || 1;
  for (let i = 1; i <= count; i++) {
    const label = document.createElement('label');
    label.textContent = `Ім’я гравця ${i}:`;
    const input = document.createElement('input');
    input.type = 'text';
    input.id = `new-player-name-${i}`;
    input.placeholder = `Гравець ${i}`;
    label.appendChild(input);
    newNameInputsDiv.appendChild(label);
  }
});
newCountInput.dispatchEvent(new Event('input'));

// --- Кнопки у Лобі ---
btnCreateRoom.addEventListener('click', () => {
  lobbyDiv.style.display = 'none';
  createRoomPanel.style.display = 'block';
});

btnJoinRoom.addEventListener('click', () => {
  lobbyDiv.style.display = 'none';
  joinRoomPanel.style.display = 'block';
});

// Відміна створення/приєднання
btnNewCancel.addEventListener('click', () => {
  createRoomPanel.style.display = 'none';
  lobbyDiv.style.display = 'block';
  infoNewCreate.textContent = '';
  roomCodeContainer.style.display = 'none';
});
btnJoinCancel.addEventListener('click', () => {
  joinRoomPanel.style.display = 'none';
  lobbyDiv.style.display = 'block';
  infoJoin.textContent = '';
});

// Створення кімнати: запит create-room → start-game → join-room
btnNewStart.addEventListener('click', () => {
  const topicVal = newTopicInput.value.trim();
  const count = parseInt(newCountInput.value) || 1;
  const names = [];
  for (let i = 1; i <= count; i++) {
    const nm = document.getElementById(`new-player-name-${i}`).value.trim() || `Гравець ${i}`;
    names.push(nm);
  }
  if (names.length === 0) {
    infoNewCreate.textContent = 'Потрібно ввести щонайменше одного гравця.';
    return;
  }

  // 1) Запитуємо сервер на створення кімнати
  socket.emit('create-room', (resp) => {
    if (!resp.success) {
      infoNewCreate.textContent = 'Не вдалося створити кімнату. Спробуйте пізніше.';
      return;
    }
    myRoomId = resp.roomId;
    myName = names[0]; // перше ім’я — хост

    // Відображаємо код кімнати в окремому полі
    roomCodeContainer.style.display = 'block';
    roomCodeContainer.innerHTML = `
      <div>
        <strong>Код кімнати:</strong> ${myRoomId}
      </div>
      <div style="margin-top:5px;">
        Посилання: 
        <a href="${window.location.origin}?room=${myRoomId}" target="_blank">
          ${window.location.origin}?room=${myRoomId}
        </a>
      </div>
    `;

    // 2) Надсилаємо start-game з темою та іменами всіх гравців
    socket.emit('start-game', { 
      roomId: myRoomId, 
      topic: topicVal, 
      playerNames: names 
    }, (startResp) => {
      if (!startResp.success) {
        infoNewCreate.textContent = startResp.message || 'Не вдалося запустити гру.';
        return;
      }
      // Хост одразу приєднується як гравець
      joinRoom(myRoomId, myName);
      createRoomPanel.style.display = 'none';
      displayTopic.textContent = `Тема: ${topicVal}`;
      gameDiv.style.display = 'block';
    });
  });
});

// Кнопка “Приєднатися” (для інших гравців)
btnJoinStart.addEventListener('click', () => {
  const roomIdVal = joinRoomIdInput.value.trim().toUpperCase();
  const nameVal = joinPlayerNameInput.value.trim();
  if (!roomIdVal || !nameVal) {
    infoJoin.textContent = 'Вкажіть код кімнати та своє ім’я.';
    return;
  }
  myRoomId = roomIdVal;
  myName = nameVal;
  joinRoom(myRoomId, myName);
});

// Функція приєднання до кімнати
function joinRoom(roomId, playerName) {
  socket.emit('join-room', { roomId, playerName }, (resp) => {
    if (!resp.success) {
      infoJoin.textContent = resp.message || 'Не вдалося приєднатися.';
      // Повертаємося у правильний режим показу
      joinRoomPanel.style.display = 'block';
      lobbyDiv.style.display = 'none';
      return;
    }
    // Успішно приєдналися
    joinRoomPanel.style.display = 'none';
    createRoomPanel.style.display = 'none';
    lobbyDiv.style.display = 'none';
    gameDiv.style.display = 'block';
    infoJoin.textContent = '';
  });
}

// --- Обробка подій від сервера ---

// 1) Оновлення стану кімнати
socket.on('room-updated', (data) => {
  // data = { alphabet: [...], players: [{name,score}, ...], currentTurnIndex, topic }
  alphabet = data.alphabet;
  players = data.players;
  currentTurnIndex = data.currentTurnIndex;
  topic = data.topic;

  displayTopic.textContent = `Тема: ${topic}`;
  renderAlphabet();
  renderPlayersList();
  renderScoreboard();
  updateCurrentPlayer();
});

// 2) Гра завершена
socket.on('game-ended', (data) => {
  // data = { players: [{name, score}, ...] }
  gameDiv.style.display = 'none';
  resultsDiv.style.display = 'block';
  finalScoresDiv.innerHTML = '';
  data.players.forEach(p => {
    const div = document.createElement('div');
    div.textContent = `${p.name}: ${p.score}`;
    finalScoresDiv.appendChild(div);
  });
});

// --- Функції оновлення UI ---

function renderAlphabet() {
  alphabetContainer.innerHTML = '';
  alphabet.forEach(letter => {
    const span = document.createElement('span');
    span.textContent = letter;
    span.className = 'letter';
    alphabetContainer.appendChild(span);
  });
}

function renderPlayersList() {
  playersList.innerHTML = '';
  players.forEach(p => {
    const div = document.createElement('div');
    div.textContent = p.name;
    playersList.appendChild(div);
  });
}

function renderScoreboard() {
  scoreboardDiv.innerHTML = '';
  players.forEach((p, idx) => {
    const div = document.createElement('div');
    div.textContent = `${p.name}: ${p.score}`;
    if (idx === currentTurnIndex) div.style.fontWeight = 'bold';
    scoreboardDiv.appendChild(div);
  });
}

function updateCurrentPlayer() {
  if (players.length > 0) {
    currentPlayerSpan.textContent = players[currentTurnIndex].name;
  } else {
    currentPlayerSpan.textContent = '';
  }
}

// --- Відправка слова серверу ---
submitWordBtn.addEventListener('click', () => {
  const txt = wordInput.value.trim();
  wordInput.value = '';
  if (!txt) return;

  socket.emit('submit-word', {
    roomId: myRoomId,
    word: txt,
    playerName: myName
  }, (resp) => {
    if (!resp.success) {
      alert(resp.message || 'Невідома помилка.');
    }
  });
});
wordInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') submitWordBtn.click();
});

// --- Додатково: якщо є параметр ?room= у URL, автоматично відкриваємо форму приєднання ---
function getRoomIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('room') || '';
}
const prefillRoom = getRoomIdFromQuery();
if (prefillRoom) {
  lobbyDiv.style.display = 'none';
  joinRoomPanel.style.display = 'block';
  joinRoomIdInput.value = prefillRoom.toUpperCase();
}
