import { languages, type Language } from './languages'

export function speechWords(text:string,language:Language) {
  const value=text.normalize('NFC').toLocaleLowerCase(languages[language].locale)
  return typeof Intl.Segmenter==='function'
    ? [...new Intl.Segmenter(languages[language].locale,{granularity:'word'}).segment(value)].filter(unit=>unit.isWordLike).map(unit=>unit.segment)
    : value.match(/[\p{L}\p{M}\p{N}]+/gu)??[]
}

const fillers:Record<Language,Set<string>>={
  en:new Set(['um','uh','erm','hmm']), hi:new Set(['उम्','हम्म']), bn:new Set(['উম','হুম']),
  ta:new Set(['ம்','ஹ்ம்']), mr:new Set(['उम्','हम्म']),
}

function spokenWords(text:string,language:Language) {
  return speechWords(text,language).slice(0,2500).filter(word=>!fillers[language].has(word))
}

export function readingReport(passage:string,original:string,language:Language) {
  const target=speechWords(passage,language)
  const heard=spokenWords(original,language)
  const repeats=heard.map((_,index)=>{
    const end=index+1
    return [1,2,3].filter(size=>end>=size*2&&heard.slice(end-size,end).every((word,i)=>word===heard[end-size*2+i]))
  })
  const rows=Array.from({length:target.length+1},()=>new Uint16Array(heard.length+1))
  for(let i=0;i<=target.length;i++)rows[i][0]=i
  for(let j=1;j<=heard.length;j++) {
    rows[0][j]=Math.min(rows[0][j-1]+1,...repeats[j-1].map(size=>rows[0][j-size]))
    for(let i=1;i<=target.length;i++)rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+Number(target[i-1]!==heard[j-1]),...repeats[j-1].map(size=>rows[i][j-size]))
  }
  const changes:{status:'omitted'|'inserted'|'substituted';expected?:string;heard?:string;position?:number}[]=[]
  const matches=new Set<string>()
  let i=target.length,j=heard.length
  while(i||j){
    if(i&&j&&target[i-1]===heard[j-1]&&rows[i][j]===rows[i-1][j-1]){
      if(target[i-1].length>=(language==='en'?4:3))matches.add(target[i-1])
      i--;j--;continue
    }
    const repeated=j&&repeats[j-1].find(size=>rows[i][j]===rows[i][j-size])
    if(repeated){j-=repeated;continue}
    if(i&&j&&rows[i][j]===rows[i-1][j-1]+1){changes.push({status:'substituted',expected:target[--i],heard:heard[--j],position:j});continue}
    if(i&&rows[i][j]===rows[i-1][j]+1){changes.push({status:'omitted',expected:target[--i]});continue}
    changes.push({status:'inserted',heard:heard[--j],position:j})
  }
  return {mistakes:rows[target.length][heard.length],changes:changes.reverse(),meaningful:heard.length>=12&&matches.size>=5}
}

