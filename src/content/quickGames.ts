import type { Language } from './languages'

export const quickGames=[
  {id:'sound-sprint',title:'Sound Sprint',seconds:20,rounds:1,summary:'Find as many different words as you can for a starting sound.',skills:'Word retrieval · sound awareness'},
  {id:'tongue-twister',title:'Tongue Twister Showdown',seconds:30,rounds:3,summary:'Listen, then repeat three phrases that get more challenging.',skills:'Articulation · sound sequencing'},
  {id:'voice-control',title:'Voice Control Challenge',seconds:20,rounds:4,summary:'Explore comfortable changes in voice, with a live microphone meter.',skills:'Vocal awareness · expressive speech'},
  {id:'sound-detective',title:'Sound Detective',seconds:30,rounds:5,summary:'Listen for similar words and decide which sound you heard.',skills:'Listening discrimination · sound recognition'},
  {id:'sentence-snap',title:'Sentence Snap',seconds:15,rounds:3,summary:'Create a sentence that includes three given words.',skills:'Sentence construction · spontaneous speech'},
  {id:'quick-reply',title:'Quick Reply',seconds:30,rounds:5,summary:'Find your own response to five everyday situations.',skills:'Conversation · spontaneous expression'},
] as const
export type QuickId=typeof quickGames[number]['id']
export type QuickMode='timed'|'untimed'
export type QuickResult={id:string;game:QuickId;language:Language;mode:QuickMode;score:number;combo:number;completed:number;xp:number;date:string}
export const quickDuration=(id:QuickId,seconds:number,rounds:number)=>id==='sentence-snap'||id==='quick-reply'?`${seconds} sec per round · ${rounds} rounds`:`${seconds} sec`
export function quickBest(history:QuickResult[],game:QuickId,language:Language,mode:QuickMode){
  const scores=history.filter(x=>x.game===game&&x.language===language&&x.mode===mode)
  return scores.length?Math.max(...scores.map(x=>x.score)):undefined
}

