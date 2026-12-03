export const languages = [
  ['हिन्दी', 'Hindi'], ['தமிழ்', 'Tamil'], ['తెలుగు', 'Telugu'], ['বাংলা', 'Bengali'],
  ['മലയാളം', 'Malayalam'], ['ಕನ್ನಡ', 'Kannada'], ['मराठी', 'Marathi'], ['ਪੰਜਾਬੀ', 'Punjabi'],
  ['Français', 'French'], ['Italiano', 'Italian'], ['Deutsch', 'German'], ['Español', 'Spanish'],
  ['Polski', 'Polish'], ['Português', 'Portuguese'], ['Nederlands', 'Dutch'], ['Svenska', 'Swedish'],
]

export const cinema = ['Art House / Auteur', 'Documentary', 'Commercial / Advertising', 'Genre Fiction', 'Experimental', 'Regional / Parallel Cinema', 'Short Film', 'Animation']
export const stages = ['Early development', 'Developing a project', 'Pre-production', 'In production', 'Post-production', 'Between projects']

export const steps = [
  { name: 'Identity', title: 'Where do you direct from?', description: 'Introduce yourself and name the place you work.', fields: [
    { key: 'name', label: 'Full name', max: 120, required: true, autocomplete: 'name' },
    { key: 'location', label: 'City or country', max: 120, required: true },
  ] },
  { name: 'Cinema', title: 'What kind of cinema do you make?', description: 'Choose every format that applies.', fields: [
    { key: 'cinema', label: 'Film types', type: 'multiple', options: cinema, required: true },
  ] },
  { name: 'Influences', title: 'Which filmmakers have shaped your work?', description: 'Name up to three directors whose work influences how you make films.', fields: [
    { key: 'influence', label: 'First director', max: 120, required: true },
    { key: 'influence2', label: 'Second director (optional)', max: 120 },
    { key: 'influence3', label: 'Third director (optional)', max: 120 },
  ] },
  { name: 'Language', title: 'What language do you create in?', description: 'Choose the language you think in when you develop a film.', fields: [
    { key: 'language', label: 'Creative language', options: [...languages.map(([, name]) => name), 'Other'], required: true },
  ] },
  { name: 'Current stage', title: 'Where are you in your creative cycle?', description: 'Choose the stage that best describes your work today.', fields: [
    { key: 'stage', label: 'Current stage', options: stages, required: true },
  ] },
  { name: 'Process', title: 'How do you take a film from idea to screen?', description: 'Describe your process, the tools you use, and what slows you down.', fields: [
    { key: 'process', label: 'Your creative process', type: 'textarea', max: 3000, required: true },
  ] },
  { name: 'Goals', title: 'What would you ask of DirectorOS?', description: 'Tell us about a specific part of directing where a studio could help.', fields: [
    { key: 'goal', label: 'What you want to accomplish', type: 'textarea', max: 3000, required: true },
  ] },
  { name: 'Contact', title: 'How can we reach you?', description: 'Review your details and enter the email address where we can contact you about your application.', fields: [
    { key: 'email', label: 'Email address', type: 'email', max: 254, required: true, autocomplete: 'email' },
  ] },
]