export function markedTranscript(original:string,language:Language,positions:number[]) {
  const units=typeof Intl.Segmenter==='function'
    ? [...new Intl.Segmenter(languages[language].locale,{granularity:'word'}).segment(original)]
    : (original.match(/[\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+/gu)??[]).map(segment=>({segment,isWordLike:/^[\p{L}\p{M}\p{N}]/u.test(segment)}))
  const marked=new Set(positions)
  let index=0
  return units.map(({segment,isWordLike})=>({segment,highlight:Boolean(isWordLike&&!fillers[language].has(segment.normalize('NFC').toLocaleLowerCase(languages[language].locale))&&marked.has(index++))}))
}

const concepts:Record<Language,string[]> = {
  en:[
    'coffee,tea,drink,beverage|café,cafe,barista,coffee shop|customer,order,serve,staff|cup,machine,counter|pastry,croissant,bakery',
    'vegetable,produce,groceries,tomato,carrot|market,stall,bazaar|vendor,seller,shopkeeper|customer,buy,shopper|payment,scale,money,rupee,price',
    'school,classroom|teacher,educator|student,child,pupil|parent,father,mother,guardian|marks,examination,report card,grades,performance',
    'family,parents,children|kitchen,home|cook,preparing,stir|wash,clean,chop|meal,vegetable,food,dinner',
    'office,company,workplace|presentation,presenter,speaker|meeting,colleagues,investor,audience|business,strategy,growth|graph,chart,screen,financial',
  ],
  hi:['कॉफ़ी,कॉफी,चाय,पेय|कैफ़े,कैफे,बरिस्ता|ग्राहक,ऑर्डर,परोस|कप,मशीन,काउंटर|पेस्ट्री,केक','सब्ज़ी,सब्जी,टमाटर,गाजर|बाज़ार,बाजार,दुकान|विक्रेता,दुकानदार|ग्राहक,खरीद|पैसे,तराजू,कीमत','स्कूल,कक्षा|शिक्षक,अध्यापक|छात्र,बच्चा|माता,पिता,अभिभावक|अंक,परीक्षा,रिपोर्ट','परिवार,बच्चे|रसोई,घर|पका,बना|धो,काट,साफ़|भोजन,खाना,सब्जी','कार्यालय,कंपनी|प्रस्तुति,वक्ता|बैठक,सहकर्मी,निवेशक|व्यवसाय,रणनीति,विकास|चार्ट,ग्राफ,स्क्रीन'],
  bn:['কফি,চা,পানীয়|ক্যাফে,বারিস্তা|গ্রাহক,অর্ডার,পরিবেশন|কাপ,মেশিন,কাউন্টার|পেস্ট্রি,কেক','সবজি,টমেটো,গাজর|বাজার,দোকান,স্টল|বিক্রেতা,দোকানি|ক্রেতা,কিন|টাকা,দাম,ওজন','স্কুল,শ্রেণিকক্ষ|শিক্ষক,শিক্ষিকা|ছাত্র,শিক্ষার্থী|বাবা,মা,অভিভাবক|নম্বর,পরীক্ষা,রিপোর্ট','পরিবার,সন্তান|রান্নাঘর,বাড়ি|রান্না,তৈরি|ধোয়া,কাটা,পরিষ্কার|খাবার,সবজি,ভোজন','অফিস,কোম্পানি|উপস্থাপনা,বক্তা|সভা,সহকর্মী,বিনিয়োগকারী|ব্যবসা,কৌশল,বৃদ্ধি|চার্ট,গ্রাফ,পর্দা'],
  ta:['காபி,தேநீர்,பானம்|கஃபே,கடை|வாடிக்கையாளர்,ஆர்டர்|கோப்பை,இயந்திரம்|கேக்,பலகாரம்','காய்கறி,தக்காளி,கேரட்|சந்தை,கடை|விற்பனையாளர்,வியாபாரி|வாங்கு,வாடிக்கையாளர்|பணம்,விலை,தராசு','பள்ளி,வகுப்பறை|ஆசிரியர்|மாணவர்,குழந்தை|பெற்றோர்,தந்தை,தாய்|மதிப்பெண்,தேர்வு','குடும்பம்,குழந்தை|சமையலறை,வீடு|சமை,சமையல்|கழுவு,நறுக்கு|உணவு,காய்கறி','அலுவலகம்,நிறுவனம்|விளக்கக்காட்சி,பேச்சாளர்|கூட்டம்,முதலீட்டாளர்,சகாக்கள்|வணிகம்,வளர்ச்சி|வரைபடம்,திரை'],
  mr:['कॉफी,चहा,पेय|कॅफे,बरिस्ता|ग्राहक,ऑर्डर,वाढत|कप,मशीन,काउंटर|केक,पेस्ट्री','भाजी,भाज्या,टोमॅटो|बाजार,दुकान|विक्रेता,दुकानदार|ग्राहक,खरेदी|पैसे,किंमत,तराजू','शाळा,वर्ग|शिक्षक,शिक्षिका|विद्यार्थी,मूल|पालक,आई,वडील|गुण,परीक्षा,प्रगतिपुस्तक','कुटुंब,मुले|स्वयंपाकघर,घर|स्वयंपाक,शिजव|धुणे,चिरणे,साफ|जेवण,भाजी,अन्न','कार्यालय,कंपनी|सादरीकरण,वक्ता|बैठक,सहकारी,गुंतवणूकदार|व्यवसाय,रणनीती,वाढ|आलेख,चार्ट,पडदा'],
}

export const sceneNames=['Café','Vegetable farm','School','House','Office']
export const buildingMinWords=100
export const readingMaxMistakes=50

export function sceneReport(original:string,round:number,language:Language) {
  const words=spokenWords(original,language).filter((word,index,all)=>word!==all[index-1])
  const spoken=new Set(words)
  const text=' '+words.join(' ')+' '
  const evidence=(concepts[language][round]??'').split('|').map(group=>group.split(',').flatMap(entry=>{
    if(entry.includes(' '))return text.includes(' '+entry+' ')?[entry]:[]
    return [...spoken].filter(word=>word===entry||word.startsWith(entry)&&(language!=='en'||/^(s|es|ed|ing|er|ers|e|y)$/.test(word.slice(entry.length))))
  }))
  const assigned=new Map<string,number>()
  function match(group:number,visited:Set<string>):boolean {
    for(const term of evidence[group]){
      if(visited.has(term))continue
      visited.add(term)
      const previous=assigned.get(term)
      if(previous===undefined||match(previous,visited)){assigned.set(term,group);return true}
    }
    return false
  }
  const groups=evidence.filter((_,group)=>match(group,new Set())).length
  return {words:words.length,groups,eligible:words.length>=buildingMinWords&&groups>=3}
}
