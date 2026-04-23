// DOM elements
const wpmDisplay = document.getElementById('wpm-display');
const accuracyDisplay = document.getElementById('accuracy-display');
const timeDisplay = document.getElementById('time-display');
const personalBestDisplay = document.getElementById('personal-best');
const passageEl = document.getElementById('passage');
const hiddenInput = document.getElementById('hidden-input');
const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const goAgainBtn = document.getElementById('go-again-btn');
const resultsCard = document.getElementById('results-card');
const resultsTitle = document.getElementById('results-title');
const resultsMessage = document.getElementById('results-message');
const resultsIcon = document.getElementById('results-icon');
const resultWpm = document.getElementById('result-wpm');
const resultAccuracy = document.getElementById('result-accuracy');
const resultChars = document.getElementById('result-chars');
const difficultyBtns = document.querySelectorAll('[data-difficulty]');
const modeBtns = document.querySelectorAll('[data-mode]');
const durationBtns = document.querySelectorAll('[data-duration]');
const categoryBtns = document.querySelectorAll('[data-category]');
const difficultySelect = document.getElementById('difficulty-select');
const modeSelect = document.getElementById('mode-select');
const durationSelect = document.getElementById('duration-select');
const categorySelect = document.getElementById('category-select');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const keyboardEl = document.getElementById('keyboard');
const downloadBtn = document.getElementById('download-btn');
const shareTwitter = document.getElementById('share-twitter');
const shareTelegram = document.getElementById('share-telegram');
const shareFacebook = document.getElementById('share-facebook');
const shareNative = document.getElementById('share-native');

// State
let passages = {};
let passage = '';
let typed = '';
let totalErrors = 0;
let started = false;
let completed = false;
let timer = null;
let startTime = null;
let timeLeft = 60;
let timeElapsed = 0;
let currentDifficulty = 'easy';
let currentMode = 'timed';
let currentDuration = 60;
let currentCategory = 'standard';
let keyErrors = {};
let keyPresses = {};
let finalWpm = 0;
let finalAccuracy = 0;
let finalChars = '';

// Load personal best on startup
const storedPB = localStorage.getItem('personalBest');
if (storedPB) personalBestDisplay.textContent = storedPB;

// Keyboard layout
const keyboardRows = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l'],
  ['z','x','c','v','b','n','m']
];

// Functions
function loadPassage() {
  let key;
  if (currentCategory === 'quotes') key = 'quotes';
  else if (currentCategory === 'code') key = 'code';
  else key = currentDifficulty;
  const list = passages[key];
  const random = Math.floor(Math.random() * list.length);
  passage = list[random].text;
  renderPassage();
}

function renderPassage() {
  passageEl.innerHTML = '';
  passage.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char;
    if (i < typed.length) {
      span.classList.add(typed[i] === char ? 'correct' : 'error');
    } else if (i === typed.length) {
      span.classList.add('cursor');
    }
    passageEl.appendChild(span);
  });
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function updateTimeColor() {
  timeDisplay.classList.remove('time-green', 'time-yellow', 'time-red');
  if (currentMode === 'timed') {
    if (timeLeft > 20) timeDisplay.classList.add('time-green');
    else if (timeLeft > 10) timeDisplay.classList.add('time-yellow');
    else timeDisplay.classList.add('time-red');
  }
}

function updateStats() {
  const elapsed = currentMode === 'timed' ? currentDuration - timeLeft : timeElapsed;
  const minutes = Math.max(elapsed, 1) / 60;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === passage[i]) correct++;
  }
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
  wpmDisplay.textContent = wpm;
  accuracyDisplay.textContent = accuracy + '%';
}

function startTimer() {
  startTime = Date.now();
  timer = setInterval(function() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    if (currentMode === 'timed') {
      timeLeft = currentDuration - elapsed;
      timeDisplay.textContent = formatTime(timeLeft);
      updateTimeColor();
      if (timeLeft <= 0) endTest();
    } else {
      timeElapsed = elapsed;
      timeDisplay.textContent = formatTime(timeElapsed);
    }
    updateStats();
  }, 500);
}

function startTest() {
  if (started) return;
  started = true;
  startOverlay.classList.add('hidden');
  startTimer();
  setTimeout(() => hiddenInput.focus(), 50);
}

function launchConfetti() {
  const container = document.createElement('div');
  container.classList.add('confetti-container');
  document.body.appendChild(container);
  const colors = ['#4ade80', '#60a5fa', '#f59e0b', '#ef4444', '#a855f7'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.classList.add('confetti-piece');
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (Math.random() * 8 + 5) + 'px';
    piece.style.height = (Math.random() * 8 + 5) + 'px';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
    piece.style.animationDelay = (Math.random() * 1.5) + 's';
    container.appendChild(piece);
  }
  setTimeout(() => container.remove(), 4000);
}

