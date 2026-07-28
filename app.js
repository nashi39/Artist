// クイズデータ
const steps = [
  {
    question: "あなたは私が「画伯」だと思いますか？",
    emoji: "🎨",
    yesText: "YES",
    noText: "NO",
    setup: (noBtn) => {
      noBtn.style.transform = "scale(1)";
      noBtn.style.opacity = "1";
    }
  },
  {
    question: "ああ、芸術家の間違いか",
    emoji: "🖌️",
    yesText: "YES",
    noText: "NO",
    setup: (noBtn) => {
      noBtn.style.transform = "scale(0.85)";
      noBtn.style.opacity = "0.9";
    }
  },
  {
    question: "なら画家か？",
    emoji: "🖼️",
    yesText: "YES",
    noText: "NO",
    setup: (noBtn) => {
      noBtn.style.transform = "scale(0.7) rotate(-2deg)";
      noBtn.style.opacity = "0.75";
      noBtn.classList.add("shaking");
    }
  },
  {
    question: "うんうん。じゃあ巨匠だね？",
    emoji: "👨‍🎨",
    yesText: "YES",
    noText: "NO",
    setup: (noBtn) => {
      noBtn.classList.remove("shaking", "runaway");
      noBtn.classList.add("timid");
      noBtn.style.transform = "scale(0.55) rotate(3deg)";
      noBtn.style.opacity = "0.5";
    }
  },
  {
    question: "名匠なんて言い過ぎですよー",
    emoji: "🧔‍♂️", // GOAT (Greatest of All Time)
    yesText: "YES",
    noText: "NO",
    setup: (noBtn) => {
      // 5回目はボタンが逃げるモード
      noBtn.classList.remove("shaking", "timid");
      noBtn.classList.add("runaway");
      noBtn.style.transform = "none";
      noBtn.style.opacity = "1";
      noBtn.style.position = "fixed";
      noBtn.style.margin = "0";
      
      // 初期位置を設定
      const rect = noBtn.getBoundingClientRect();
      noBtn.style.left = `${rect.left}px`;
      noBtn.style.top = `${rect.top}px`;
    }
  }
];

let currentStep = 0;

// DOM要素
const quizCard = document.getElementById("quiz-card");
const resultCard = document.getElementById("result-card");
const progressBar = document.getElementById("progress-bar");
const stepIndicator = document.getElementById("step-indicator");
const questionText = document.getElementById("question-text");
const avatarEmoji = document.querySelector(".avatar-emoji");
const resultIcon = document.querySelector(".celebration-icon");
const resultTitle = document.querySelector(".result-title");
const resultText = document.querySelector(".result-text");
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");
const btnRestart = document.getElementById("btn-restart");

// 初期化
function initQuiz() {
  currentStep = 0;
  btnNo.classList.remove("runaway", "shaking", "timid", "preview-avoid");
  btnNo.style.position = "";
  btnNo.style.top = "";
  btnNo.style.left = "";
  btnNo.style.margin = "";
  btnNo.style.transform = "";
  btnNo.style.opacity = "";
  
  quizCard.classList.remove("hidden");
  resultCard.classList.add("hidden");
  
  updateStep();
}

// ステップの更新
function updateStep() {
  const stepData = steps[currentStep];
  
  // テキストと絵文字の反映
  questionText.textContent = stepData.question;
  avatarEmoji.textContent = stepData.emoji;
  btnYes.textContent = stepData.yesText;
  btnNo.textContent = stepData.noText;
  
  // プログレスバーの更新
  const progressPercent = ((currentStep + 1) / steps.length) * 100;
  progressBar.style.width = `${progressPercent}%`;
  stepIndicator.textContent = `${currentStep + 1} / ${steps.length}`;
  
  // 各ステップに応じたNoボタンのセットアップ
  stepData.setup(btnNo);
}

// Yesボタンの処理
btnYes.addEventListener("click", () => {
  showCelebration();
});

function showCelebration() {
  quizCard.classList.add("hidden");
  resultCard.classList.remove("hidden");

  if (currentStep === steps.length - 1) {
    resultIcon.textContent = "🤣";
    resultTitle.textContent = "Noでいけると思った？";
    resultText.textContent = "深夜テンション作ったので多少の煽りは許してください。";
  } else {
    resultIcon.textContent = "😎";
    resultTitle.textContent = "やっぱりそうだよね～";
    resultText.textContent = "こっちはそこまで想定していなかったので特にありません。";
  }
  
  // 紙吹雪を降らせる
  const duration = 4 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // 左右から紙吹雪を打ち上げる
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
  }, 250);
}

// Noボタンの処理（1〜4ステップ目）
btnNo.addEventListener("click", (e) => {
  if (currentStep < steps.length - 1) {
    currentStep++;
    updateStep();
  } else {
    // 5ステップ目はクリック（タップ）できず逃げるはずだが、
    // 万が一クリックできてしまった場合（キーボード操作など）のフォールバック
    e.preventDefault();
    moveNoButton();
  }
});

// ボタンをランダムに逃がす処理
function moveNoButton() {
  if (!btnNo.classList.contains("runaway")) return;
  
  const btnWidth = btnNo.offsetWidth || 100;
  const btnHeight = btnNo.offsetHeight || 50;
  
  // 画面のサイズからマージンを引いた範囲でランダムに座標を計算
  const maxX = window.innerWidth - btnWidth - 20;
  const maxY = window.innerHeight - btnHeight - 20;
  
  // 最小限の座標保証
  const randomX = Math.max(10, Math.floor(Math.random() * maxX));
  const randomY = Math.max(10, Math.floor(Math.random() * maxY));
  
  btnNo.style.left = `${randomX}px`;
  btnNo.style.top = `${randomY}px`;
}

// 4回目の予兆と5回目の逃走を扱う
function previewNoButton() {
  if (currentStep !== steps.length - 2) return;
  btnNo.classList.add("preview-avoid");
  setTimeout(() => {
    btnNo.classList.remove("preview-avoid");
  }, 220);
}

btnNo.addEventListener("pointerdown", (e) => {
  if (currentStep === steps.length - 1) {
    e.preventDefault();
    moveNoButton();
  }
  if (currentStep === steps.length - 2) {
    previewNoButton();
  }
});

btnNo.addEventListener("touchstart", (e) => {
  if (currentStep === steps.length - 1) {
    e.preventDefault();
    moveNoButton();
  }
  if (currentStep === steps.length - 2) {
    previewNoButton();
  }
}, { passive: false });

btnNo.addEventListener("pointermove", () => {
  if (currentStep === steps.length - 1) {
    moveNoButton();
  }
  if (currentStep === steps.length - 2) {
    previewNoButton();
  }
});

btnNo.addEventListener("mouseover", () => {
  if (currentStep === steps.length - 1) {
    moveNoButton();
  }
});

// もう一度試す
btnRestart.addEventListener("click", () => {
  initQuiz();
});

// アプリの初期起動
initQuiz();
