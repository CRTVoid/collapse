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
  padding: 4px 12px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  font-family: 'Days One', sans-serif;
  font-size: 20px;
  border-radius: 30px;
  pointer-events: none;
  z-index: 9999;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  backdrop-filter: blur(2px);
  border: 1px solid rgba(255,255,255,0.15);
  display: none;
  white-space: nowrap;
  will-change: transform, left, top;
`;
document.body.appendChild(scoreTooltip);

// ============================================================
// 2. ПЕРЕМЕННЫЕ ДЛЯ ИНЕРЦИИ
// ============================================================
let currentGroup = [];
let currentGroupPoints = 0;
let isTooltipActive = false;

// Позиция пузырька (с плавным сглаживанием)
let tooltipX = 0;
let tooltipY = 0;
let targetX = 0;
let targetY = 0;

// Плавность следования (0.06 = почти мгновенно, но с воздушностью)
const SMOOTH_FACTOR = 0.06;

// ============================================================
// 3. ФУНКЦИЯ РАСЧЁТА ОЧКОВ
// ============================================================
function calculateScore(groupSize) {
  if (groupSize < 2) return 0;
  return groupSize * (groupSize - 1);
}

// ============================================================
// 4. АНИМАЦИОННЫЙ ЦИКЛ (для плавного следования)
// ============================================================
function animateTooltip() {
  if (!isTooltipActive || currentGroup.length < 2) {
    requestAnimationFrame(animateTooltip);
    return;
  }

  // Плавное приближение к целевой позиции
  const dx = targetX - tooltipX;
  const dy = targetY - tooltipY;
  
  const distance = Math.sqrt(dx * dx + dy * dy);
  let speed = SMOOTH_FACTOR;
  
  // Если далеко — ускоряемся, чтобы не отставать
  if (distance > 100) {
    speed = 0.15;
  } else if (distance > 50) {
    speed = 0.1;
  }
  
  tooltipX += dx * speed;
  tooltipY += dy * speed;

  // Применяем позицию
  scoreTooltip.style.left = tooltipX + 'px';
  scoreTooltip.style.top = tooltipY + 'px';

  requestAnimationFrame(animateTooltip);
}

// Запускаем анимационный цикл
animateTooltip();

// ============================================================
// 5. ПОКАЗАТЬ ПОДСКАЗКУ (МГНОВЕННО)
// ============================================================
function showTooltipForGroup(group, event) {
  if (group.length < 2) {
    hideTooltipImmediate();
    return;
  }

  const points = calculateScore(group.length);
  
  // Если группа изменилась — обновляем текст
  if (currentGroupPoints !== points) {
    currentGroupPoints = points;
    scoreTooltip.textContent = `+${points}`;
  }

  // Обновляем текущую группу
  const wasInactive = !isTooltipActive || currentGroup.length === 0;
  currentGroup = group;
  isTooltipActive = true;
  
  // Вычисляем целевую позицию
  const offsetX = 20;
  const offsetY = 15;
  let left = event.clientX + offsetX;
  let top = event.clientY + offsetY;

  const tooltipWidth = scoreTooltip.offsetWidth || 80;
  const tooltipHeight = scoreTooltip.offsetHeight || 40;

  if (left + tooltipWidth > window.innerWidth - 10) {
    left = event.clientX - tooltipWidth - 10;
  }
  if (top + tooltipHeight > window.innerHeight - 10) {
    top = event.clientY - tooltipHeight - 10;
  }

  targetX = left;
  targetY = top;
  
  // Если подсказка была скрыта — показываем мгновенно
  if (wasInactive || scoreTooltip.style.display === 'none') {
    // Мгновенно ставим в правильную позицию
    tooltipX = targetX;
    tooltipY = targetY;
    scoreTooltip.style.left = tooltipX + 'px';
    scoreTooltip.style.top = tooltipY + 'px';
    scoreTooltip.style.display = 'block';
  }
}

// ============================================================
// 6. СКРЫТИЕ ПОДСКАЗКИ (МГНОВЕННО)
// ============================================================
function hideTooltipImmediate() {
  isTooltipActive = false;
  currentGroup = [];
  currentGroupPoints = 0;
  scoreTooltip.style.display = 'none';
}

// ============================================================
// 7. ОБНОВЛЕНИЕ ПОЗИЦИИ (без привязки к кубам)
// ============================================================
function updateTooltipTarget(event) {
  if (!isTooltipActive || currentGroup.length < 2) {
    return;
  }

  const offsetX = 20;
  const offsetY = 15;
  let left = event.clientX + offsetX;
  let top = event.clientY + offsetY;

  const tooltipWidth = scoreTooltip.offsetWidth || 80;
  const tooltipHeight = scoreTooltip.offsetHeight || 40;

  if (left + tooltipWidth > window.innerWidth - 10) {
    left = event.clientX - tooltipWidth - 10;
  }
  if (top + tooltipHeight > window.innerHeight - 10) {
    top = event.clientY - tooltipHeight - 10;
  }

  targetX = left;
  targetY = top;
}

// ============================================================
// 8. ПРОВЕРКА НА ТАЧ-УСТРОЙСТВО
// ============================================================
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ============================================================
// 9. ОБНОВЛЯЕМ handleHover
// ============================================================
if (!isTouchDevice) {
  const originalHandleHover = handleHover;
  const originalClearHighlights = clearHighlights;

  handleHover = function(e) {
    const x = +e.target.dataset.x;
    const y = +e.target.dataset.y;
    const group = getGroup(x, y);
    
    clearHighlights();
    
    if (group.length >= 2) {
      group.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
      showTooltipForGroup(group, e);
    } else {
      hideTooltipImmediate();
    }
  };

  clearHighlights = function() {
    document.querySelectorAll(".highlight").forEach(d => d.classList.remove("highlight"));
    hideTooltipImmediate();
  };

  // ============================================================
  // 10. ГЛОБАЛЬНОЕ ОТСЛЕЖИВАНИЕ МЫШИ ДЛЯ ОБНОВЛЕНИЯ ЦЕЛИ
  // ============================================================
  document.addEventListener("mousemove", function(e) {
    if (isTooltipActive && currentGroup.length >= 2) {
      const boardRect = boardEl.getBoundingClientRect();
      const isOverBoard = e.clientX >= boardRect.left && e.clientX <= boardRect.right &&
                          e.clientY >= boardRect.top && e.clientY <= boardRect.bottom;
      
      if (isOverBoard) {
        const elements = document.elementsFromPoint(e.clientX, e.clientY);
        const cellElement = elements.find(el => el.classList && el.classList.contains("cell"));
        
        if (cellElement) {
          const x = +cellElement.dataset.x;
          const y = +cellElement.dataset.y;
          const isInGroup = currentGroup.some(p => p.x === x && p.y === y);
          
          if (isInGroup) {
            updateTooltipTarget(e);
          } else {
            const newGroup = getGroup(x, y);
            if (newGroup.length >= 2) {
              clearHighlights();
              newGroup.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
              showTooltipForGroup(newGroup, e);
            } else {
              clearHighlights();
            }
          }
        }
      } else {
        clearHighlights();
      }
    }
  });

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

