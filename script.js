// ===== 要素取得 =====
const card = document.querySelector('#card');
const timerText = document.querySelector('#timer');
const scoreText = document.querySelector('#score');
const highScoreText = document.querySelector('#highScore');
const restartBtn = document.querySelector('#restartBtn');
const comboText = document.querySelector('#combo');


// ===== ゲーム状態 =====
let isActive = false;
let isGameOver = false;
let timeLeft = 5;
let score = 0;
let highScore = Number(localStorage.getItem('highScore')) || 0;
let baseTime = 5;   //現在の制限時間
const minTime = 2;  //下限
let combo = 0;

// ===== 難易度制御 =====
let toggleInterval = 800;
let autoToggleId = null;
let timerId = null;

// ===== 初期表示 =====
highScoreText.textContent = `HIGH SCORE: ${highScore}`;
scoreText.textContent = `SCORE: ${score}`;
timerText.textContent = `TIME: ${timeLeft}`;
restartBtn.style.display = 'none';

// ===== カード ON / OFF 切替 =====
const toggleCard = () => {
  isActive = Math.random() > 0.5;

  if (isActive) {
    card.classList.add('active');
    card.textContent = 'ON';
  } else {
    card.classList.remove('active');
    card.textContent = 'OFF';
  }
};

// ===== 自動切替開始 =====
const startAutoToggle = () => {
  clearInterval(autoToggleId);
  autoToggleId = setInterval(() => {
    if (!isGameOver) toggleCard();
  }, toggleInterval);
};

// ===== タイマー開始 =====
const startTimer = () => {
  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    if (timeLeft < 0) timeLeft = 0;
    timerText.textContent = `TIME: ${timeLeft}`;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
};

// ===== ゲーム終了 =====
const endGame = () => {
  isGameOver = true;
  clearInterval(timerId);
  clearInterval(autoToggleId);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('highScore', highScore);
    highScoreText.textContent = `HIGH SCORE: ${highScore}`;
  }

  if (baseTime > minTime) {
    baseTime = Math.max(minTime, Math.floor(baseTime - 1));
  }
  card.classList.add('disabled');
  card.textContent = 'END';
  restartBtn.style.display = 'block';
};

// ===== クリック判定 =====
card.addEventListener('click', () => {
  if (isGameOver) return;

  if (isActive) {
    //正解演出
    card.classList.add('card-success');
    setTimeout(() => {
      card.classList.remove('card-success');
    }, 150);

    if (combo >= 3) {
      card.classList.add('combo-active');
    }
    combo++;
    score += combo;
    scoreText.textContent = `SCORE: ${score}`;
    comboText.textContent = `COMBO: ${combo}`;

    // 難易度アップ（3点ごと）
    if (score % 3 === 0 && toggleInterval > 300) {
      toggleInterval -= 100;
      startAutoToggle();
    }
  } else {
    //ミス
    card.classList.add('card-miss');
    setTimeout(() => {
      card.classList.remove('card-miss');
    }, 200);
    combo = 0;
    card.classList.remove('combo-active');

    timeLeft -= 1;
    if (timeLeft < 0) timeLeft = 0;
    timerText.textContent = `TIME: ${timeLeft}`;

    //即ゲームオーバー判定
    if (timeLeft <= 0) {
      endGame();
      return;
    }
  }

  toggleCard();
});

// ===== リスタート =====
restartBtn.addEventListener('click', () => {
  // 状態リセット
  isGameOver = false;
  timeLeft = baseTime;
  score = 0;
  toggleInterval = 800;
  combo = 0;

  timerText.textContent = `TIME: ${timeLeft}`;
  scoreText.textContent = `SCORE: ${score}`;
  comboText.textContent = `COMBO: ${combo}`;
  card.classList.remove('disabled');
  restartBtn.style.display = 'none';

  toggleCard();
  startAutoToggle();
  startTimer();
});

// ===== ゲーム開始 =====
toggleCard();
startAutoToggle();
startTimer();
