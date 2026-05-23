const MODES = {
  work: { minutes: 25, label: '专注', color: '#f38ba8' },
  short: { minutes: 5, label: '短休', color: '#a6e3a1' },
  long: { minutes: 15, label: '长休', color: '#89b4fa' },
}

const CIRCUMFERENCE = 2 * Math.PI * 100

let currentMode = 'work'
let totalSeconds = MODES.work.minutes * 60
let remainingSeconds = totalSeconds
let isRunning = false
let timerId = null
let todayCount = parseInt(localStorage.getItem('pomodoro_today_count') || '0', 10)
let lastDate = localStorage.getItem('pomodoro_last_date') || ''

const today = new Date().toDateString()
if (lastDate !== today) {
  todayCount = 0
  lastDate = today
  localStorage.setItem('pomodoro_last_date', lastDate)
  localStorage.setItem('pomodoro_today_count', '0')
}

const timeDisplay = document.querySelector('.time-display')
const progressFill = document.querySelector('.progress-ring-fill')
const toggleBtn = document.getElementById('toggleBtn')
const resetBtn = document.getElementById('resetBtn')
const modeBtns = document.querySelectorAll('.mode-btn')
const timerContainer = document.querySelector('.timer')
const todayCountEl = document.getElementById('todayCount')

todayCountEl.textContent = todayCount

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(remainingSeconds)
  const offset = CIRCUMFERENCE - (remainingSeconds / totalSeconds) * CIRCUMFERENCE
  progressFill.style.strokeDashoffset = offset
  document.title = `${formatTime(remainingSeconds)} - ${MODES[currentMode].label}`
}

function switchMode(mode) {
  pause()
  currentMode = mode
  totalSeconds = MODES[mode].minutes * 60
  remainingSeconds = totalSeconds
  timerContainer.dataset.mode = mode

  modeBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode)
  })

  updateDisplay()
}

function start() {
  if (isRunning) return
  isRunning = true
  toggleBtn.textContent = '暂停'

  timerId = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds--
      updateDisplay()
    } else {
      finish()
    }
  }, 1000)
}

function pause() {
  isRunning = false
  toggleBtn.textContent = '开始'
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}

function reset() {
  pause()
  remainingSeconds = totalSeconds
  updateDisplay()
}

function finish() {
  pause()
  if (currentMode === 'work') {
    todayCount++
    localStorage.setItem('pomodoro_today_count', String(todayCount))
    todayCountEl.textContent = todayCount
    if (window.electronAPI) {
      window.electronAPI.notify('番茄钟完成', '专注时间结束，休息一下吧！')
    } else {
      new Notification('番茄钟完成', { body: '专注时间结束，休息一下吧！' })
    }
  } else {
    if (window.electronAPI) {
      window.electronAPI.notify('休息结束', '该回到工作中了！')
    } else {
      new Notification('休息结束', { body: '该回到工作中了！' })
    }
  }
}

toggleBtn.addEventListener('click', () => {
  if (isRunning) {
    pause()
  } else {
    start()
  }
})

resetBtn.addEventListener('click', reset)

modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    switchMode(btn.dataset.mode)
  })
})

updateDisplay()
