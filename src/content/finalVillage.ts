import type { Language } from './languages'
import { speechWords } from './villageSpeech'

export type DebateIntent='illness'|'fair'|'solution'|'clarify'
export type DebateExchange={parent:string;teacher:string;intent:DebateIntent;language:Language;original?:string;corrected?:boolean}
const debate:Record<Language,{terms:string[];replies:string[];follow:string[];mixed:string;closing:string}>={
  en:{
    terms:['sick ill fever hospital health doctor unwell illness note','fair unfair same rules marks grade deadline policy consistent','redo review extension resubmit compromise suggest solution'],
    replies:['Thank you for telling me about the illness. I can see why the usual deadline was hard to meet. The assignment still counts towards the term. What adjustment would you suggest?','I hear your concern about fairness. I applied the same deadline to the class, and I also want to take individual circumstances seriously. How could we balance both?','A second look could be fair if we agree on the conditions. Could your child submit by a date we both agree on so I can review the work?','Could you tell me a little more about what prevented the submission, or what change you’re asking for?'],
    follow:['I understand the health circumstances better now. Is there anything you can share that helps me document an exception?','You’ve raised the fairness issue. Could we agree on a consistent way to handle illness-related delays?','Let’s make the proposal concrete. What deadline and review arrangement would work for your child?','What is the one thing you would most like me to reconsider?'],
    mixed:'Given the circumstances you described, I’m open to reviewing the mark. We can agree on a clear date and use the same marking criteria as for the rest of the class.',
    closing:'Thank you for talking this through. We can write down what we’ve agreed and review the work once it is ready.',
  },
  hi:{terms:['बीमार बीमारी बुखार अस्पताल डॉक्टर स्वास्थ्य','न्याय उचित अनुचित नियम अंक समय','फिर दोबारा समीक्षा समय बढ़ा समाधान'],replies:['बीमारी के बारे में बताने के लिए धन्यवाद। काम के अंक भी जुड़ते हैं। आप क्या बदलाव सुझाएँगे?','आपकी बात समझ रही हूँ। नियम सबके लिए समान था। इस परिस्थिति को ध्यान में रखते हुए हम क्या कर सकते हैं?','हम काम की दोबारा समीक्षा कर सकते हैं। क्या आप नई तारीख सुझा सकते हैं?','क्या आप बता सकते हैं कि काम देर से क्यों आया या आप किस बदलाव की उम्मीद कर रहे हैं?'],follow:['क्या कोई जानकारी है जिससे मैं इस परिस्थिति को दर्ज कर सकूँ?','बीमारी में भी कक्षा के लिए एक उचित नियम कैसे रख सकते हैं?','कौन सी नई तारीख आपके बच्चे के लिए ठीक रहेगी?','किस बात पर आप फिर से विचार चाहते हैं?'],mixed:'इन परिस्थितियों को देखते हुए मैं अंक फिर से देख सकती हूँ। नई तारीख तय करें और मूल्यांकन के वही नियम रखें।',closing:'बात करने के लिए धन्यवाद। हम अपनी सहमति लिख सकते हैं।'},
  bn:{terms:['অসুস্থ অসুস্থতা জ্বর ডাক্তার হাসপাতাল','ন্যায্য অন্যায় নিয়ম নম্বর সময়','আবার সমাধান সময় বাড়ানো পুনরায় জমা'],replies:['অসুস্থতার কথা জানানোর জন্য ধন্যবাদ। কাজটির নম্বরও গুরুত্বপূর্ণ। আপনি কী পরিবর্তন প্রস্তাব করবেন?','আপনার উদ্বেগ বুঝতে পারছি। সবার জন্য একই সময়সীমা ছিল। এই পরিস্থিতি কীভাবে বিবেচনা করা যায়?','কাজটি আবার দেখতে পারি। জমা দেওয়ার জন্য একটি নতুন দিন বলবেন?','কেন দেরি হয়েছিল বা আপনি কী পরিবর্তন চান, একটু বলবেন?'],follow:['অসুস্থতার পরিস্থিতিটি নথিভুক্ত করতে আর কিছু জানাতে পারবেন?','একই পরিস্থিতিতে সবার জন্য ন্যায্য পদ্ধতি কেমন হতে পারে?','কোন দিনটি আপনার সন্তানের জন্য সুবিধাজনক?','কোন বিষয়টি আবার ভাবতে বলছেন?'],mixed:'আপনার কথা শুনে নম্বরটি আবার দেখতে রাজি আছি। নতুন দিন ঠিক করি, মূল্যায়নের নিয়ম একই থাকবে।',closing:'কথা বলার জন্য ধন্যবাদ। আমাদের সিদ্ধান্তটি লিখে রাখি।'},
  ta:{terms:['உடல்நலம் காய்ச்சல் நோய் மருத்துவமனை மருத்துவர்','விதி நியாயம் மதிப்பெண் காலக்கெடு','மீண்டும் தீர்வு நீட்டிப்பு சமர்ப்பிக்க'],replies:['உடல்நிலை பற்றிச் சொன்னதற்கு நன்றி. இந்தப் பணிக்கான மதிப்பெண் முக்கியம். என்ன மாற்றம் செய்யலாம்?','உங்கள் கவலை புரிகிறது. காலக்கெடு அனைவருக்கும் ஒன்றுதான். இந்தச் சூழலை எப்படிக் கருத்தில் கொள்ளலாம்?','பணியை மீண்டும் பார்க்கலாம். புதிய தேதி ஒன்றைச் சொல்வீர்களா?','தாமதம் ஏன் ஏற்பட்டது அல்லது நீங்கள் என்ன மாற்றம் விரும்புகிறீர்கள் என்று சொல்லுங்கள்.'],follow:['இந்தச் சூழலைப் பதிவு செய்ய இன்னும் ஏதாவது தகவல் உள்ளதா?','எல்லோருக்கும் நியாயமான விதி எப்படி இருக்க வேண்டும்?','உங்கள் குழந்தைக்கு எந்த தேதி வசதியாக இருக்கும்?','எந்த விஷயத்தை மறுபரிசீலனை செய்ய வேண்டும்?'],mixed:'உங்கள் சூழலைக் கருத்தில் கொண்டு மதிப்பெண்ணை மீண்டும் பார்க்கலாம். தேதியை மாற்றினாலும் மதிப்பீட்டு விதி ஒன்றுதான்.',closing:'பேசியதற்கு நன்றி. நாம் ஒப்புக்கொண்டதை எழுதிவைக்கலாம்.'},
  mr:{terms:['आजारी आजार ताप डॉक्टर दवाखाना','न्याय अन्याय नियम गुण मुदत','पुन्हा उपाय मुदतवाढ सादर'],replies:['आजाराबद्दल सांगितल्याबद्दल धन्यवाद. या कामाचे गुण महत्त्वाचे आहेत. तुम्ही कोणता बदल सुचवाल?','तुमची चिंता समजते. मुदत सगळ्यांना सारखी होती. ही परिस्थिती आपण कशी लक्षात घेऊ शकतो?','मी काम पुन्हा पाहू शकते. तुम्ही नवीन तारीख सुचवाल का?','उशीर का झाला किंवा तुम्हाला कोणता बदल हवा आहे हे थोडे सांगाल का?'],follow:['ही परिस्थिती नोंदवण्यासाठी आणखी काही माहिती देऊ शकाल का?','सगळ्यांसाठी न्याय्य पद्धत कशी ठेवता येईल?','मुलासाठी कोणती तारीख सोयीची ठरेल?','नेमक्या कोणत्या गोष्टीचा पुन्हा विचार करावा?'],mixed:'परिस्थिती लक्षात घेऊन मी गुण पुन्हा पाहू शकते. नवीन तारीख ठरवू आणि मूल्यांकनाचा नियम तोच ठेवू.',closing:'बोलल्याबद्दल धन्यवाद. आपण ठरवलेले लिहून ठेवूया.'},
}
export function debateExchange(text:string,language:Language,thread:DebateExchange[]):DebateExchange {
  const pack=debate[language]
  const words=speechWords(text,language)
  const intents:DebateIntent[]=['illness','fair','solution','clarify']
  const hits=pack.terms.map(group=>group.split(' ').some(term=>words.some(word=>word===term||word.startsWith(term)&&term.length>=4)))
  const index=hits[2]?2:hits[0]?0:hits[1]?1:3
  const intent=intents[index]
  const counts=thread.filter(turn=>turn.intent===intent).length
  const discussed=thread.some(turn=>turn.intent==='illness'||turn.intent==='fair')||hits[0]||hits[1]
  const resolved=thread.some(turn=>turn.teacher===pack.mixed)
  const teacher=index===2&&discussed?(resolved?pack.closing:pack.mixed):counts%2?pack.follow[index]:pack.replies[index]
  return {parent:text,teacher,intent,language}
}

