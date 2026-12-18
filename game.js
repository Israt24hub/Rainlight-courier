const levels = [
  {name: 'Old Town', charge: 12, map: ['P..~..', '.~.~..', '...~D.', '.~....', '.~L~..']},
  {name: 'Lantern Market', charge: 17, map: ['P~...D', '.~.~~.', '...~..', '~~....', 'L..~..']},
  {name: 'Riverside', charge: 22, map: ['P..~.D', '~~.~.~', '...~..', '.~...~', '.~~~..', '...L..']}
];
const directions = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
const keys = {ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right'};
const board = document.querySelector('#board');
const status = document.querySelector('#status');
const next = document.querySelector('#next');
let level = 0;
let position, charge, carrying, ended;

function start() {
  const stage = levels[level];
  const row = stage.map.findIndex(line => line.includes('P'));
  position = [stage.map[row].indexOf('P'), row];
  charge = stage.charge;
  carrying = false;
  ended = false;
  next.hidden = true;
  next.textContent = level === levels.length - 1 ? 'Play again' : 'Next delivery';
  status.textContent = 'Reach the letter before heading to the door.';
  draw();
}
function draw() {
  const stage = levels[level];
  document.querySelector('#level').textContent = stage.name + ' · ' + (level + 1) + '/' + levels.length;
  document.querySelector('#battery').textContent = charge + ' moves left';
  board.style.gridTemplateColumns = 'repeat(' + stage.map[0].length + ', 1fr)';
  board.replaceChildren();
  stage.map.forEach((line, y) => [...line].forEach((tile, x) => {
    const square = document.createElement('div');
    square.className = 'tile';
    if (x === position[0] && y === position[1]) {
      square.classList.add('courier');
      square.textContent = '●';
    } else if (tile === '~') {
      square.classList.add('water');
      square.textContent = '≈';
    } else if (tile === 'L' && !carrying) {
      square.classList.add('mail');
      square.textContent = '✉';
    } else if (tile === 'D') {
      square.classList.add('door');
      square.textContent = '▣';
    }
    board.append(square);
  }));
  board.setAttribute('aria-label', 'Courier at column ' + (position[0] + 1) +
    ', row ' + (position[1] + 1) + (carrying ? ', carrying letter' : ', looking for letter'));
}
function move(direction) {
  if (ended) return;
  const [dx, dy] = directions[direction];
  const x = position[0] + dx;
  const y = position[1] + dy;
  const tile = levels[level].map[y]?.[x];
  if (!tile || tile === '~') {
    status.textContent = 'That route is blocked.';
    return;
  }
  position = [x, y];
  charge--;
  if (tile === 'L') carrying = true;
  if (tile === 'D' && carrying) {
    ended = true;
    status.textContent = level === levels.length - 1 ? 'All letters delivered!' : 'Letter delivered!';
    next.hidden = false;
  } else if (charge === 0) {
    ended = true;
    status.textContent = 'Out of moves. Restart to try another route.';
  } else {
    status.textContent = carrying ? 'Letter collected. Find the glowing door.' : 'Find the letter.';
  }
  draw();
}
document.querySelectorAll('[data-move]').forEach(button => {
  button.onclick = () => move(button.dataset.move);
});
document.addEventListener('keydown', event => {
  const direction = keys[event.key];
  if (!direction || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  move(direction);
});
document.querySelector('#reset').onclick = start;
next.onclick = () => {
  level = (level + 1) % levels.length;
  start();
  document.querySelector('[data-move=up]').focus();
};
start();
