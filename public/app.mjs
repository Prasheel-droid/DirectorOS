import { languages, steps } from './schema.mjs'

const get = (id) => document.getElementById(id)
const form = get('application-form')
const status = get('application-status')
const answers = {}
let stepIndex = 0
let submitting = false
let submitted = false

const pipeline = ['Idea capture', 'Story development', 'Screenplay drafting', 'Visual development', 'Storyboarding', 'Production planning', 'Pitching and financing']
for (const stage of pipeline) {
  const item = document.createElement('li')
  item.textContent = stage
  get('pipeline').append(item)
}
for (const [start, end, title] of [[0, 8, 'Indian cinema'], [8, 16, 'European cinema']]) {
  const group = document.createElement('div')
  const heading = document.createElement('h3')
  heading.textContent = title
  const list = document.createElement('p')
  list.textContent = languages.slice(start, end).map(([native, name]) => `${native} · ${name}`).join(' / ')
  group.append(heading, list)
  get('language-grid').append(group)
}

function makeField(field) {
  if (field.type === 'multiple') {
    const group = document.createElement('fieldset')
    const legend = document.createElement('legend')
    legend.textContent = field.label
    const options = document.createElement('div')
    options.className = 'options'
    for (const option of field.options) {
      const label = document.createElement('label')
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.name = field.key
      input.value = option
      input.checked = answers[field.key]?.includes(option) ?? false
      label.append(input, option)
      options.append(label)
    }
    group.append(legend, options)
    return group
  }

  const label = document.createElement('label')
  const control = document.createElement(field.options ? 'select' : field.type === 'textarea' ? 'textarea' : 'input')
  if (field.options) {
    control.append(new Option('Choose an option', ''))
    for (const option of field.options) control.append(new Option(option, option))
  }
  if (control instanceof HTMLInputElement) {
    control.type = field.type ?? 'text'
    if (field.autocomplete) control.autocomplete = field.autocomplete
  }
  control.name = field.key
  control.value = answers[field.key] ?? ''
  control.required = Boolean(field.required)
  if (field.max) control.maxLength = field.max
  label.append(field.label, control)
  return label
}

function saveStep() {
  const data = new FormData(form)
  for (const field of steps[stepIndex].fields) {
    answers[field.key] = field.type === 'multiple' ? data.getAll(field.key) : String(data.get(field.key) ?? '').trim()
  }
}

function makeSummary() {
  const summary = document.createElement('dl')
  summary.className = 'summary'
  for (const field of steps.slice(0, -1).flatMap((step) => step.fields)) {
    if (!answers[field.key]?.length) continue
    const term = document.createElement('dt')
    const detail = document.createElement('dd')
    term.textContent = field.label
    detail.textContent = Array.isArray(answers[field.key]) ? answers[field.key].join(', ') : answers[field.key]
    summary.append(term, detail)
  }
  return summary
}

function renderStep() {
  const step = steps[stepIndex]
  const final = stepIndex === steps.length - 1
  get('previous').textContent = stepIndex === 0 || submitted ? 'Back to DirectorOS' : 'Previous'
  get('progress').hidden = submitted
  get('progress').value = stepIndex + 1
  get('step-label').textContent = submitted ? 'Application complete' : `Step ${stepIndex + 1} of ${steps.length} · ${step.name}`
  get('step-title').textContent = submitted ? 'Application received' : step.title
  if (!submitted) get('step-description').textContent = step.description
  form.hidden = submitted
  get('finish').hidden = !submitted
  status.textContent = ''
  get('fields').replaceChildren(...step.fields.map(makeField), ...(final ? [makeSummary()] : []))
  get('continue').textContent = final ? 'Submit application' : 'Continue'
  get('step-title').focus()
  window.scrollTo(0, 0)
}

function route() {
  const application = location.hash === '#apply'
  const signIn = location.hash === '#sign-in'
  get('landing').hidden = application || signIn
  get('application').hidden = !application
  get('sign-in').hidden = !signIn
  if (application) renderStep()
  if (signIn) get('sign-in-form').querySelector('input').focus()
  if (!application && !signIn && location.hash) {
    get(location.hash.slice(1))?.scrollIntoView()
  }
}

get('previous').addEventListener('click', () => {
  if (stepIndex === 0 || submitted) {
    location.hash = ''
    return
  }
  saveStep()
  stepIndex -= 1
  renderStep()
})

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (submitting || submitted) return
  saveStep()
  const missing = steps[stepIndex].fields.find((field) => field.required && !answers[field.key]?.length)
  if (missing) {
    status.textContent = `Complete this field to continue: ${missing.label}.`
    return
  }
  if (stepIndex < steps.length - 1) {
    stepIndex += 1
    renderStep()
    return
  }
  submitting = true
  get('continue').disabled = true
  get('previous').disabled = true
  status.textContent = 'Submitting your application…'
  try {
    const response = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(answers),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error)
    submitted = true
    for (const key of Object.keys(answers)) delete answers[key]
    get('step-description').textContent = result.demo
      ? 'Your sample submission was accepted for this local demo.'
      : 'Your details have been saved for review.'
    renderStep()
  } catch (error) {
    status.textContent = error.message || 'Submission failed. Please try again.'
  } finally {
    submitting = false
    get('continue').disabled = false
    get('previous').disabled = false
  }
})

get('password-toggle').addEventListener('click', (event) => {
  const password = get('password')
  const visible = password.type === 'password'
  password.type = visible ? 'text' : 'password'
  event.currentTarget.textContent = visible ? 'Hide password' : 'Show password'
  event.currentTarget.setAttribute('aria-pressed', String(visible))
})
get('sign-in-form').addEventListener('submit', (event) => {
  event.preventDefault()
  get('password').value = ''
  get('sign-in-status').textContent = 'Studio sign-in is unavailable in this build.'
})
window.addEventListener('hashchange', route)
route()
