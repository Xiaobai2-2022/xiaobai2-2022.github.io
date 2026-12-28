// Apply the saved palette before paint on every page, including local previews.
const root = document.documentElement
try {
  if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark'
} catch {}

document.addEventListener('DOMContentLoaded', () => {
  const themeButton = document.querySelector('.theme')

  function updateThemeLabel() {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    themeButton.title = `Switch to ${nextTheme} mode`
    themeButton.setAttribute('aria-label', themeButton.title)
  }

  updateThemeLabel()
  themeButton.hidden = false
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    updateThemeLabel()
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
  })

  document.getElementById('year').textContent = new Date().getFullYear()
})
