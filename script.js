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

// Переменная для таймера скрытия
let tooltipHideTimeout = null;

// ============================================================
// 2. ФУНКЦИЯ РАСЧЁТА ОЧКОВ
// ============================================================
function calculateScore(groupSize) {
  if (groupSize < 2) return 0;
  return groupSize * (groupSize - 1);
}

// ============================================================
// 3. ОБНОВЛЯЕМ handleHover — ПОКАЗЫВАЕМ ПОДСКАЗКУ
// ============================================================
handleHover = function(e) {
  const x = +e.target.dataset.x;
  const y = +e.target.dataset.y;
  const group = getGroup(x, y);
  
  // Очищаем старую подсветку
  clearHighlights();
  
  // Отменяем предыдущий таймер скрытия
  if (tooltipHideTimeout) {
    clearTimeout(tooltipHideTimeout);
    tooltipHideTimeout = null;
  }
  
  if (group.length >= 2) {
    // Подсвечиваем группу
    group.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
    
    // ---- ПОКАЗЫВАЕМ ПОДСКАЗКУ С ОЧКАМИ ----
    const points = calculateScore(group.length);
    scoreTooltip.textContent = `+${points}`;
    scoreTooltip.style.display = 'block';
    scoreTooltip.style.opacity = '1';
    
    // Позиционируем подсказку (чуть ниже-правее курсора)
    const offsetX = 20;
    const offsetY = 15;
    let left = e.clientX + offsetX;
    let top = e.clientY + offsetY;
    
    // Корректировка, чтобы не выходила за экран
    // Для этого сначала временно показываем, чтобы узнать размеры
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
    // ---------------------------------------
    
  } else {
    // Скрываем подсказку, если группа < 2
    hideTooltip();
  }
};

// ============================================================
// 4. ФУНКЦИЯ СКРЫТИЯ ПОДСКАЗКИ (с задержкой)
// ============================================================
function hideTooltip() {
  // Отменяем предыдущий таймер, если был
  if (tooltipHideTimeout) {
    clearTimeout(tooltipHideTimeout);
    tooltipHideTimeout = null;
  }
  
  // Устанавливаем новый таймер на скрытие
  tooltipHideTimeout = setTimeout(() => {
    scoreTooltip.style.opacity = '0';
    setTimeout(() => {
      scoreTooltip.style.display = 'none';
    }, 200);
    tooltipHideTimeout = null;
  }, 150); // небольшая задержка, чтобы избежать мерцания
}

// ============================================================
// 5. ОБНОВЛЯЕМ clearHighlights
// ============================================================
clearHighlights = function() {
  document.querySelectorAll(".highlight").forEach(d => d.classList.remove("highlight"));
  hideTooltip();
};

// ============================================================
// 6. ДОПОЛНИТЕЛЬНО: Скрываем подсказку при выходе с доски
// ============================================================
// Добавляем обработчик на boardEl
boardEl.addEventListener("mouseleave", function() {
  clearHighlights();
});
  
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