type Pack={sounds:string[];examples:string[];twisters:string[];pairs:string[];triples:string[];replies:string[];replyTerms:string[];voice:string[]}
export const quickPacks:Record<Language,Pack>={
  en:{sounds:['S','M','B','F','T','SH'],examples:['sun','moon','book','fan','time','ship'],
    twisters:['Red lorry, yellow lorry.','Fresh fried fish.','She sells seashells by the seashore.','Which wristwatches are Swiss wristwatches?','Six slippery snails slid slowly.','Truly rural roads rarely run straight.'],
    pairs:['ship sheep','fan van','bat pat','cap cab','rice rise','light right','thin tin','coat goat'],
    triples:['train rain window','market flowers friend','book evening tea','garden road bicycle','office meeting notes','coffee station umbrella','phone colour music'],
    replies:['Someone asks how to get to the station.','A friend tells you they got a new job.','You need to ask a shopkeeper for help.','Someone misunderstood the time you suggested.','Introduce yourself to a new neighbour.','Ask a colleague to repeat something you missed.','A visitor wants to know where to get lunch.'],
    replyTerms:['turn street walk straight left right corner station','congratulations happy great wonderful exciting proud job','please help looking find need could carry','meant mean time earlier later sorry clarify actually','hello name live work nice meet moved','repeat again sorry could hear missed','lunch café cafe restaurant go left right food'],
    voice:['Say “ah” comfortably for a moment.','Say a word a little more softly than usual.','Say a short sentence at your ordinary speaking volume.','Say a short sentence as if sharing good news.','Say a friendly greeting with a warm tone.','Read the word “morning” in your natural voice.']},
  hi:{sounds:['स','म','ब','क','प','न'],examples:['सूरज','मौसम','बादल','किताब','पानी','नदी'],twisters:['कच्चा पापड़, पक्का पापड़।','नीली रेल, पीली रेल।','चंदू के चाचा ने चंदू की चाची को चटनी चटाई।','समझ समझ के समझ को समझो।','खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ।','चार कचरी कच्ची और चार कचरी पक्की।'],pairs:['दिन दीन','फल पल','कल खल','गाल काल','ताल थाल','पान बान'],triples:['रेलगाड़ी बारिश खिड़की','बाजार फूल दोस्त','किताब शाम चाय','बगीचा सड़क साइकिल','दफ्तर बैठक नोट','पानी घर रास्ता'],replies:['किसी को स्टेशन का रास्ता बताइए।','आपके दोस्त को नई नौकरी मिली है।','दुकानदार से मदद माँगिए।','किसी ने आपके बताए समय को गलत समझा।','नए पड़ोसी से अपना परिचय दीजिए।','सहकर्मी से बात दोहराने को कहिए।'],replyTerms:['बाएँ दाएँ सीधे रास्ता स्टेशन','बधाई खुशी अच्छा नौकरी','कृपया मदद सामान चाहिए','समय मतलब माफ़ पहले बाद','नमस्ते नाम रहता मिलकर','फिर दोबारा सुन कह'],voice:['आराम से थोड़ी देर “आ” बोलिए।','कोई शब्द हल्की आवाज़ में कहिए।','सामान्य आवाज़ में एक वाक्य बोलिए।','खुशखबरी सुनाने के अंदाज़ में बोलिए।','दोस्त की तरह नमस्ते कहिए।']},
  bn:{sounds:['স','ম','ব','ক','প','ন'],examples:['সূর্য','মেঘ','বই','কলম','পানি','নদী'],twisters:['লাল লরি, হলুদ লরি।','কাঁচা পাপড়, পাকা পাপড়।','পাখি পাকা পেঁপে পাড়ে।','ছোট ছেলেটি ছাতা ছুঁয়ে চলে।','সাত সাদা সারস সরু সাঁকো পেরোল।','কালো কাক কাঁচা কলা কুড়িয়ে খেল।'],pairs:['চাল ছাল','কাল খাল','তাল থাল','পাল ফল','ডাল ঢাল','ঘর কর'],triples:['ট্রেন বৃষ্টি জানালা','বাজার ফুল বন্ধু','বই সন্ধ্যা চা','বাগান রাস্তা সাইকেল','অফিস সভা নোট','জল বাড়ি পথ'],replies:['কেউ স্টেশনে যাওয়ার পথ জানতে চায়।','বন্ধু জানাল যে নতুন চাকরি পেয়েছে।','দোকানির কাছে সাহায্য চান।','কেউ আপনার বলা সময় ভুল বুঝেছে।','নতুন প্রতিবেশীর সঙ্গে পরিচয় করুন।','সহকর্মীকে কথাটা আবার বলতে বলুন।'],replyTerms:['সোজা বাঁয়ে ডানে রাস্তা স্টেশন','অভিনন্দন খুশি ভালো চাকরি','দয়া সাহায্য চাই খুঁজ','সময় মানে দুঃখিত পরে আগে','নমস্কার নাম পরিচয় থাকি','আবার বল শুন'],voice:['আরাম করে একটু “আ” বলুন।','একটি শব্দ নরম স্বরে বলুন।','স্বাভাবিক স্বরে একটি বাক্য বলুন।','সুখবর দেওয়ার মতো করে বলুন।','বন্ধুকে অভিবাদন করার মতো বলুন।']},
  ta:{sounds:['ம','ப','க','த','ந','வ'],examples:['மழை','புத்தகம்','கடல்','தண்ணீர்','நிலா','வானம்'],twisters:['ஓடும் நரி, ஓடாத நரி.','சின்னச் சிட்டு சிரித்தது.','பச்சைப் பப்பாளிப் பழம் பழுத்தது.','கொக்கு நெட்ட கொக்கு, நெட்ட கொக்கு இட்ட முட்டை.','உருளும் உருளைக்கிழங்கு உருண்டு ஓடியது.','சிறு சிறு சிட்டுகள் சிறகடித்துச் சென்றன.'],pairs:['பால் பல்','கால் கல்','மலை மழை','வலை வளை','கரை கறை','கூடு குடு'],triples:['ரயில் மழை ஜன்னல்','சந்தை பூ நண்பர்','புத்தகம் மாலை தேநீர்','தோட்டம் சாலை மிதிவண்டி','அலுவலகம் கூட்டம் குறிப்பு','தண்ணீர் வீடு வழி'],replies:['ஒருவர் நிலையத்துக்குச் செல்ல வழி கேட்கிறார்.','நண்பருக்குப் புதிய வேலை கிடைத்தது.','கடைக்காரரிடம் உதவி கேளுங்கள்.','நீங்கள் சொன்ன நேரத்தை ஒருவர் தவறாகப் புரிந்தார்.','புதிய அண்டைவீட்டாரிடம் அறிமுகமாகுங்கள்.','உடன் பணிபுரிபவரை மீண்டும் சொல்லச் சொல்லுங்கள்.'],replyTerms:['நேராக இடது வலது வழி நிலையம்','வாழ்த்து மகிழ்ச்சி நல்ல வேலை','தயவு உதவி வேண்டும் தேட','நேரம் மன்னிக்க முன் பிறகு','வணக்கம் பெயர் சந்திப்பு வசிக்க','மீண்டும் சொல்ல கேட்க'],voice:['வசதியாகச் சிறிது நேரம் “ஆ” என்று சொல்லுங்கள்.','ஒரு சொல்லை மென்மையாகச் சொல்லுங்கள்.','இயல்பான குரலில் ஒரு வாக்கியம் சொல்லுங்கள்.','நல்ல செய்தியைப் பகிர்வது போலச் சொல்லுங்கள்.','நண்பரிடம் வணக்கம் சொல்லுங்கள்.']},
  mr:{sounds:['स','म','ब','क','प','न'],examples:['सूर्य','माती','बाग','कागद','पाणी','नदी'],twisters:['कच्चा पापड, पक्का पापड.','लाल गाडी, पिवळी गाडी.','चिंगीच्या चिंचा चिंगूने चोरल्या.','ताटात तांदूळ, तांदळात ताट नाही.','सात ससे सरळ सरीतून सरकले.','चिमणीने चिमुकल्या चोचीने चणे चाखले.'],pairs:['दिन दीन','ताल थाल','काल खाल','पान भान','गाल काल','ताप थाप'],triples:['रेल्वे पाऊस खिडकी','बाजार फुले मित्र','पुस्तक संध्याकाळ चहा','बाग रस्ता सायकल','कार्यालय बैठक नोंद','पाणी घर वाट'],replies:['कोणीतरी रेल्वे स्थानकाची वाट विचारतो.','मित्राला नवीन नोकरी मिळाली.','दुकानदाराकडे मदत मागा.','तुम्ही सांगितलेली वेळ कुणाला चुकीची समजली.','नवीन शेजाऱ्याशी ओळख करून घ्या.','सहकाऱ्याला पुन्हा सांगायला सांगा.'],replyTerms:['सरळ डावीकडे उजवीकडे रस्ता स्थानक','अभिनंदन आनंद छान नोकरी','कृपया मदत हवे शोध','वेळ म्हणजे माफ आधी नंतर','नमस्कार नाव भेट राहतो','पुन्हा सांग ऐकू'],voice:['आरामात थोडा वेळ “आ” म्हणा.','एक शब्द हलक्या आवाजात बोला.','नेहमीच्या आवाजात एक वाक्य म्हणा.','आनंदाची बातमी सांगत आहात असे समजून बोला.','मित्राला अभिवादन करा.']},
}

export function quickWordMatches(word:string,target:string,language:Language) {
  if(word===target)return true
  if(!word.startsWith(target)||target.length<2)return false
  return language==='en'? /^(s|es|ed|ing|er|ers|y|e)$/.test(word.slice(target.length)):target.length>=3
}

export function soundMatches(word:string,sound:string,language:Language) {
  if(language!=='en')return word.startsWith(sound.toLocaleLowerCase())
  if(sound==='SH')return /^sh/.test(word)
  if(sound==='S')return /^(s(?!h|ug|ure)|c[iey]|ps)/.test(word)
  if(sound==='F')return /^(f|ph)/.test(word)
  return word.startsWith(sound.toLowerCase())&&!(sound==='T'&&/^th/.test(word))
}
