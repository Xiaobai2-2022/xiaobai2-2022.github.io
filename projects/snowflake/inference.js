// Illustrative messages. The walkthrough never sends a request.
const input = {
  owner: 'Client',
  title: 'Send the input',
  copy: 'The agent sends slide 8 and nearby slide titles. The model can ask for another slide if it needs more context.',
  caption: 'Request 1',
  payload: `POST /v1/chat/completions

slide       8
input       text + image
tool        retrieve_slides`
}
const requestTool = {
  owner: 'Model server',
  title: 'Ask for context',
  copy: 'An offset of −1 means one slide back. The agent checks the tool name and arguments before running it.',
  caption: 'Response 1 · tool call',
  payload: `retrieve_slides   call_01
{
  "offsets": [-1],
  "include_images": false
}`
}
const retrieve = {
  owner: 'Agent',
  title: 'Add the tool result',
  copy: 'The agent retrieves slide 7 and sends a second request with the original messages and the tool result.',
  caption: 'Request 2 · added context',
  payload: `role          tool
tool_call_id  call_01
slide         7

"The array is sorted."`
}
const toolResult = {
  owner: 'Extractor',
  title: 'Validate the record',
  copy: 'The extractor checks the fields and slide number. This answer took two requests and one tool round.',
  caption: 'Response 2 · selected fields',
  payload: `{
  "name": "Binary search",
  "prerequisites": ["Sorted arrays"],
  "context_slides": [7]
}`
}
const directResult = {
  owner: 'Extractor',
  title: 'Accept the answer',
  copy: 'The model answers in one request. The same validation rules apply, and the list of context slides is empty.',
  caption: 'Response 1 · selected fields',
  payload: `{
  "name": "Binary search",
  "prerequisites": ["Sorted arrays"],
  "context_slides": []
}`
}
const invalid = {
  owner: 'Extractor',
  title: 'Reject the record',
  copy: 'The JSON parses, but prerequisites is a string. The extractor expects a list of strings and rejects the record.',
  caption: 'Response 1 · validation error',
  payload: `"prerequisites": "Sorted arrays"

Expected    list of strings
Received    string
Status      rejected`
}
const routes = {
  direct: [input, directResult],
  tool: [input, requestTool, retrieve, toolResult],
  invalid: [input, invalid]
}
const scenarios = document.querySelectorAll('[data-route]')
const previous = document.getElementById('prev')
const next = document.getElementById('next')
let route = routes.tool
let current = 0

function renderTrace() {
  const item = route[current]
  const sent = route.slice(0, current + 1)
  const requests = sent.includes(retrieve) ? '2 requests' : '1 request'
  const calls = sent.includes(requestTool) ? '1 tool call' : '0 tool calls'
  document.getElementById('trace-counts').textContent = requests + ' · ' + calls
  document.getElementById('stage-name').textContent = `Step ${current + 1} of ${route.length} · ${item.owner}`
  document.getElementById('stage-title').textContent = item.title
  document.getElementById('stage-copy').textContent = item.copy
  document.getElementById('trace-title').textContent = item.caption
  document.getElementById('payload').textContent = item.payload
  document.getElementById('dots').replaceChildren(...route.map((_, index) => {
    const dot = document.createElement('span')
    if (index === current) dot.className = 'current'
    return dot
  }))
  previous.disabled = current === 0
  next.textContent = current === route.length - 1 ? 'Replay ↻' : 'Next step →'
}

scenarios.forEach(button => {
  button.addEventListener('click', () => {
    route = routes[button.dataset.route]
    scenarios.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)))
    current = 0
    renderTrace()
  })
})
previous.addEventListener('click', () => {
  current = Math.max(0, current - 1)
  renderTrace()
})
next.addEventListener('click', () => {
  current = (current + 1) % route.length
  renderTrace()
})
renderTrace()
