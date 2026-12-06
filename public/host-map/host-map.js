const svgNamespace = 'http://www.w3.org/2000/svg';
const characterLayer = document.getElementById('characters');
const connectionIndicator = document.getElementById('connection-indicator');
const connectionLabel = document.getElementById('connection-label');
const characterCount = document.getElementById('character-count');
const lastPosition = document.getElementById('last-position');
const charactersByName = new Map();
const demoMode = new URLSearchParams(window.location.search).get('demo') === '1';
const avatarColors = ['#e9a36c', '#d5a5df', '#8fc5d0', '#e7ca70', '#e9897d', '#a8cf8a'];
const houseLocations = [
  { id: 'house-swe', name: 'SWE', x: -275, y: -150 },
  { id: 'house-qa', name: 'QA', x: -275, y: 175 },
  { id: 'house-data', name: 'DATA', x: 0, y: -245 },
  { id: 'house-ml', name: 'ML', x: 0, y: 245 },
  { id: 'house-devops', name: 'DevOps', x: 275, y: -150 },
  { id: 'house-web', name: 'WEB', x: 275, y: 175 },
];
const houseArrivalRadius = 46;
const houseElements = houseLocations.map((house) => ({
  ...house,
  element: document.getElementById(house.id),
}));

function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(svgNamespace, tagName);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

function colorForName(name) {
  let hash = 0;
  for (const character of name) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0;
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

function createCharacter(name) {
  const avatarColor = colorForName(name);
  const group = createSvgElement('g', {
    class: 'map-character',
    'data-character-name': name,
    'aria-label': name,
  });
  group.style.transition = 'transform 650ms cubic-bezier(0.2, 0.75, 0.25, 1)';

  const shadow = createSvgElement('ellipse', {
    class: 'character-shadow',
    cx: 0,
    cy: 0,
    rx: 7,
    ry: 2,
  });
  const aura = createSvgElement('circle', {
    class: 'character-aura',
    cx: 0,
    cy: -9,
    r: 11,
    fill: avatarColor,
  });
  const head = createSvgElement('rect', { class: 'character-pixel', x: -3, y: -20, width: 6, height: 6, rx: 1 });
  const body = createSvgElement('rect', { class: 'character-pixel', x: -4, y: -13, width: 8, height: 8 });
  const leftArm = createSvgElement('rect', { class: 'character-pixel', x: -7, y: -12, width: 2, height: 7 });
  const rightArm = createSvgElement('rect', { class: 'character-pixel', x: 5, y: -12, width: 2, height: 7 });
  const leftLeg = createSvgElement('rect', { class: 'character-pixel', x: -4, y: -4, width: 3, height: 4 });
  const rightLeg = createSvgElement('rect', { class: 'character-pixel', x: 1, y: -4, width: 3, height: 4 });
  for (const pixel of [head, body, leftArm, rightArm, leftLeg, rightLeg]) {
    pixel.style.fill = avatarColor;
  }
  const displayName = name.length > 26 ? `${name.slice(0, 25)}…` : name;
  const labelWidth = Math.min(100, Math.max(34, displayName.length * 4 + 10));
  const labelBackground = createSvgElement('rect', {
    class: 'character-label-bg',
    x: -labelWidth / 2,
    y: -33,
    width: labelWidth,
    height: 10,
    rx: 4,
  });
  const label = createSvgElement('text', {
    class: 'character-label',
    x: 0,
    y: -25,
  });
  label.textContent = displayName;

  const artwork = createSvgElement('g', { transform: 'scale(3)' });
  artwork.append(shadow, aura, head, body, leftArm, rightArm, leftLeg, rightLeg, labelBackground, label);
  group.appendChild(artwork);
  characterLayer.appendChild(group);
  return group;
}

function formatCoordinate(value) {
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString();
}

function updateHouseHighlights() {
  for (const house of houseElements) {
    const occupied = Array.from(charactersByName.values()).some((character) =>
      Math.hypot(character.x - house.x, character.y - house.y) <= houseArrivalRadius,
    );
    house.element.classList.toggle('is-shining', occupied);
  }
}

function updateCharacterPosition(data) {
  if (!data || typeof data.name !== 'string' || typeof data.x !== 'number' || typeof data.y !== 'number') {
    return false;
  }

  const name = data.name.trim();
  if (!name || !Number.isFinite(data.x) || !Number.isFinite(data.y)) {
    return false;
  }

  let character = charactersByName.get(name);
  if (!character) {
    character = {
      element: createCharacter(name),
      x: data.x,
      y: data.y,
    };
    charactersByName.set(name, character);
  }

  character.x = data.x;
  character.y = data.y;
  character.element.setAttribute('transform', `translate(${character.x} ${character.y})`);
  character.element.setAttribute('aria-label', `${name} at ${formatCoordinate(character.x)}, ${formatCoordinate(character.y)}`);
  updateHouseHighlights();

  const count = charactersByName.size;
  characterCount.textContent = `${count} ${count === 1 ? 'character' : 'characters'}`;
  lastPosition.textContent = `${name} · (${formatCoordinate(character.x)}, ${formatCoordinate(character.y)})`;
  return true;
}

function setConnectionStatus(connected) {
  connectionIndicator.classList.toggle('is-connected', connected);
  connectionIndicator.classList.toggle('is-disconnected', !connected && !demoMode);
  if (demoMode) {
    connectionLabel.textContent = connected ? 'Demo movement · server connected' : 'Demo movement · server offline';
  } else {
    connectionLabel.textContent = connected ? 'Connected · listening for positions' : 'Disconnected · reconnecting…';
  }
}

window.updateCharacterPosition = updateCharacterPosition;
window.charactersByName = charactersByName;
window.houseLocations = houseLocations.map(({ name, x, y }) => ({ name, x, y }));

const socket = io();
socket.on('connect', () => {
  socket.emit('host:join');
  setConnectionStatus(true);
});
socket.on('disconnect', () => setConnectionStatus(false));
socket.on('connect_error', () => setConnectionStatus(false));
socket.on('host:position', updateCharacterPosition);
socket.on('host:result', updateCharacterPosition);

if (demoMode) {
  const route = [{ x: 0, y: 0 }, ...houseLocations.map(({ x, y }) => ({ x, y }))];
  let routeIndex = 0;
  const moveDemoCharacter = () => {
    const position = route[routeIndex % route.length];
    updateCharacterPosition({ name: 'Demo Player', ...position });
    routeIndex += 1;
  };

  moveDemoCharacter();
  window.setInterval(moveDemoCharacter, 1600);
}