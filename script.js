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
`;
document.body.appendChild(scoreTooltip);

// ============================================================
// 2. ФУНКЦИЯ РАСЧЁТА ОЧКОВ
// ============================================================
function calculateScore(groupSize) {
  if (groupSize < 2) return 0;
  return groupSize * (groupSize - 1);
}

// ============================================================
// 3. ПОКАЗАТЬ ПОДСКАЗКУ СНИЗУ-СПРАВА ОТ ГРУППЫ
// ============================================================
function showTooltipForGroup(group) {
  if (group.length < 2) {
    hideTooltipImmediate();
    return;
  }

  // Находим центр группы
  let sumX = 0, sumY = 0;
  group.forEach(p => {
    sumX += p.x;
    sumY += p.y;
  });
  const centerX = sumX / group.length;
  const centerY = sumY / group.length;

  // Получаем ячейку в центре группы
  const centerCell = board[Math.round(centerY)][Math.round(centerX)];
  if (!centerCell || !centerCell.div) {
    hideTooltipImmediate();
    return;
  }

  const rect = centerCell.div.getBoundingClientRect();
  
  // Позиционируем справа-снизу от центра группы
  const offsetX = 15;  // отступ вправо от центра
  const offsetY = 10;  // отступ вниз от центра
  const tooltipX = rect.left + rect.width / 2 + offsetX;
  const tooltipY = rect.top + rect.height / 2 + offsetY;

  // Показываем очки
  const points = calculateScore(group.length);
  scoreTooltip.textContent = `+${points}`;
  scoreTooltip.style.left = tooltipX + 'px';
  scoreTooltip.style.top = tooltipY + 'px';
  scoreTooltip.style.display = 'block';
  scoreTooltip.style.opacity = '1';
  
  // Корректировка, если подсказка выходит за экран
  requestAnimationFrame(() => {
    const tooltipRect = scoreTooltip.getBoundingClientRect();
    let newX = tooltipX;
    let newY = tooltipY;
    
    // Если выходит за правый край — смещаем влево
    if (tooltipRect.right > window.innerWidth - 10) {
      newX = rect.left + rect.width / 2 - tooltipRect.width - offsetX;
    }
    // Если выходит за нижний край — смещаем вверх
    if (tooltipRect.bottom > window.innerHeight - 10) {
      newY = rect.top + rect.height / 2 - tooltipRect.height - offsetY;
    }
    
    // Если сместили — применяем новые координаты
    if (newX !== tooltipX || newY !== tooltipY) {
      scoreTooltip.style.left = newX + 'px';
      scoreTooltip.style.top = newY + 'px';
    }
  });
}

// ============================================================
// 4. МГНОВЕННОЕ СКРЫТИЕ ПОДСКАЗКИ
// ============================================================
function hideTooltipImmediate() {
  scoreTooltip.style.opacity = '0';
  scoreTooltip.style.display = 'none';
}

// ============================================================
// 5. ПРОВЕРКА НА ТАЧ-УСТРОЙСТВО
// ============================================================
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ============================================================
// 6. ОБНОВЛЯЕМ handleHover (только для десктопа)
// ============================================================
if (!isTouchDevice) {
  // Сохраняем оригинальные функции, если они нужны
  const originalHandleHover = handleHover;
  const originalClearHighlights = clearHighlights;

  handleHover = function(e) {
    const x = +e.target.dataset.x;
    const y = +e.target.dataset.y;
    const group = getGroup(x, y);
    
    // Очищаем старую подсветку
    clearHighlights();
    
    if (group.length >= 2) {
      // Подсвечиваем группу
      group.forEach(p => board[p.y][p.x].div.classList.add("highlight"));
      // Показываем подсказку справа-снизу от группы
      showTooltipForGroup(group);
    } else {
      hideTooltipImmediate();
    }
  };

  clearHighlights = function() {
    document.querySelectorAll(".highlight").forEach(d => d.classList.remove("highlight"));
    hideTooltipImmediate();
  };

  // Скрываем при выходе с доски
  boardEl.addEventListener("mouseleave", function() {
    clearHighlights();
  });
  
  // Также скрываем при выходе с ячейки
  boardEl.addEventListener("mouseout", function(e) {
    const target = e.target;
    if (target.classList.contains("cell")) {
      // Проверяем, не перешли ли мы на другую ячейку
      const relatedTarget = e.relatedTarget;
      if (!relatedTarget || !relatedTarget.classList.contains("cell")) {
        // Если вышли за пределы доски или на другой элемент
        setTimeout(() => {
          // Проверяем, есть ли под курсором ячейка
          const hoveredCell = document.querySelector(".cell:hover");
          if (!hoveredCell) {
            clearHighlights();
          }
        }, 10);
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

