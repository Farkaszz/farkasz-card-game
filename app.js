// Cow Cards – High Card Duel
// Classic 52-card deck. Face cards (J,Q,K,A) show cow artwork badge.
// Jokers are included as rare bonus rounds.

const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const VALUES = Object.fromEntries(RANKS.map((r,i)=>[r,i+2]));

let deck = [];
let playerScore = 0;
let botScore = 0;
let roundsLeft = 26;

const el = (sel) => document.querySelector(sel);
const log = el('#log');

function buildDeck() {
  deck = [];
  for (const s of SUITS) {
    for (const r of RANKS) {
      deck.push({suit:s, rank:r});
    }
  }
  // add 2 jokers for spice
  deck.push({suit:'🃏', rank:'JOKER'});
  deck.push({suit:'🃏', rank:'JOKER'});
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function drawCard() {
  if (!deck.length) return null;
  return deck.pop();
}

function suitColor(suit) {
  return (suit === '♥' || suit === '♦') ? 'red' : 'black';
}

function createCardEl(card) {
  const div = document.createElement('div');
  div.className = 'card';
  if (card.rank === 'JOKER') {
    div.style.background = "#fff";
    div.innerHTML = `<div class="rank">JOKER</div><div class="suit">🃏</div><div class="face-art"></div>`;
    addCowBadge(div);
    return div;
  }
  const color = suitColor(card.suit);
  div.innerHTML = `
    <div class="rank ${color}">${card.rank}</div>
    <div class="suit ${color}">${card.suit}</div>
  `;
  if (['J','Q','K','A'].includes(card.rank)) {
    addCowBadge(div);
  }
  return div;
}

function addCowBadge(cardEl) {
  const tpl = document.getElementById('cowBadgeTpl');
  const node = tpl.content.cloneNode(true);
  cardEl.appendChild(node);
}

function cardValue(card) {
  if (card.rank === 'JOKER') return 20; // strongest
  return VALUES[card.rank];
}

function resetGame() {
  buildDeck();
  shuffle(deck);
  playerScore = 0; botScore = 0; roundsLeft = 26;
  el('#playerScore').textContent = playerScore;
  el('#botScore').textContent = botScore;
  el('#roundLeft').textContent = roundsLeft;
  el('#playerCard').className = 'card back';
  el('#botCard').className = 'card back';
  log.innerHTML = '';
  el('#drawBtn').disabled = false;
}

function logLine(text, cls='') {
  const p = document.createElement('p');
  p.textContent = text;
  if (cls) p.classList.add(cls);
  log.prepend(p);
}

function playRound() {
  if (roundsLeft <= 0) return;
  const p = drawCard();
  const b = drawCard();
  if (!p || !b) return;

  const pEl = createCardEl(p);
  const bEl = createCardEl(b);

  const pc = el('#playerCard'); const bc = el('#botCard');
  pc.replaceWith(pEl); pEl.id = 'playerCard';
  bc.replaceWith(bEl); bEl.id = 'botCard';

  const pv = cardValue(p), bv = cardValue(b);
  let result = '';
  if (pv > bv) { playerScore++; result = 'Kazandın!'; logLine(`Sen kazandın: ${p.rank}${p.suit} > ${b.rank}${b.suit}`, 'win'); }
  else if (pv < bv) { botScore++; result = 'Kaybettin!'; logLine(`Bot kazandı: ${b.rank}${b.suit} > ${p.rank}${p.suit}`, 'lose'); }
  else { logLine(`Berabere: ${p.rank}${p.suit} = ${b.rank}${b.suit}`, 'draw'); }

  el('#playerScore').textContent = playerScore;
  el('#botScore').textContent = botScore;
  roundsLeft--; el('#roundLeft').textContent = roundsLeft;

  if (roundsLeft === 0) {
    el('#drawBtn').disabled = true;
    if (playerScore > botScore) logLine('Maç bitti: 🟢 Sen kazandın!', 'win');
    else if (playerScore < botScore) logLine('Maç bitti: 🔴 Bot kazandı!', 'lose');
    else logLine('Maç bitti: 🔵 Berabere!', 'draw');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  resetGame();
  el('#drawBtn').addEventListener('click', playRound);
  el('#restartBtn').addEventListener('click', resetGame);
});
