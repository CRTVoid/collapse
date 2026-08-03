document.addEventListener("DOMContentLoaded", function () {
  // Темная тема переключатель
  const toggle = document.getElementById("toggleSwitch");
  if (toggle) {
    toggle.addEventListener("change", function () {
      document.body.classList.toggle("dark-mode");
      document.documentElement.classList.toggle("dark-mode");
    });
  }

 // ============================================================
// ПРОВЕРКА: устройство с мышью или тач-устройство
// ============================================================
function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Если это тач-устройство — просто выходим, ничего не делаем
if (isTouchDevice()) {
  console.log('[Score Preview] Отключено на тач-устройствах');
  // Можно даже ничего не добавлять
} else {
  // ============================================================
  // 1. СОЗДАЁМ ЭЛЕМЕНТ ПОДСКАЗКИ (Score Preview)
  // ============================================================
  const scoreTooltip = document.createElement('div');
  scoreTooltip.id = 'score-tooltip';
  scoreTooltip.style.cssText = `
    position: fixed;
    padding: 4px 10px;
    background: rgba(0, 0, 0, 0.75);
    color: #fff;
    font-family: 'Days One', sans-serif;
    font-size: 20px;
    border-radius: 30px;
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.15s ease;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
    backdrop-filter: blur(2px);
    border: 1px solid rgba(255,255,255,0.15);
    display: none;
    white-space: nowrap;
  `;
  document.body.appendChild(scoreTooltip);

  let tooltipHideTimeout = null;

  function calculateScore(groupSize) {
    if (groupSize < 2) return 0;
    return groupSize * (groupSize - 1);
  }

  function hideTooltip() {
    if (tooltipHideTimeout) {
      clearTimeout(tooltipHideTimeout);
      tooltipHideTimeout = null;
    }
    tooltipHideTimeout = setTimeout(() => {
      scoreTooltip.style.opacity = '0';
      setTimeout(() => {
        scoreTooltip.style.display = 'none';
      }, 200);
      tooltipHideTimeout = null;
    }, 150);
  }

  // ============================================================
  // ПЕРЕОПРЕДЕЛЯЕМ handleHover (только для десктопа)
  // ============================================================
  const originalHandleHover = handleHover;

  handleHover = function(e) {
    const x = +e.target.dataset.x;
    const y = +e.target.dataset.y;
    const group = getGroup(x, y);
    
    clearHighlights();
    
    if (tooltipHideTimeout) {
      clearTimeout(tooltipHideTimeout);
      tooltipHideTimeout = null;
    }
    
    if (group.length >= 2) {
      group.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
      
      const points = calculateScore(group.length);
      scoreTooltip.textContent = `+${points}`;
      scoreTooltip.style.display = 'block';
      scoreTooltip.style.opacity = '1';
      
      const offsetX = 20;
      const offsetY = 15;
      let left = e.clientX + offsetX;
      let top = e.clientY + offsetY;
      
      const tooltipWidth = scoreTooltip.offsetWidth || 80;
      const tooltipHeight = scoreTooltip.offsetHeight || 40;
      
      if (left + tooltipWidth > window.innerWidth - 10) {
        left = e.clientX - tooltipWidth - 10;
      }
      if (top + tooltipHeight > window.innerHeight - 10) {
        top = e.clientY - tooltipHeight - 10;
      }
      
      scoreTooltip.style.left = left + 'px';
      scoreTooltip.style.top = top + 'px';
    } else {
      hideTooltip();
    }
  };

  // ============================================================
  // ПЕРЕОПРЕДЕЛЯЕМ clearHighlights (только для десктопа)
  // ============================================================
  const originalClearHighlights = clearHighlights;

  clearHighlights = function() {
    document.querySelectorAll(".highlight").forEach(d => d.classList.remove("highlight"));
    hideTooltip();
  };

  // Добавляем обработчик на boardEl
  boardEl.addEventListener("mouseleave", function() {
    clearHighlights();
  });
}
  
  // 👇 Добавляем инициализацию SDK
//  initYandexSDK();
});

document.addEventListener("DOMContentLoaded", function () {
  const newGameButton = document.getElementById("newGame");

  if (newGameButton) {
    newGameButton.addEventListener("click", () => {
      showAdThenStartGame();
    });
  }
});


 ///Завершение игры — отображение результата
function showGameOver(score) {
  document.getElementById("final-score").textContent = score;
  document.getElementById("overlay").style.display = "block";
  document.getElementById("gameover-popup").style.display = "flex";

  updateVkShareLink(score);
  updateWaShareLink(score);
}

// Перезапуск игры (без рекламы)
function restartGame() {
  document.getElementById("overlay").style.display = "none";
  document.getElementById("gameover-popup").style.display = "none";
  init(); // старт новой игры
}

// Тестовая кнопка завершения игры
document.getElementById("force-end").addEventListener("click", () => {
  showGameOver(score);
});

window.addEventListener("resize", resizeBoard);
document.addEventListener("DOMContentLoaded", () => {
  resizeBoard();
});

function resizeBoard() {
  const board = document.querySelector(".board");
  const screenWidth = window.innerWidth;

  // Максимальная ширина board — 320px
  const boardWidth = Math.min(screenWidth * 0.9, 320);
  const cellSize = boardWidth / 10; // 10 столбцов

  board.style.width = boardWidth + "px";
  board.style.height = cellSize * 13 + "px"; // 13 строк

  // Обновляем размер шариков (если они есть)
  const cells = board.querySelectorAll(".cell");
  cells.forEach(cell => {
    cell.style.width = cellSize + "px";
    cell.style.height = cellSize + "px";
  });

  // Обновим также размер шкалы очков, если нужно
  const scoreWrapper = document.querySelector(".score-wrapper");
  if (scoreWrapper) {
    scoreWrapper.style.width = boardWidth + "px";
  }
}

//const soundPool = Array.from({ length: 4 }, () => {
//  const audio = new Audio("sounds/click1.wav");
//  audio.preload = "auto";
//  return audio;
//});
//
//function playBreakSound() {
//  const sound = document.getElementById('break-sound');
//  if (sound) {
//    sound.currentTime = 0;
//    sound.play().catch(() => {}); // игнор ошибок
//  }
//}
//
//function vibrate() {
//  if (navigator.vibrate) {
//    navigator.vibrate(80);
//  }
//}

// Сброс затемнения кнопок и pointer-events

