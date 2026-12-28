// A small model of the instructions in sum.sca. Both immediates are in [0, 31].
const inputs = [...document.querySelectorAll('.operands input')]
const rows = [...document.querySelectorAll('.program tbody tr')]
const registers = [...document.querySelectorAll('#registers dd')]
const undo = document.getElementById('undo')
const step = document.getElementById('step')
const reset = document.getElementById('reset')
const effects = document.getElementById('effect')
// A text URL keeps downloads working when index.html is opened from disk.
function assemblyURL(source) {
  return 'data:text/plain;charset=utf-8,' + encodeURIComponent(source + '\n')
}
const sample = document.querySelector('#example pre').textContent
document.getElementById('default-program').href = assemblyURL(sample)
const save = document.getElementById('save-program')
let words
let historyStack

function loadProgram() {
  const [a, b] = inputs.map(input => input.valueAsNumber)
  inputs.forEach(input => { input.nextElementSibling.value = input.value })
  words = [
    (a << 20) | (1 << 7) | 0x13, // addi 1 0 a
    (b << 20) | (2 << 7) | 0x13, // addi 2 0 b
    (2 << 20) | (1 << 15) | (3 << 7) | 0x33, // add 3 1 2
    0x7f // SCode end
  ]
  rows[0].cells[1].textContent = 'addi 1 0 ' + a
  rows[1].cells[1].textContent = 'addi 2 0 ' + b
  words.forEach((word, i) => {
    rows[i].cells[2].textContent = '0x' + word.toString(16).padStart(8, '0').toUpperCase()
  })
  const sourceLines = rows.map(row => row.cells[1].textContent)
  save.href = assemblyURL(['SCode Assembly 0', ...sourceLines].join('\n'))
  restart()
}

function restart() {
  historyStack = [{
    pc: 0, values: [0, 0, 0, 0], halted: false,
    message: 'The highlighted instruction runs next. It writes the first input to x1.'
  }]
  renderState()
}

function execute() {
  const state = historyStack.at(-1)
  if (state.halted) return
  const word = words[state.pc / 4]
  const opcode = word & 0x7f
  const dest = (word >>> 7) & 31
  const source = (word >>> 15) & 31
  const values = [...state.values]
  const halted = opcode === 0x7f
  let message
  if (halted) {
    message = `The end instruction stopped the machine. The sum in x3 is ${values[3]}.`
  } else {
    const left = values[source]
    const right = opcode === 0x13 ? word >> 20 : values[(word >>> 20) & 31]
    values[dest] = left + right
    message = `Wrote ${left} + ${right} = ${values[dest]} to x${dest}. `
    message += dest === 3 ? 'The next instruction stops the machine.' : 'The counter advanced by four bytes.'
  }
  historyStack.push({ pc: state.pc + 4, values, halted, dest, message })
  renderState()
}

function renderState() {
  const {pc, values, message, dest, halted} = historyStack.at(-1)
  document.getElementById('pc').textContent =
    `PC ${String(pc).padStart(2, '0')} · ${halted ? 'Halted' : pc ? 'Running' : 'Ready'}`
  effects.textContent = message
  registers.forEach((field, index) => {
    field.textContent = values[index]
    field.parentElement.classList.toggle('changed', !halted && index === dest)
  })
  rows.forEach((row, index) => {
    if (pc === index * 4) row.setAttribute('aria-current', 'step')
    else row.removeAttribute('aria-current')
  })
  undo.disabled = pc === 0
  reset.disabled = pc === 0
  step.disabled = halted
}

inputs.forEach(input => input.addEventListener('input', loadProgram))
step.addEventListener('click', execute)
reset.addEventListener('click', restart)
undo.addEventListener('click', () => {
  if (historyStack.length > 1) historyStack.pop()
  renderState()
})
loadProgram()
