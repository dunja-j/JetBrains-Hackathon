const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class FakeElement {
  constructor() {
    this.attributes = {};
    this.style = {};
    this.children = [];
    this.textContent = '';
    this.classes = new Set();
    this.classList = {
      toggle: (name, force) => force ? this.classes.add(name) : this.classes.delete(name),
      contains: (name) => this.classes.has(name),
    };
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  append(...items) {
    this.children.push(...items);
  }

  appendChild(item) {
    this.children.push(item);
  }
}

const ids = [
  'characters',
  'connection-indicator',
  'connection-label',
  'character-count',
  'last-position',
  'house-swe',
  'house-qa',
  'house-data',
  'house-ml',
  'house-devops',
  'house-web',
];
const elements = new Map(ids.map((id) => [id, new FakeElement()]));
const document = {
  getElementById: (id) => elements.get(id) || null,
  createElementNS: () => new FakeElement(),
};
const socketHandlers = {};
const emittedEvents = [];
let demoTimer;
const window = {
  location: { search: '?demo=1' },
  setInterval: (callback) => {
    demoTimer = callback;
    return 1;
  },
};
const socket = {
  on: (name, callback) => {
    socketHandlers[name] = callback;
  },
  emit: (name) => emittedEvents.push(name),
};

vm.runInNewContext(fs.readFileSync('public/host-map/host-map.js', 'utf8'), {
  document,
  window,
  URLSearchParams,
  io: () => socket,
});

const demoPlayer = window.charactersByName.get('Demo Player');
assert.deepEqual([demoPlayer.x, demoPlayer.y], [0, 0]);
assert.equal(window.houseLocations.length, 6);
const demoArtwork = demoPlayer.element.children[0].children;
const demoColor = demoArtwork[1].attributes.fill;
assert.ok(demoArtwork.slice(2, 8).every((pixel) => pixel.style.fill === demoColor));
assert.equal(window.updateCharacterPosition({ name: 'Bob', x: 0, y: 0 }), true);
const bobArtwork = window.charactersByName.get('Bob').element.children[0].children;
assert.notEqual(bobArtwork[1].attributes.fill, demoColor);
assert.ok(bobArtwork.slice(2, 8).every((pixel) => pixel.style.fill === bobArtwork[1].attributes.fill));
const firstFiveColors = [demoColor, bobArtwork[1].attributes.fill];
for (const name of ['Player 3', 'Player 4', 'Player 5']) {
  assert.equal(window.updateCharacterPosition({ name, x: 0, y: 0 }), true);
  firstFiveColors.push(window.charactersByName.get(name).element.children[0].children[1].attributes.fill);
}
assert.equal(new Set(firstFiveColors).size, 5);
assert.equal(window.updateCharacterPosition({ name: 'Player 6', x: 0, y: 0 }), true);
assert.equal(window.charactersByName.get('Player 6').element.children[0].children[1].attributes.fill, demoColor);
assert.equal(window.updateCharacterPosition({ name: 'Bob', x: 1, y: 1 }), true);
assert.equal(window.charactersByName.get('Bob').element.children[0].children[1].attributes.fill, firstFiveColors[1]);

for (const house of window.houseLocations) {
  demoTimer();
  assert.deepEqual([demoPlayer.x, demoPlayer.y], [house.x, house.y]);
  assert.equal(elements.get(`house-${house.name.toLowerCase()}`).classList.contains('is-shining'), true, `${house.name} should shine when reached`);
}

assert.equal(window.updateCharacterPosition({ name: ' Alice ', x: -275, y: -150 }), true);
const alice = window.charactersByName.get('Alice');
const aliceArtwork = alice.element.children[0].children;
assert.ok(aliceArtwork.slice(2, 8).every((pixel) => pixel.style.fill === aliceArtwork[1].attributes.fill));
assert.equal(elements.get('house-swe').classList.contains('is-shining'), true);
assert.equal(window.updateCharacterPosition({ name: 'Alice', x: 0, y: 0 }), true);
assert.equal(window.charactersByName.get('Alice'), alice);
assert.equal(elements.get('house-swe').classList.contains('is-shining'), false);
assert.equal(window.updateCharacterPosition({ name: '', x: 0, y: 0 }), false);
assert.equal(window.updateCharacterPosition({ name: 'Alice', x: Infinity, y: 0 }), false);

socketHandlers.connect();
assert.deepEqual(emittedEvents, ['host:join']);
assert.equal(elements.get('connection-label').textContent, 'Demo movement · server connected');

console.log('Map movement, all six arrival glows, named-character reuse, invalid input, and host join passed.');