const arena    = document.getElementById('arena')
const scoreEl  = document.getElementById('score')
const timerEl  = document.getElementById('timer')
const overlay  = document.getElementById('overlay')
const startBtn = document.getElementById('startBtn')
const overlayTitle = document.getElementById('overlayTitle')
const overlaySub   = document.getElementById('overlaySub')
const comboMsg = document.getElementById('comboMsg')

const COLORS = [
  '#e74c3c','#e67e22','#f1c40f','#2ecc71',
  '#1abc9c','#3498db','#9b59b6','#e91e63',
  '#ff5722','#00bcd4','#8bc34a','#ff4081',
]

const COMBOS = ['Incrível! 🔥','Tira onda! 💥','Arrasou! ⚡','Uau! 🎉','Sabe muito! 🌟']

let score       = 0
let timeLeft    = 30
let gameRunning = false
let spawnTimer  = null
let countdown   = null
let popStreak   = 0
let comboTimer  = null

// ── Custom cursor ──
const cursor = document.createElement('div')
cursor.className = 'cursor'
cursor.textContent = '📌'
document.body.appendChild(cursor)

document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px'
  cursor.style.top  = e.clientY + 'px'
})

document.addEventListener('mousedown', () => {
  cursor.classList.add('clicking')
  cursor.textContent = '✂️'
})
document.addEventListener('mouseup', () => {
  cursor.classList.remove('clicking')
  cursor.textContent = '📌'
})

// ── Spawn balloon ──
function spawnBalloon() {
  if (!gameRunning) return

  const balloon = document.createElement('div')
  balloon.className = 'balloon'

  const size     = 50 + Math.random() * 50       // 50–100px
  const color    = COLORS[Math.floor(Math.random() * COLORS.length)]
  const left     = 5 + Math.random() * 85        // 5–90%
  const duration = 4 + Math.random() * 5         // 4–9s
  const rot      = (Math.random() - 0.5) * 20 + 'deg'

  balloon.style.cssText = `
    --size: ${size}px;
    --color: ${color};
    --duration: ${duration}s;
    --rot: ${rot};
    left: ${left}%;
  `

  balloon.innerHTML = `
    <div class="balloon__body"></div>
    <div class="balloon__string"></div>
  `

  balloon.addEventListener('click', e => popBalloon(balloon, e))
  balloon.addEventListener('animationend', () => balloon.remove())

  arena.appendChild(balloon)
}

// ── Pop balloon ──
function popBalloon(balloon, e) {
  if (!gameRunning || balloon.classList.contains('popping')) return

  balloon.classList.add('popping')
  balloon.removeEventListener('click', popBalloon)

  // Points: smaller = more points
  const size   = parseFloat(balloon.style.getPropertyValue('--size'))
  const pts    = size < 65 ? 3 : size < 80 ? 2 : 1

  score += pts
  popStreak++

  // Update score display
  scoreEl.textContent = score
  scoreEl.classList.add('bump')
  setTimeout(() => scoreEl.classList.remove('bump'), 200)

  // Floating score popup
  const popup = document.createElement('div')
  popup.className = 'score-popup'
  popup.textContent = '+' + pts
  const rect = balloon.getBoundingClientRect()
  const arenaRect = arena.getBoundingClientRect()
  popup.style.left = (rect.left - arenaRect.left + rect.width / 2 - 20) + 'px'
  popup.style.top  = (rect.top  - arenaRect.top) + 'px'
  arena.appendChild(popup)
  popup.addEventListener('animationend', () => popup.remove())

  // Combo message
  if (popStreak > 0 && popStreak % 5 === 0) {
    const msg = COMBOS[Math.floor(Math.random() * COMBOS.length)]
    showCombo(msg)
  }

  setTimeout(() => balloon.remove(), 260)
}

function showCombo(msg) {
  clearTimeout(comboTimer)
  comboMsg.textContent = msg
  comboMsg.classList.remove('show')
  void comboMsg.offsetWidth
  comboMsg.classList.add('show')
  comboTimer = setTimeout(() => comboMsg.classList.remove('show'), 800)
}

// ── Start game ──
function startGame() {
  score      = 0
  timeLeft   = 30
  popStreak  = 0
  gameRunning = true

  scoreEl.textContent = '0'
  timerEl.textContent = '30'
  timerEl.style.color = ''

  overlay.classList.add('hidden')
  arena.innerHTML = ''

  // Spawn interval — speeds up as time runs out
  let spawnDelay = 900
  function scheduleSpawn() {
    spawnBalloon()
    spawnDelay = Math.max(300, spawnDelay - 15)
    spawnTimer = setTimeout(scheduleSpawn, spawnDelay)
  }
  scheduleSpawn()

  // Countdown
  countdown = setInterval(() => {
    timeLeft--
    timerEl.textContent = timeLeft
    if (timeLeft <= 10) timerEl.style.color = '#e74c3c'
    if (timeLeft <= 0) endGame()
  }, 1000)
}

// ── End game ──
function endGame() {
  gameRunning = false
  clearTimeout(spawnTimer)
  clearInterval(countdown)

  setTimeout(() => {
    arena.innerHTML = ''
    overlayTitle.textContent = 'Fim de jogo!'
    overlaySub.innerHTML = `
      <div class="overlay__score">${score}</div>
      <div class="overlay__score-label">pontos</div>
      ${score >= 30 ? '🏆 Incrível! Você é imbatível!' : score >= 15 ? '🎉 Muito bem! Tente bater seu recorde!' : '💪 Boa tentativa! Tente de novo!'}
    `
    startBtn.textContent = 'Jogar novamente'
    overlay.classList.remove('hidden')
  }, 500)
}

startBtn.addEventListener('click', startGame)
