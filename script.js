const symbols = ['🍒', '🍋', '🔔', '💎', '🍀', '7'];
const payouts = { '🍒': 2, '🍋': 3, '🔔': 4, '💎': 6, '🍀': 20, '7': 12 };
const minimumBet = 50;
const betStep = 100;

let balance = 1000;
let bet = 50;
let isSpinning = false;
let soundOn = false;

const currency = (value) => new Intl.NumberFormat('tr-TR', {
  style: 'currency', currency: 'TRY', minimumFractionDigits: 2
}).format(value);

const reelElements = [...document.querySelectorAll('.reel')];
const betAmount = document.querySelector('#betAmount');
const balanceAmount = document.querySelector('#balanceAmount');
const winAmount = document.querySelector('#winAmount');
const status = document.querySelector('#gameStatus');
const spinButton = document.querySelector('#spinButton');
const spinText = document.querySelector('#spinText');
const slotMachine = document.querySelector('.slot-machine');

function renderAmounts() {
  betAmount.value = bet;
  balanceAmount.textContent = currency(balance);
}

function setBet(value) {
  const parsedValue = Number.parseFloat(String(value).replace(',', '.'));
  if (!Number.isFinite(parsedValue)) return false;
  bet = Math.max(minimumBet, Math.round(parsedValue * 100) / 100);
  renderAmounts();
  return true;
}

function randomSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

function getResult() {
  const result = Array.from({ length: 5 }, () => Array.from({ length: 3 }, randomSymbol));
  // Her dönüşün sürprizli ama gösterim için dengeli olmasını sağlar.
  if (Math.random() < .27) {
    const symbol = randomSymbol();
    const row = Math.floor(Math.random() * 3);
    const start = Math.random() < .65 ? 0 : Math.floor(Math.random() * 3);
    const count = Math.min(5 - start, Math.random() < .18 ? 5 : 3);
    for (let i = start; i < start + count; i++) result[i][row] = symbol;
  }
  return result;
}

function getWin(result) {
  let best = { amount: 0, row: -1, start: 0, count: 0, symbol: '' };
  for (let row = 0; row < 3; row++) {
    for (let start = 0; start < 3; start++) {
      const symbol = result[start][row];
      let count = 1;
      for (let col = start + 1; col < 5; col++) {
        if (result[col][row] === symbol) count++;
        else break;
      }
      if (count >= 3) {
        const multiplier = payouts[symbol] * (count === 5 ? 3 : count === 4 ? 1.7 : 1);
        const amount = bet * multiplier;
        if (amount > best.amount) best = { amount, row, start, count, symbol };
      }
    }
  }
  return best;
}

function displayReel(reel, items) {
  reel.innerHTML = items.map(symbol => `<div class="symbol">${symbol}</div>`).join('');
}

async function spin() {
  if (isSpinning) return;
  if (!setBet(betAmount.value)) {
    status.textContent = `Lütfen en az ${minimumBet} TL tutarında geçerli bir bahis gir.`;
    return;
  }
  if (balance < bet) {
    status.textContent = 'Bakiye yetersiz. Bahsi düşür veya demo bakiye ekle.';
    return;
  }
  isSpinning = true;
  balance -= bet;
  winAmount.textContent = currency(0);
  status.textContent = 'Makaralar dönüyor...';
  status.classList.remove('won');
  slotMachine.classList.remove('winner');
  reelElements.forEach(reel => reel.classList.remove('win'));
  renderAmounts();
  spinButton.disabled = true;
  spinText.textContent = 'DÖNÜYOR';
  const result = getResult();

  reelElements.forEach((reel, index) => {
    reel.classList.add('spinning');
    const loop = setInterval(() => displayReel(reel, Array.from({ length: 3 }, randomSymbol)), 85);
    setTimeout(() => {
      clearInterval(loop);
      displayReel(reel, result[index]);
      reel.classList.remove('spinning');
    }, 600 + index * 250);
  });

  setTimeout(() => {
    const win = getWin(result);
    if (win.amount) {
      balance += win.amount;
      winAmount.textContent = currency(win.amount);
      status.textContent = `${win.symbol} × ${win.count} eşleşti — harika kazanç!`;
      status.classList.add('won');
      slotMachine.classList.add('winner');
      for (let i = win.start; i < win.start + win.count; i++) reelElements[i].classList.add('win');
      addWinner(win.amount);
    } else {
      status.textContent = 'Bu turda olmadı. Bir kez daha dene!';
    }
    renderAmounts();
    spinButton.disabled = false;
    spinText.textContent = 'ÇEVİR';
    isSpinning = false;
  }, 1850);
}

function addWinner(amount) {
  const names = ['Mert Y.', 'Derya T.', 'Arda B.', 'Zeynep G.'];
  const colors = ['purple', 'orange', 'blue'];
  const name = names[Math.floor(Math.random() * names.length)];
  const item = document.createElement('li');
  item.innerHTML = `<span class="winner-avatar ${colors[Math.floor(Math.random() * colors.length)]}">${name[0]}</span><div><strong>${name}</strong><small>OG BET SLOT MACHİNE</small></div><b>+${currency(amount)}</b>`;
  const list = document.querySelector('#winnersList');
  list.prepend(item);
  if (list.children.length > 3) list.lastElementChild.remove();
}

document.querySelector('#betDown').addEventListener('click', () => { if (!isSpinning) setBet(bet - betStep); });
document.querySelector('#betUp').addEventListener('click', () => { if (!isSpinning) setBet(bet + betStep); });
betAmount.addEventListener('change', () => { if (!setBet(betAmount.value)) renderAmounts(); });
betAmount.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); betAmount.blur(); } });
document.querySelector('#spinButton').addEventListener('click', spin);
document.querySelector('#addBalance').addEventListener('click', () => { balance += 500; renderAmounts(); status.textContent = '₺500,00 demo bakiyesi eklendi.'; });
document.querySelector('.sound-toggle').addEventListener('click', (event) => { soundOn = !soundOn; event.currentTarget.style.color = soundOn ? '#ff74ba' : ''; event.currentTarget.title = soundOn ? 'Ses açık' : 'Sesi aç/kapat'; });

const modal = document.querySelector('#rulesModal');
const closeModal = () => { modal.hidden = true; };
document.querySelector('#rulesButton').addEventListener('click', () => { modal.hidden = false; });
document.querySelector('#closeRules').addEventListener('click', closeModal);
document.querySelector('#startPlaying').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); if (event.key === ' ' && document.activeElement === document.body) { event.preventDefault(); spin(); } });

renderAmounts();
