export const activities = {
  read: { title: 'Read Aloud', world: 'Word Adventure', description: 'Cross stepping stones with words, lines and a short passage.', icon: 'book', color: 'lavender' },
  repeat: { title: 'Repeat After Me', world: 'Echo World', description: 'Listen, echo a phrase and light up the cave.', icon: 'headphones', color: 'lime' },
  spell: { title: 'Voice Spelling Bee', world: 'Letter Pop', description: 'Build words with the letters or script of your practice language.', icon: 'letters', color: 'peach' },
  cafe: { title: 'Everyday Conversation', world: 'Little India', description: 'Talk through a familiar situation, one turn at a time.', icon: 'coffee', color: 'pink' },
  story: { title: 'Story Builder', world: 'Storyland', description: 'Tell a story as a scene unfolds around Pip.', icon: 'story', color: 'lavender' },
  quick: { title: 'Quick Speaking Challenge', world: 'Surprise Wheel', description: 'Spin for a topic and share a thought at your own pace.', icon: 'zap', color: 'peach' },
  short: { title: 'A Shorter Line', world: 'Word Adventure', description: 'Take a shorter, guided reading route.', icon: 'book', color: 'lavender' },
} as const
export type ActivityId = keyof typeof activities
export type MainActivity = Exclude<ActivityId, 'short'>
export const chapters: { title: string; environment: string; activities: MainActivity[] }[] = [
  { title: 'Getting Comfortable', environment: 'Meadow', activities: ['read'] },
  { title: 'Words & Sounds', environment: 'Echo Caves', activities: ['repeat', 'spell'] },
  { title: 'Building Expression', environment: 'Story Grove', activities: ['story'] },
  { title: 'Everyday Conversations', environment: 'Market Square', activities: ['cafe'] },
  { title: 'Real-World Challenges', environment: 'Lookout', activities: ['quick'] },
]
export const mainActivities = chapters.flatMap(chapter => chapter.activities)
export const goals = ['Speak with confidence', 'Read aloud', 'Practise everyday conversations', 'Express my ideas', 'Practise spelling', 'Pronunciation practice', 'Spontaneous speaking', 'Job interviews', 'Phone calls', 'Asking questions', 'Social situations']
export const formats = ['Guided phrases', 'Reading aloud', 'Real-life conversations', 'Quick challenges', 'Storytelling', 'Word games']
export const situations = [
  ['food', 'Ordering food'], ['directions', 'Asking for directions'], ['intro', 'Introducing yourself'],
  ['interview', 'Job interviews'], ['help', 'Asking for help'], ['phone', 'Phone calls'],
] as const
export type Situation = typeof situations[number][0]
