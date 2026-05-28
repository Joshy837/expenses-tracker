import { onAuth, loginWithGoogle, logout, addExpense, deleteExpense, subscribeTodayExpenses, subscribeMonthExpenses } from './firebase/firebase.js'
import { CATEGORIES, getCat } from './utils/categories.js'
import './ui/styles.css'

let currentUser = null
let unsubToday = null
let unsubMonth = null
let selectedCategory = CATEGORIES[0].id
let todayExpenses = []
let monthExpenses = []
let view = 'today' // 'today' | 'month'

const app = document.getElementById('app')

// ─── Render ──────────────────────────────────────────────────────────────────

function render() {
  if (!currentUser) {
    renderLogin()
  } else {
    renderApp()
  }
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-screen">
      <div class="login-card">
        <div class="login-logo">💸</div>
        <h1 class="login-title">Expenses</h1>
        <p class="login-sub">Track what you spend.</p>
        <button class="btn-google" id="btn-login">
          <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z"/></svg>
          Continue with Google
        </button>
      </div>
    </div>
  `
  document.getElementById('btn-login').onclick = loginWithGoogle
}

function renderApp() {
  const now = new Date()
  const todayStr = now.toLocaleDateString('en-SG', { weekday: 'long', day: 'numeric', month: 'long' })
  const todayTotal = todayExpenses.reduce((s, e) => s + e.amount, 0)
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0)
  const monthName = now.toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })

  app.innerHTML = `
    <div class="shell">

      <!-- Header -->
      <header class="header">
        <div class="header-top">
          <span class="header-date">${todayStr}</span>
          <button class="btn-logout" id="btn-logout" title="Sign out">↩</button>
        </div>
        <div class="header-tabs">
          <button class="tab ${view === 'today' ? 'active' : ''}" data-view="today">Today</button>
          <button class="tab ${view === 'month' ? 'active' : ''}" data-view="month">${now.toLocaleDateString('en-SG', { month: 'short' })}</button>
        </div>
      </header>

      <!-- Total -->
      <div class="total-block">
        <span class="total-label">${view === 'today' ? 'spent today' : monthName}</span>
        <span class="total-amount">$${(view === 'today' ? todayTotal : monthTotal).toFixed(2)}</span>
        ${view === 'month' ? renderMonthBreakdown() : ''}
      </div>

      <!-- Quick Add -->
      <div class="quick-add">
        <div class="cat-row" id="cat-row">
          ${CATEGORIES.map(c => `
            <button class="cat-chip ${selectedCategory === c.id ? 'active' : ''}" data-cat="${c.id}" style="--cat-color:${c.color}">
              <span class="cat-emoji">${c.emoji}</span>
              <span class="cat-name">${c.label.split(' ')[0]}</span>
            </button>
          `).join('')}
        </div>
        <div class="amount-row">
          <span class="currency">$</span>
          <input class="amount-input" id="amount-input" type="number" inputmode="decimal" placeholder="0.00" step="0.01" min="0" />
          <input class="note-input" id="note-input" type="text" placeholder="note (optional)" maxlength="40" />
          <button class="btn-add" id="btn-add">+</button>
        </div>
      </div>

      <!-- Feed -->
      <div class="feed" id="feed">
        ${renderFeed()}
      </div>

    </div>
  `

  // Events
  document.getElementById('btn-logout').onclick = logout
  document.getElementById('btn-add').onclick = handleAdd
  document.getElementById('amount-input').addEventListener('keydown', e => { if (e.key === 'Enter') handleAdd() })

  document.querySelectorAll('.cat-chip').forEach(btn => {
    btn.onclick = () => { selectedCategory = btn.dataset.cat; renderApp() }
  })

  document.querySelectorAll('.tab').forEach(btn => {
    btn.onclick = () => { view = btn.dataset.view; renderApp() }
  })

  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.onclick = () => deleteExpense(currentUser.uid, btn.dataset.id)
  })
}

function renderFeed() {
  const list = view === 'today' ? todayExpenses : monthExpenses
  if (list.length === 0) return `<div class="feed-empty">No expenses ${view === 'today' ? 'today' : 'this month'} 🎉</div>`

  return list.map(e => {
    const cat = getCat(e.category)
    const time = e.created_at?.toDate?.() ?? new Date()
    const timeStr = view === 'today'
      ? time.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })
      : time.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })
    return `
      <div class="feed-item" style="--cat-color:${cat.color}">
        <div class="feed-cat-dot"></div>
        <div class="feed-info">
          <span class="feed-cat">${cat.emoji} ${cat.label}</span>
          ${e.note ? `<span class="feed-note">${e.note}</span>` : ''}
        </div>
        <div class="feed-right">
          <span class="feed-amount">$${e.amount.toFixed(2)}</span>
          <span class="feed-time">${timeStr}</span>
        </div>
        <button class="btn-delete" data-id="${e.id}">×</button>
      </div>
    `
  }).join('')
}

function renderMonthBreakdown() {
  const totals = {}
  monthExpenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + e.amount })
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1])
  if (sorted.length === 0) return ''
  const max = sorted[0][1]
  return `
    <div class="breakdown">
      ${sorted.map(([id, amt]) => {
        const cat = getCat(id)
        const pct = Math.round((amt / max) * 100)
        return `
          <div class="breakdown-row">
            <span class="breakdown-label">${cat.emoji} ${cat.label.split(' ')[0]}</span>
            <div class="breakdown-bar-wrap">
              <div class="breakdown-bar" style="width:${pct}%; background:${cat.color}"></div>
            </div>
            <span class="breakdown-amt">$${amt.toFixed(2)}</span>
          </div>
        `
      }).join('')}
    </div>
  `
}

// ─── Handlers ────────────────────────────────────────────────────────────────

async function handleAdd() {
  const amountEl = document.getElementById('amount-input')
  const noteEl = document.getElementById('note-input')
  const amount = parseFloat(amountEl.value)
  if (!amount || amount <= 0) { amountEl.classList.add('shake'); setTimeout(() => amountEl.classList.remove('shake'), 400); return }

  const btn = document.getElementById('btn-add')
  btn.disabled = true
  btn.textContent = '✓'

  await addExpense(currentUser.uid, { amount, category: selectedCategory, note: noteEl.value })

  amountEl.value = ''
  noteEl.value = ''
  btn.disabled = false
  btn.textContent = '+'
  view = 'today'
}

// ─── Auth & subscriptions ─────────────────────────────────────────────────────

onAuth(user => {
  currentUser = user
  if (unsubToday) { unsubToday(); unsubToday = null }
  if (unsubMonth) { unsubMonth(); unsubMonth = null }

  if (user) {
    const now = new Date()
    unsubToday = subscribeTodayExpenses(user.uid, expenses => {
      todayExpenses = expenses
      renderApp()
    })
    unsubMonth = subscribeMonthExpenses(user.uid, now.getFullYear(), now.getMonth(), expenses => {
      monthExpenses = expenses
      if (view === 'month') renderApp()
    })
  } else {
    todayExpenses = []
    monthExpenses = []
    render()
  }
})