function updatePersonalBest(wpm) {
  const stored = parseInt(localStorage.getItem('personalBest') || '0');
  if (stored === 0) {
    localStorage.setItem('personalBest', wpm);
    personalBestDisplay.textContent = wpm;
    resultsTitle.textContent = 'Baseline Established!';
    resultsMessage.textContent = 'Your first score is set as your personal best.';
  } else if (wpm > stored) {
    localStorage.setItem('personalBest', wpm);
    personalBestDisplay.textContent = wpm;
    resultsTitle.textContent = 'High Score Smashed!';
    resultsMessage.textContent = 'Amazing! You beat your personal best!';
    resultsIcon.src = './assets/images/icon-new-pb.svg';
    launchConfetti();
  } else {
    resultsTitle.textContent = 'Test Complete!';
    resultsMessage.textContent = 'Solid run. Keep pushing to beat your high score.';
  }
}

function saveToHistory(wpm, accuracy) {
  const history = JSON.parse(localStorage.getItem('typingHistory') || '[]');
  const entry = {
    wpm, accuracy,
    mode: currentMode,
    difficulty: currentDifficulty,
    duration: currentDuration,
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  history.unshift(entry);
  if (history.length > 20) history.pop();
  localStorage.setItem('typingHistory', JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem('typingHistory') || '[]');
  if (history.length === 0) {
    historyList.innerHTML = '<p class="history-empty">No tests completed yet. Start typing to build your history!</p>';
    return;
  }
  historyList.innerHTML = history.map(entry => `
    <div class="history-item">
      <div class="history-item-stats">
        <div class="history-item-stat wpm"><strong>${entry.wpm}</strong> WPM</div>
        <div class="history-item-stat accuracy"><strong>${entry.accuracy}%</strong> accuracy</div>
        <div class="history-item-stat">
          ${entry.mode === 'timed' ? entry.duration + 's' : 'Passage'} · ${entry.difficulty}
        </div>
      </div>
      <div class="history-item-date">${entry.date} ${entry.time}</div>
    </div>
  `).join('');
}

function buildKeyboard() {
  keyboardEl.innerHTML = '';
  keyboardRows.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.classList.add('keyboard-row');
    row.forEach(key => {
      const keyEl = document.createElement('div');
      keyEl.classList.add('key');
      keyEl.dataset.key = key;
      keyEl.textContent = key.toUpperCase();
      rowEl.appendChild(keyEl);
    });
    keyboardEl.appendChild(rowEl);
  });
}

function updateHeatmap() {
  const allErrors = Object.values(keyErrors);
  const maxErrors = Math.max(...allErrors, 1);
  document.querySelectorAll('.key').forEach(keyEl => {
    const key = keyEl.dataset.key;
    const errors = keyErrors[key] || 0;
    const presses = keyPresses[key] || 0;
    keyEl.classList.remove('heat-low', 'heat-mid', 'heat-high', 'pressed');
    let countEl = keyEl.querySelector('.key-count');
    if (!countEl) {
      countEl = document.createElement('span');
      countEl.classList.add('key-count');
      keyEl.appendChild(countEl);
    }
    if (presses > 0) {
      keyEl.classList.add('pressed');
      countEl.textContent = errors > 0 ? errors + '✗' : presses;
      const ratio = errors / maxErrors;
      if (ratio > 0.6) keyEl.classList.add('heat-high');
      else if (ratio > 0.2) keyEl.classList.add('heat-mid');
      else if (errors > 0) keyEl.classList.add('heat-low');
    } else {
      countEl.textContent = '';
    }
  });
}

function resetHeatmap() {
  keyErrors = {};
  keyPresses = {};
  updateHeatmap();
}

function generateResultCard(wpm, accuracy, chars) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

  ctx.fillStyle = '#1d6ef5';
  ctx.fillRect(0, 0, canvas.width, 4);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 18px sans-serif';
  ctx.fillText('TYPING SPEED TEST', 50, 60);

  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 120px sans-serif';
  ctx.fillText(wpm, 50, 210);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('WPM', 50, 250);

  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(50, 280);
  ctx.lineTo(750, 280);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(accuracy + '%', 50, 360);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 18px sans-serif';
  ctx.fillText('ACCURACY', 50, 395);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(chars, 300, 360);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 18px sans-serif';
  ctx.fillText('CHARACTERS', 300, 395);

  ctx.fillStyle = '#6b7280';
  ctx.font = '500 16px sans-serif';
  ctx.fillText(
    currentMode === 'timed' ? currentDuration + 's · ' + currentDifficulty : 'Passage · ' + currentDifficulty,
    550, 395
  );

  ctx.fillStyle = '#374151';
  ctx.font = '500 14px sans-serif';
  ctx.fillText('frontendmentor.io', 50, 430);

  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString(), 750, 430);

  return canvas;
}

function getShareText() {
  return `🎯 I just scored ${finalWpm} WPM with ${finalAccuracy}% accuracy on a typing speed test! Can you beat me? #TypingSpeedTest #TypeFast`;
}

function downloadCard() {
  const canvas = generateResultCard(finalWpm, finalAccuracy, finalChars);
  const link = document.createElement('a');
  link.download = 'typing-result.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function shareToTwitter() {
  const text = encodeURIComponent(getShareText());
  window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
}