export const harvestTarget=6
export const harvestTotal=12
const harvestTerms:Record<Language,string[]>={
  en:['book read pages cover','tent camp fabric outdoors','bicycle bike pedal wheels cycle','noodle bowl soup chopsticks','airport airplane aircraft flight terminal plane','rain raining cloud drops weather','camera photo lens','umbrella rain handle shade','laptop keyboard screen computer','train rail carriage railway','guitar music strings instrument','basket shopping groceries carry'],
  hi:['किताब पुस्तक पढ़ पन्ने','तंबू कैंप कपड़ा','साइकिल पहिया पैडल','नूडल कटोरा सूप','हवाई विमान उड़ान','बारिश बादल बूंद','कैमरा फोटो तस्वीर','छाता बारिश हैंडल','लैपटॉप कंप्यूटर स्क्रीन','रेलगाड़ी ट्रेन पटरी','गिटार संगीत तार','टोकरी खरीदारी सामान'],
  bn:['বই পাতা পড়া','তাঁবু ক্যাম্প কাপড়','সাইকেল চাকা প্যাডেল','নুডল বাটি স্যুপ','বিমান বিমানবন্দর উড়ান','বৃষ্টি মেঘ ফোঁটা','ক্যামেরা ছবি লেন্স','ছাতা বৃষ্টি হাতল','ল্যাপটপ কম্পিউটার পর্দা','ট্রেন রেল কামরা','গিটার গান তার','ঝুড়ি বাজার কেনাকাটা'],
  ta:['புத்தகம் படி பக்கம்','கூடாரம் முகாம் துணி','மிதிவண்டி சைக்கிள் சக்கரம்','நூடுல் கிண்ணம் சூப்','விமான நிலையம் பற','மழை மேகம் துளி','கேமரா படம் லென்ஸ்','குடை மழை கைப்பிடி','மடிக்கணினி கணினி திரை','ரயில் தொடர்வண்டி தண்டவாளம்','கிட்டார் இசை நரம்பு','கூடை கடை பொருள்'],
  mr:['पुस्तक वाच पान','तंबू शिबिर कापड','सायकल चाक पेडल','नूडल वाटी सूप','विमान विमानतळ उड्डाण','पाऊस ढग थेंब','कॅमेरा फोटो छायाचित्र','छत्री पाऊस दांडा','लॅपटॉप संगणक स्क्रीन','रेल्वे ट्रेन रुळ','गिटार संगीत तार','टोपली खरेदी सामान'],
}
const harvestDescriptions:Record<Language,string[]>={
  en:[
    'novel|textbook|paperback|library|reading|stack of paper|bound pages|hard cover',
    'camping|campsite|shelter|canvas|sleeping outdoors|pitched tent|campfire',
    'biking|bicycling|cycling|ride|riding|pedalling|pedaling|handlebars|saddle|two wheels|two wheeled vehicle',
    'ramen|pasta|broth|eating|slurp|fork|steaming bowl|long strands|chop sticks',
    'airport|aeroplane|runway|takeoff|taking off|take off|landing|boarding|air travel|control tower|departure gate',
    'rainy|rainfall|raindrop|downpour|drizzle|shower|storm|precipitation|overcast|water falling|falling from the sky|wet weather',
    'photography|photographer|photograph|snapshot|taking pictures|taking photos|photos|taking a picture|focus|shutter|viewfinder',
    'parasol|canopy|open up|folded canopy|rain cover|keeps you dry|blocks the sun|sunshade',
    'notebook computer|trackpad|touchpad|typing|portable computer|monitor|display|typing keys|screen and keyboard',
    'locomotive|railroad|railway track|commuter train|subway|metro|train tracks|linked carriages|passenger carriage',
    'strum|strumming|chord|acoustic|musical instrument|string instrument|playing music|guitarist|fretboard',
    'groceries|grocer|produce|shopping cart|market basket|carrying food|woven container|food shopping|basket handle|shopping trolley',
  ],
  hi:['उपन्यास|पन्नों का ढेर|पढ़ना|पुस्तकालय','शिविर|डेरा|आश्रय|बाहर सोना','साइकिलें|साइकिल चलाना|दो पहिये|सवारी|हैंडल','रामेन|पास्ता|चॉपस्टिक|भाप|खाना','एयरपोर्ट|हवाई अड्डा|रनवे|जहाज|उड़ान भर|उड़ता विमान','बरसात|बरस रहा|बूंदें|बूँद|आसमान से पानी|बौछार','फ़ोटोग्राफ़ी|फोटोग्राफी|चित्र|फोटो खींचना|शटर|लेंस','छतरी|छाते|बारिश से बचना|खुला छाता','कीबोर्ड|टाइप करना|मॉनिटर|पोर्टेबल कंप्यूटर','रेल|रेलवे|इंजन|डिब्बे|पटरियाँ','वाद्य|बजाना|संगीत वाद्य|तार बजाना','बास्केट|टोकरा|सब्जियां|सामान ले जाना'],
  bn:['উপন্যাস|পুস্তক|পড়তে|পাতার স্তূপ|পাঠাগার','শিবির|আশ্রয়|বাইরে ঘুমানো|ক্যানভাস','বাইক|সাইকেল চালানো|দুই চাকা|হ্যান্ডেল|চালাচ্ছে','রামেন|পাস্তা|চপস্টিক|খাবার|গরম বাটি','এয়ারপোর্ট|প্লেন|রানওয়ে|উড়োজাহাজ|বিমান ওঠে','বর্ষা|ঝরছে|ঝুম|আকাশ থেকে জল|আকাশ থেকে পানি|জলের ফোঁটা','ফটোগ্রাফি|ফটোগ্রাফ|ফটো|ছবি তোলা|শাটার','ছাতি|ছাতার হাতল|বৃষ্টিতে ভেজা থেকে বাঁচায়','কিবোর্ড|কীবোর্ড|টাইপ করা|মনিটর','রেলগাড়ি|লোকোমোটিভ|পাতাল রেল|রেললাইন','বাদ্যযন্ত্র|সুর|বাজানো|তার বাজানো','ঝুড়িতে সবজি|কেনাকাটার ঝুড়ি|মুদিখানা|হাতল'],
  ta:['நூல்|படிக்க|புத்தகங்கள்|நூலகம்|அட்டை','முகாமிடல்|கேம்பிங்|துணித் தங்குமிடம்|வெளியே உறங்கு','பைக்|பெடல்|மிதித்தல்|இரண்டு சக்கரம்|சவாரி','பாஸ்தா|ராமென்|உணவு|குச்சிகள்|ஆவி','விமானம்|விமானநிலையம்|ஓடுபாதை|விமானப் பயணம்|பறந்து செல்கிறது','மழைப்பொழிவு|தூறல்|மேகங்கள்|வானிலிருந்து நீர்|தண்ணீர் விழுகிறது','புகைப்படம்|புகைப்படக்கலை|படம் எடுப்பது|ஷட்டர்|புகைப்படக்கருவி','கைப்பிடி|குடையால் மழை|நிழற்குடை','விசைப்பலகை|தட்டச்சு|லேப்டாப்|மானிட்டர்','தொடர் வண்டி|தண்டவாளத்தில்|ரயில் பாதை|பெட்டிகள்','கிடார்|இசைக்கருவி|இசை வாசி|நாண்கள்','காய்கறிகள்|பொருட்கள் சுமக்க|கைப்பிடியுள்ள கூடை|மளிகை'],
  mr:['कादंबरी|पुस्तके|वाचन|पानांचा ढीग|वाचनालय','कॅम्पिंग|आसरा|कापडी निवारा|मैदानी मुक्काम','बाईक|सायकल चालवणे|दोन चाके|हँडल|स्वारी','रामेन|पास्ता|चॉपस्टिक|वाफ|जेवण','एअरपोर्ट|धावपट्टी|हवाई प्रवास|विमान उडते|विमानाचे उड्डाण','पावसाळा|पावसाचे थेंब|रिमझिम|आकाशातून पाणी|सरी|पडतोय','फोटोग्राफी|छायाचित्रण|फोटो काढणे|लेन्स|शटर','छत्री उघडणे|पावसापासून बचाव|छाया|कापडी छत','कीबोर्ड|टायपिंग|मॉनिटर|वाहून नेता येणारा संगणक','आगगाडी|इंजिन|रुळावर|रेल्वेचे डबे','वाद्य|वादन|तारा|गिटार वाजवणे','टोपले|परडी|किराणा|भाज्या|टोपलीचे हँडल'],
}

