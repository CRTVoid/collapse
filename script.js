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
  opacity: 0;
  transition: opacity 0.1s ease;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  backdrop-filter: blur(2px);
  border: 1px solid rgba(255,255,255,0.15);
  display: none;
  white-space: nowrap;
  will-change: transform;
`;
document.body.appendChild(scoreTooltip);

// ============================================================
// 2. ПЕРЕМЕННЫЕ ДЛЯ ОТСЛЕЖИВАНИЯ СОСТОЯНИЯ
// ============================================================
let currentHoverGroup = []; // текущая группа под курсором
let isTooltipVisible = false;

// ============================================================
// 3. ФУНКЦИЯ РАСЧЁТА ОЧКОВ
// ============================================================
function calculateScore(groupSize) {
  if (groupSize < 2) return 0;
  return groupSize * (groupSize - 1);
}

// ============================================================
// 4. ПОКАЗАТЬ ПОДСКАЗКУ С ПРИВЯЗКОЙ К КУРСОРУ
// ============================================================
function showTooltipAtCursor(group, event) {
  if (group.length < 2) {
    hideTooltipImmediate();
    return;
  }

  // Если группа изменилась — обновляем текст
  const points = calculateScore(group.length);
  const currentText = scoreTooltip.textContent;
  const newText = `+${points}`;
  
  if (currentText !== newText) {
    scoreTooltip.textContent = newText;
  }

  // Позиционируем относительно курсора (смещение вправо-вниз)
  const offsetX = 20;
  const offsetY = 15;
  let left = event.clientX + offsetX;
  let top = event.clientY + offsetY;

  // Проверяем, чтобы подсказка не выходила за экран
  const tooltipWidth = scoreTooltip.offsetWidth || 80;
  const tooltipHeight = scoreTooltip.offsetHeight || 40;

  if (left + tooltipWidth > window.innerWidth - 10) {
    left = event.clientX - tooltipWidth - 10;
  }
  if (top + tooltipHeight > window.innerHeight - 10) {
    top = event.clientY - tooltipHeight - 10;
  }

  scoreTooltip.style.left = left + 'px';
  scoreTooltip.style.top = top + 'px';
  scoreTooltip.style.display = 'block';
  scoreTooltip.style.opacity = '1';
  isTooltipVisible = true;
}

// ============================================================
// 5. МГНОВЕННОЕ СКРЫТИЕ ПОДСКАЗКИ
// ============================================================
function hideTooltipImmediate() {
  scoreTooltip.style.opacity = '0';
  scoreTooltip.style.display = 'none';
  isTooltipVisible = false;
  currentHoverGroup = [];
}

// ============================================================
// 6. ПРОВЕРКА НА ТАЧ-УСТРОЙСТВО
// ============================================================
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ============================================================
// 7. ОБНОВЛЯЕМ handleHover — ТЕПЕРЬ ОН ЗАПОМИНАЕТ ГРУППУ
// ============================================================
if (!isTouchDevice) {
  const originalHandleHover = handleHover;
  const originalClearHighlights = clearHighlights;

  handleHover = function(e) {
    const x = +e.target.dataset.x;
    const y = +e.target.dataset.y;
    const group = getGroup(x, y);
    
    // Если группа изменилась — обновляем подсветку и состояние
    if (group.length >= 2) {
      // Проверяем, та же ли это группа (сравниваем по координатам)
      const isSameGroup = currentHoverGroup.length === group.length && 
        currentHoverGroup.every((p, i) => p.x === group[i]?.x && p.y === group[i]?.y);
      
      if (!isSameGroup) {
        // Новая группа — обновляем подсветку
        clearHighlights();
        group.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
        currentHoverGroup = group;
      }
      
      // Показываем подсказку (даже если группа та же — просто обновляем позицию)
      showTooltipAtCursor(group, e);
    } else {
      // Под курсором нет группы
      clearHighlights();
      hideTooltipImmediate();
    }
  };

  // ============================================================
  // 8. ОБНОВЛЯЕМ clearHighlights
  // ============================================================
  clearHighlights = function() {
    document.querySelectorAll(".highlight").forEach(d => d.classList.remove("highlight"));
    hideTooltipImmediate();
    currentHoverGroup = [];
  };

  // ============================================================
  // 9. ДОПОЛНИТЕЛЬНЫЙ ОБРАБОТЧИК ДЛЯ ПЛАВНОГО СЛЕДОВАНИЯ
  // ============================================================
  // Обновляем позицию подсказки при движении мыши над доской
  boardEl.addEventListener("mousemove", function(e) {
    // Если подсказка видима — обновляем её позицию
    if (isTooltipVisible && currentHoverGroup.length >= 2) {
      // Проверяем, что мышь всё ещё над ячейкой
      const target = e.target;
      if (target.classList.contains("cell")) {
        const x = +target.dataset.x;
        const y = +target.dataset.y;
        // Проверяем, принадлежит ли ячейка текущей группе
        const isInGroup = currentHoverGroup.some(p => p.x === x && p.y === y);
        if (isInGroup) {
          showTooltipAtCursor(currentHoverGroup, e);
        } else {
          // Если вышли из группы — пробуем найти новую
          const newGroup = getGroup(x, y);
          if (newGroup.length >= 2) {
            handleHover(e);
          } else {
            clearHighlights();
          }
        }
      }
    }
  });

  // ============================================================
  // 10. СКРЫВАЕМ ПРИ ВЫХОДЕ С ДОСКИ
  // ============================================================
  boardEl.addEventListener("mouseleave", function() {
    clearHighlights();
  });

  // ============================================================
  // 11. ПЕРЕХВАТЫВАЕМ ОБНОВЛЕНИЕ ПОЗИЦИИ НА ГЛОБАЛЬНОМ УРОВНЕ
  // ============================================================
  // Это обеспечивает плавное следование даже при быстром движении
  document.addEventListener("mousemove", function(e) {
    if (isTooltipVisible && currentHoverGroup.length >= 2) {
      // Проверяем, находится ли мышь над доской
      const boardRect = boardEl.getBoundingClientRect();
      const isOverBoard = e.clientX >= boardRect.left && e.clientX <= boardRect.right &&
                          e.clientY >= boardRect.top && e.clientY <= boardRect.bottom;
      
      if (isOverBoard) {
        // Проверяем, над какой ячейкой мышь
        const elements = document.elementsFromPoint(e.clientX, e.clientY);
        const cellElement = elements.find(el => el.classList && el.classList.contains("cell"));
        
        if (cellElement) {
          const x = +cellElement.dataset.x;
          const y = +cellElement.dataset.y;
          const isInGroup = currentHoverGroup.some(p => p.x === x && p.y === y);
          
          if (isInGroup) {
            showTooltipAtCursor(currentHoverGroup, e);
          }
        }
      }
    }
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

