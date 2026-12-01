const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restart-btn');

// Размер поля: 20x20 клеток, каждая клетка 20px
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const TICK_MS = 140; // скорость змейки

let snake;
let direction;
let nextDirection;
let food;
let score;
let highScore;
let gameRunning;
let gameLoop;
let gameOver;

// Загружаем рекорд из памяти браузера
highScore = Number(localStorage.getItem('snakeHighScore')) || 0;
highScoreEl.textContent = highScore;

function reset() {
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  gameRunning = true;
  gameOver = false;
  scoreEl.textContent = '0';
  messageEl.textContent = '';
  messageEl.className = 'message';
  placeFood();
  clearInterval(gameLoop);
  gameLoop = setInterval(step, TICK_MS);
}

function placeFood() {
  while (true) {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    // Еда не должна появляться на змейке
    if (!snake.some(segment => segment.x === food.x && segment.y === food.y)) {
      break;
    }
  }
}

function step() {
  if (!gameRunning) return;

  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Проверяем столкновение со стеной
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    endGame('You hit the wall! 💥');
    return;
  }

  // Проверяем столкновение с хвостом
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    endGame('You hit your own tail! 🐍');
    return;
  }

  snake.unshift(head);

  // Съели еду?
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function endGame(text) {
  gameRunning = false;
  gameOver = true;
  clearInterval(gameLoop);
  messageEl.textContent = text;
  messageEl.className = 'message lose';
  draw();

  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('snakeHighScore', String(highScore));
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Рисуем сетку
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL_SIZE, 0);
    ctx.lineTo(i * CELL_SIZE, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL_SIZE);
    ctx.lineTo(canvas.width, i * CELL_SIZE);
    ctx.stroke();
  }

  // Рисуем еду
  ctx.fillStyle = '#ff6b6b';
  ctx.beginPath();
  ctx.arc(food.x * CELL_SIZE + CELL_SIZE / 2, food.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // Рисуем змейку
  snake.forEach((segment, index) => {
    const gradient = index === 0 ? '#34d399' : '#10b981';
    ctx.fillStyle = gradient;
    const x = segment.x * CELL_SIZE + 1;
    const y = segment.y * CELL_SIZE + 1;
    ctx.fillRect(x, y, CELL_SIZE - 2, CELL_SIZE - 2);

    // Глаза у головы
    if (index === 0) {
      ctx.fillStyle = '#fff';
      const eyeSize = 3;
      if (direction.x === 1) {
        ctx.fillRect(x + CELL_SIZE - 7, y + 4, eyeSize, eyeSize);
        ctx.fillRect(x + CELL_SIZE - 7, y + CELL_SIZE - 7, eyeSize, eyeSize);
      } else if (direction.x === -1) {
        ctx.fillRect(x + 4, y + 4, eyeSize, eyeSize);
        ctx.fillRect(x + 4, y + CELL_SIZE - 7, eyeSize, eyeSize);
      } else if (direction.y === 1) {
        ctx.fillRect(x + 4, y + CELL_SIZE - 7, eyeSize, eyeSize);
        ctx.fillRect(x + CELL_SIZE - 7, y + CELL_SIZE - 7, eyeSize, eyeSize);
      } else {
        ctx.fillRect(x + 4, y + 4, eyeSize, eyeSize);
        ctx.fillRect(x + CELL_SIZE - 7, y + 4, eyeSize, eyeSize);
      }
    }
  });
}

// Управление с клавиатуры
document.addEventListener('keydown', (event) => {
  const key = event.key;
  const up = { x: 0, y: -1 };
  const down = { x: 0, y: 1 };
  const left = { x: -1, y: 0 };
  const right = { x: 1, y: 0 };

  if (key === 'ArrowUp' && direction.y !== 1) nextDirection = up;
  if (key === 'ArrowDown' && direction.y !== -1) nextDirection = down;
  if (key === 'ArrowLeft' && direction.x !== 1) nextDirection = left;
  if (key === 'ArrowRight' && direction.x !== -1) nextDirection = right;

  if ((key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight')) {
    event.preventDefault();
  }

  // Начинаем заново с пробела после проигрыша
  if (key === ' ' && gameOver) {
    reset();
  }
});

restartBtn.addEventListener('click', reset);

// Первый запуск
reset();
draw();