
    const topicInput = document.getElementById('game-topic');
    const countInput = document.getElementById('player-count');
    const nameInputsDiv = document.getElementById('name-inputs');
    const startBtn = document.getElementById('start-btn');
    const settingsDiv = document.getElementById('settings');
    const gameDiv = document.getElementById('game');
    const resultsDiv = document.getElementById('results');
    const displayTopic = document.getElementById('display-topic');
    const alphabetContainer = document.getElementById('alphabet');
    const playersList = document.getElementById('players-list');
    const scoreboardDiv = document.getElementById('scoreboard');
    const finalScoresDiv = document.getElementById('final-scores');
    const currentPlayerSpan = document.getElementById('current-player');
    const wordInput = document.getElementById('word-input');
    const submitWordBtn = document.getElementById('submit-word');

    let players = [];
    let currentPlayerIndex = 0;
    let availableLetters = [];
    const alphabetconst = Array.from('АБВГДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ');

    countInput.addEventListener('input', () => {
      nameInputsDiv.innerHTML = '';
      const count = parseInt(countInput.value) || 1;
      for (let i = 1; i <= count; i++) {
        const label = document.createElement('label');
        label.textContent = `Ім’я гравця ${i}:`;
        const input = document.createElement('input');
        input.type = 'text';
        input.id = `player-name-${i}`;
        input.placeholder = `Гравець ${i}`;
        label.appendChild(input);
        nameInputsDiv.appendChild(label);
      }
    });
    countInput.dispatchEvent(new Event('input'));

    startBtn.addEventListener('click', () => {
      const topic = topicInput.value.trim() || 'Без теми';
      displayTopic.textContent = `Тема: ${topic}`;
      players = [];
      const count = parseInt(countInput.value) || 1;
      for (let i = 1; i <= count; i++) {
        const name = document.getElementById(`player-name-${i}`).value.trim() || `Гравець ${i}`;
        players.push({ name, score: 0 });
      }
      for (let i = players.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [players[i], players[j]] = [players[j], players[i]];
      }
      resetAlphabet(); renderAlphabet();
      renderPlayers(); renderScoreboard();
      currentPlayerIndex = 0; updateCurrentPlayer();
      settingsDiv.style.display = 'none';
      gameDiv.style.display = 'block';
    });

    function resetAlphabet() { availableLetters = Array.from('АБВГДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'); }
    function renderAlphabet() {
      alphabetContainer.innerHTML = '';
      alphabetconst.forEach(letter => {
        const span = document.createElement('span');
        span.textContent = letter;
        if(!availableLetters.includes(letter)) span.style.opacity = '.5';
        span.className = 'letter';
        alphabetContainer.appendChild(span);
      });
    }
    function renderPlayers() {
      playersList.innerHTML = '';
      players.forEach(p => {
        const div = document.createElement('div'); div.textContent = p.name;
        playersList.appendChild(div);
      });
    }
    function renderScoreboard() {
      scoreboardDiv.innerHTML = '';
      players.forEach((p, idx) => {
        const div = document.createElement('div');
        div.textContent = `${p.name}: ${p.score}`;
        if (idx === currentPlayerIndex) div.style.fontWeight = 'bold';
        scoreboardDiv.appendChild(div);
      });
    }
    function updateCurrentPlayer() { currentPlayerSpan.textContent = players[currentPlayerIndex].name; }

    submitWordBtn.addEventListener('click', handleWord);
    wordInput.addEventListener('keyup', e => { if (e.key === 'Enter') handleWord(); });

    function handleWord() {
      const word = wordInput.value.trim().toUpperCase(); wordInput.value = '';
      if (!word) return;
      if (![...word].every(ch => availableLetters.includes(ch))) {
        alert('Некоректне слово: деякі літери вже використані.'); return;
      }
      const first = word[0];
      availableLetters = availableLetters.filter(l => l !== first);
      players[currentPlayerIndex].score++;
      renderAlphabet(); advanceTurn();
    }
    function advanceTurn() {
      if (!availableLetters.length) return endGame();
      currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
      renderScoreboard(); updateCurrentPlayer();
    }
    function endGame() {
      gameDiv.style.display = 'none'; resultsDiv.style.display = 'block';
      finalScoresDiv.innerHTML = '';
      players.forEach(p => {
        const div = document.createElement('div'); div.textContent = `${p.name}: ${p.score}`;
        finalScoresDiv.appendChild(div);
      });
    }