function closeHarvestWord(word:string,target:string,language:Language) {
  if(word===target)return true
  if(language==='en'&&(word===target+'s'||word===target+'es'||target.endsWith('y')&&word===target.slice(0,-1)+'ies'))return true
  if(language!=='en'&&target.length>=2&&word.startsWith(target)&&/^(ों|ें|তে|টা|গুলো|গুলি|টি|দের|का|चे|च्या|ला|ही|கள்|த்தை|க்கு|ம்|த்தில்)$/u.test(word.slice(target.length)))return true
  const left=Array.from(word),right=Array.from(target)
  const max=Math.max(left.length,right.length)
  const allowance=max>=9?2:1
  if(right.length<6||left.length<5||Math.abs(left.length-right.length)>allowance||left[0]!==right[0]||language==='en'&&left[1]!==right[1])return false
  let previous=Array.from({length:right.length+1},(_,i)=>i)
  for(let i=0;i<left.length;i++){
    const row=[i+1]
    for(let j=0;j<right.length;j++)row.push(Math.min(previous[j+1]+1,row[j]+1,previous[j]+Number(left[i]!==right[j])))
    previous=row
  }
  return previous[right.length]<=allowance
}
export const harvestPicture=(cursor:number,seed=0)=>(cursor+seed)%harvestTotal
export function harvestRelevant(text:string,language:Language,picture:number) {
  const parts=speechWords(text,language).slice(0,200)
  const words=[...new Set(parts)]
  if(!words.length||!harvestTerms[language][picture])return false
  const phrase=' '+parts.join(' ')+' '
  const terms=[...harvestTerms[language][picture].split(' '),...harvestDescriptions[language][picture].split('|')]
  return terms.some(term=>{
    const normalized=speechWords(term,language)
    return normalized.length>1?phrase.includes(' '+normalized.join(' ')+' '):
      normalized.length===1&&words.some(word=>closeHarvestWord(word,normalized[0],language))
  })
}

export type HarvestMode='timed'|'extended'|'relaxed'|'untimed'
export const harvestSeconds=(mode:HarvestMode)=>mode==='relaxed'?120:mode==='extended'?90:30