function shareToTelegram() {
  const text = encodeURIComponent(getShareText());
  window.open(`https://t.me/share/url?url=https://www.frontendmentor.io&text=${text}`, '_blank');
}

function shareToFacebook() {
  downloadCard();
  setTimeout(() => {
    alert('Card downloaded! On Facebook, create a post and upload the image from your downloads.');
  }, 500);
}

async function shareNativeResult() {
  const canvas = generateResultCard(finalWpm, finalAccuracy, finalChars);
  if (navigator.share) {
    canvas.toBlob(async (blob) => {
      const file = new File([blob], 'typing-result.png', { type: 'image/png' });
      try {
        await navigator.share({
          title: 'My Typing Speed Test Result',
          text: getShareText(),
          files: [file]
        });
      } catch (err) {
        downloadCard();
      }
    });
  } else {
    downloadCard();
    alert('Download complete! Share it manually on Instagram or any platform.');
  }
}

function endTest() {
  clearInterval(timer);
  completed = true;
  const elapsed = currentMode === 'timed' ? currentDuration - timeLeft : timeElapsed;
  const minutes = Math.max(elapsed, 1) / 60;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === passage[i]) correct++;
  }
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;

  finalWpm = wpm;
  finalAccuracy = accuracy;
  finalChars = correct + '/' + totalErrors;

  resultWpm.textContent = wpm;
  resultAccuracy.textContent = accuracy + '%';
  resultChars.textContent = correct + '/' + totalErrors;
  resultsCard.classList.remove('hidden');
  document.getElementById('heatmap-section').style.display = 'block';
  updatePersonalBest(wpm);
  saveToHistory(wpm, accuracy);
}

function resetTest() {
  clearInterval(timer);
  typed = '';
  totalErrors = 0;
  started = false;
  completed = false;
  timer = null;
  startTime = null;
  timeLeft = currentDuration;
  timeElapsed = 0;
  hiddenInput.value = '';
  wpmDisplay.textContent = '0';
  accuracyDisplay.textContent = '100%';
  timeDisplay.textContent = formatTime(currentDuration);
  timeDisplay.classList.remove('time-green', 'time-yellow', 'time-red');
  resultsCard.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  resultsIcon.src = './assets/images/icon-completed.svg';
  document.getElementById('heatmap-section').style.display = 'none';
  resetHeatmap();
  loadPassage();
}

// Event listeners
startBtn.addEventListener('click', startTest);
document.querySelector('.typing-area').addEventListener('click', startTest);
restartBtn.addEventListener('click', resetTest);
goAgainBtn.addEventListener('click', resetTest);
clearHistoryBtn.addEventListener('click', function() {
  localStorage.removeItem('typingHistory');
  renderHistory();
});
downloadBtn.addEventListener('click', downloadCard);
shareTwitter.addEventListener('click', shareToTwitter);
shareTelegram.addEventListener('click', shareToTelegram);
shareFacebook.addEventListener('click', shareToFacebook);
shareNative.addEventListener('click', shareNativeResult);

hiddenInput.addEventListener('input', function() {
  if (completed) return;
  const newTyped = hiddenInput.value;
  if (newTyped.length > typed.length) {
    const i = newTyped.length - 1;
    const pressedKey = newTyped[i].toLowerCase();
    keyPresses[pressedKey] = (keyPresses[pressedKey] || 0) + 1;
    if (newTyped[i] !== passage[i]) {
      totalErrors++;
      const expectedKey = passage[i].toLowerCase();
      keyErrors[expectedKey] = (keyErrors[expectedKey] || 0) + 1;
    }
  }
  typed = newTyped;
  renderPassage();
  updateStats();
  updateHeatmap();
  if (typed.length >= passage.length) endTest();
});

difficultyBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    currentDifficulty = this.dataset.difficulty;
    difficultyBtns.forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    resetTest();
  });
});

modeBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    currentMode = this.dataset.mode;
    modeBtns.forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    resetTest();
  });
});

durationBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    currentDuration = parseInt(this.dataset.duration);
    durationBtns.forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    resetTest();
  });
});

categoryBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    currentCategory = this.dataset.category;
    categoryBtns.forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    resetTest();
  });
});

difficultySelect.addEventListener('change', function() {
  currentDifficulty = this.value;
  difficultyBtns.forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-difficulty="${this.value}"]`).classList.add('active');
  resetTest();
});

modeSelect.addEventListener('change', function() {
  currentMode = this.value;
  modeBtns.forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-mode="${this.value}"]`).classList.add('active');
  resetTest();
});

durationSelect.addEventListener('change', function() {
  currentDuration = parseInt(this.value);
  durationBtns.forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-duration="${this.value}"]`).classList.add('active');
  resetTest();
});

categorySelect.addEventListener('change', function() {
  currentCategory = this.value;
  categoryBtns.forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-category="${this.value}"]`).classList.add('active');
  resetTest();
});

// Fetch and initialise
fetch('./data.json')
  .then(res => res.json())
  .then(data => {
    passages = data;
    loadPassage();
    buildKeyboard();
    renderHistory();
  });