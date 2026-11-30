import type { ActivityId } from './activities'

export const regions = ['The First Village','The Growing Town','The Busy City','The World Beyond','The Communication Master'] as const
export const regionPreviews = [
  'Collect honey, trade at the market, and build your first village.',
  'Preview neighbourhood conversations, directions and community services.',
  'Preview busier conversations in shops, workplaces and civic spaces.',
  'Preview travel, unfamiliar situations and new ways to make yourself understood.',
  'Preview advanced scenarios that bring together the skills you practised.',
]
export const village = [
  {id:'hive', title:'The Honey Hive', activity:'spell', rounds:10, description:'Listen and spell words to fill the first honey jar.', reward:'First honey jar'},
  {id:'market', title:'The Honey Market', activity:'repeat', rounds:10, description:'Practise saying words, pack jars and sell them at the market.', reward:'250 coins'},
  {id:'letters', title:'Land of Letters', activity:'read', rounds:5, description:'Read five short passages and buy land for your village.', reward:'Five land plots'},
  {id:'build', title:'Build Your World', activity:'story', rounds:5, description:'Describe familiar scenes to construct five buildings.', reward:'Five buildings'},
  {id:'debate', title:'The Village Debate', activity:'cafe', rounds:3, description:'Speak with a teacher about a late assignment and look for a fair solution.', reward:'Community meeting hall'},
  {id:'harvest', title:'Harvest Rush', activity:'quick', rounds:12, description:'Describe pictures to collect at least six watermelons in timed or untimed play.', reward:'Harvest sale and village badge'},
] as const satisfies readonly {id:string;title:string;activity:ActivityId;rounds:number;description:string;reward:string}[]
export type Chapter = typeof village[number]['id']
export const economy = { honeySale:250, plotCost:40, harvestSale:120, hiveRequiredRounds:8, stageXp:25, chapterXp:10 }
export const hiveWords = ['apple','river','garden','flower','basket','market','carrot','village','pumpkin','sunshine']
export const marketWords = ['honey','jar','fresh','nectar','flower','bees','bottle','sweet','market','customer']
export const passages = [
  'A narrow path leads into the village. On one side, a young tree grows. On the other, bees visit the flowers.',
  'At the corner of the field, there is a patch of soft earth. We can plant seeds here. In a few weeks, the first green leaves may appear.',
  'A small shop stands near the crossroads. Neighbours often stop to talk as they pass. Some come for tea, while others come to share news.',
  'The community garden is open in the evenings. Families bring seeds and tools. People take turns watering the plants and sharing what they grow.',
  'By the end of summer, the village has changed. There are places to meet, shop and grow food. Every person has contributed an idea, a little time or a helping hand.',
]
export const scenarios = [
  {name:'Coffee shop', prompt:'A customer stands by the counter. A barista holds a cup, and another person looks at the menu. Describe what is happening or what someone might say.', building:'Café'},
  {name:'Vegetable market', prompt:'A shopkeeper is weighing carrots. A customer points towards the tomatoes. Describe the scene or imagine their conversation.', building:'Market stall'},
  {name:'Parent–teacher conversation', prompt:'A parent and a teacher are talking beside a desk with an open notebook. Describe what you see and suggest what might happen next.', building:'School'},
  {name:'Family cooking', prompt:'Two people are preparing dinner. One chops vegetables while the other stirs a pot. Describe what each person is doing.', building:'Family kitchen'},
  {name:'Business meeting', prompt:'Three people sit around a table. One shares notes from a folder and the others listen. Describe how they could agree on what to do next.', building:'Village office'},
]
export const crops = ['carrot','tomato','potato','peas','corn','pumpkin']
export const cropNames: Record<string,string[]> = { carrot:['carrot','carrots'],tomato:['tomato','tomatoes'],potato:['potato','potatoes'],peas:['pea','peas'],corn:['corn','maize'],pumpkin:['pumpkin','pumpkins'] }
export function teacherReply(answer:string,turn:number) {
  if (/ill|sick|fever|health/i.test(answer)) return 'I understand that illness disrupted the deadline. How can we make room for that while treating families consistently?'
  if (/note|notebook|written|explain/i.test(answer)) return 'Thank you for explaining what was in the notebook. How could we make sure notes like that reach us in time?'
  if (/extension|second chance|review|resubmit|agree/i.test(answer)) return 'A review or a fresh deadline could work. What would you suggest we put in writing?'
  return turn===0?'Could you tell me what happened around the deadline?':'What change would make this feel fair to you and to the other families?'
}
