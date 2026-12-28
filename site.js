// The document stays in normal flow. Only the content inside a panel moves.
const switcher = document.querySelector('.switcher')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const destinations = [...switcher.querySelectorAll('a')].map(link => ({
  link,
  section: document.querySelector(link.hash)
}))
const covers = [...document.querySelectorAll('.feature')]
const readers = [...document.querySelectorAll('.reader')].map(reader => {
  const aside = reader.querySelector('aside')
  const toggle = aside.querySelector('.topics-toggle')
  const links = [...aside.querySelectorAll('.topics a')]
  const panels = links.map(link => document.querySelector(link.hash))
  const title = toggle.querySelector('.topic-name')
  const counter = toggle.querySelector('.topic-count')

  function close() {
    toggle.setAttribute('aria-expanded', 'false')
  }

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true'
    toggle.setAttribute('aria-expanded', String(!open))
    if (!open) aside.querySelector('.topics').scrollTop = 0
  })
  aside.addEventListener('click', event => {
    if (event.target.closest('a')) close()
  })
  aside.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close()
      toggle.focus({ preventScroll: true })
    }
  })
  aside.addEventListener('focusout', event => {
    if (!aside.contains(event.relatedTarget)) close()
  })
  document.addEventListener('pointerdown', event => {
    if (!aside.contains(event.target)) close()
  })
  reader.classList.add('enhanced')
  return { reader, toggle, links, panels, title, counter, close, active: -1 }
})

function setLocation(link, current) {
  if (current) link.setAttribute('aria-current', 'location')
  else link.removeAttribute('aria-current')
}

function markTopic(group, index) {
  if (index === group.active) return
  group.active = index
  const {links, title, counter} = group
  links.forEach((link, i) => setLocation(link, i === index))
  counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(links.length).padStart(2, '0')
  title.textContent = links[index].textContent
}

function animatePanel(panel, box, top) {
  if (box.bottom < top || box.top > innerHeight) return
  // A tall section stays fully opaque until its last line has entered the viewport.
  const height = Math.max(1, innerHeight - top)
  const distance = Math.max(0, box.top - top) + Math.min(0, box.bottom - innerHeight)
  const progress = Math.min(1, Math.abs(distance) / height)
  const t = Math.max(0, (progress - .1) / .9)
  const ease = t * t * (3 - 2 * t)
  const shift = Math.sign(distance) * (ease - progress) * Math.min(height * .46, 320)
  panel.style.setProperty('--shift', shift.toFixed(2) + 'px')
  panel.style.setProperty('--drift', (shift * 1.28).toFixed(2) + 'px')
  panel.style.setProperty('--scale', (1 - ease * .065).toFixed(4))
  panel.style.setProperty('--alpha', (1 - ease * ease * .92).toFixed(4))
}

let frame, activeProject
function updateView() {
  frame = null
  const top = switcher.offsetHeight
  const middle = (top + innerHeight) / 2
  const project = Math.max(0, destinations.findLastIndex(({section}) =>
    section.getBoundingClientRect().top <= middle))
  if (activeProject !== project) {
    destinations.forEach(({link}, i) => setLocation(link, i === project))
    activeProject = project
  }
  if (!reduced.matches) {
    for (const cover of covers) animatePanel(cover, cover.getBoundingClientRect(), top)
  }
  for (const group of readers) {
    const bounds = group.reader.getBoundingClientRect()
    if (bounds.top >= innerHeight || bounds.bottom <= top) {
      if (group.toggle.getAttribute('aria-expanded') === 'true') group.close()
      continue
    }
    const inset = top + group.toggle.offsetHeight
    const boxes = group.panels.map(panel => panel.getBoundingClientRect())
    const index = boxes.findLastIndex(box => box.top <= (inset + innerHeight) / 2)
    markTopic(group, Math.max(0, index))
    if (!reduced.matches) {
      group.panels.forEach((panel, i) => animatePanel(panel, boxes[i], inset))
    }
  }
}

function scheduleView() {
  if (!frame) frame = requestAnimationFrame(updateView)
}

window.addEventListener('scroll', scheduleView, { passive: true })
window.addEventListener('resize', scheduleView)
window.addEventListener('pageshow', scheduleView)
reduced.addEventListener('change', scheduleView)
new ResizeObserver(scheduleView).observe(document.body)
updateView()
