import type { Situation } from './activities'
import type { Language } from './languages'

type TurnText = [opening: string, follow: string, alternate: string, clarify: string, close: string]
const dialogues: Record<Language, Record<Situation, TurnText>> = {
  en: {
    food: ['Hi! Chai or coffee today?', 'Chai coming up. Anything to eat?', 'Coffee it is. Would you like milk?', 'Could you tell me whether you’d like chai or coffee?', 'Thanks for stopping by. Enjoy!'],
    directions: ['Hi there. Where are you trying to go?', 'The station is just past the market. Are you walking?', 'The market is on the next left. Are you walking?', 'Are you looking for the station or the market?', 'Keep an eye out for the blue sign. Safe travels!'],
    intro: ['Hi! I’m Meera. What should I call you?', 'Lovely to meet you! What do you like doing?', 'Nice to meet you. What brought you here today?', 'Could you start with “I’m…” and your name?', 'It was good to meet you. See you around!'],
    interview: ['Welcome. Tell me a little about your experience.', 'Thanks. Could you share one thing you did on a team?', 'Thanks. Could you tell me about something you learned?', 'Could you start with a project, a skill, or a team you worked with?', 'Thanks for sharing that example. We’ll be in touch.'],
    help: ['You look like you could use a hand. What do you need?', 'I can help you find it. Where did you last see it?', 'I can help you carry it. Where are you taking it?', 'Is it something you lost, or something you’d like help carrying?', 'Thanks for telling me. Let’s take it from here.'],
    phone: ['Hello, this is Meera. How can I help?', 'Sure, I can take a message. What should I pass on?', 'I can help book a time. What day works for you?', 'Are you calling to leave a message or book a time?', 'Thanks for calling. Have a good day!'],
  },
  hi: {
    food: ['नमस्ते! चाय या कॉफ़ी?', 'चाय अभी लाती हूँ। साथ में कुछ खाएँगे?', 'कॉफ़ी में दूध डाल दूँ?', 'चाय चाहिए या कॉफ़ी?', 'आने के लिए धन्यवाद!'],
    directions: ['नमस्ते! कहाँ जाना है?', 'स्टेशन बाज़ार के आगे है। पैदल जाएँगे?', 'बाज़ार अगली गली में बाएँ है। पैदल जाएँगे?', 'स्टेशन ढूँढ रहे हैं या बाज़ार?', 'नीला बोर्ड देखिएगा। शुभ यात्रा!'],
    intro: ['नमस्ते, मैं मीरा हूँ। आपका नाम?', 'आपसे मिलकर खुशी हुई। आपको क्या करना पसंद है?', 'आपसे मिलकर अच्छा लगा। आज यहाँ कैसे आना हुआ?', '“मैं…” से शुरू करके अपना नाम बताइए।', 'फिर मिलेंगे!'],
    interview: ['स्वागत है। अपने अनुभव के बारे में बताइए।', 'टीम के साथ किए किसी काम का उदाहरण देंगे?', 'आपने क्या नया सीखा, उसका उदाहरण देंगे?', 'किसी प्रोजेक्ट, कौशल या टीम के बारे में बताएँगे?', 'धन्यवाद। हम आपसे संपर्क करेंगे।'],
    help: ['नमस्ते! किस चीज़ में मदद चाहिए?', 'ढूँढने में मदद करूँगी। आखिरी बार कहाँ देखा था?', 'उठाने में मदद करूँगी। कहाँ ले जाना है?', 'कुछ खो गया है या कुछ उठाने में मदद चाहिए?', 'ठीक है, चलिए देखते हैं।'],
    phone: ['हैलो, मैं मीरा बोल रही हूँ। कैसे मदद करूँ?', 'संदेश ले सकती हूँ। क्या कहना है?', 'समय तय कर लेते हैं। कौन-सा दिन ठीक है?', 'संदेश देना है या समय तय करना है?', 'फ़ोन करने के लिए धन्यवाद!'],
  },
  bn: {
    food: ['নমস্কার! চা না কফি?', 'চা আসছে। সঙ্গে কিছু খাবেন?', 'কফিতে দুধ দেব?', 'চা চাই নাকি কফি?', 'আসার জন্য ধন্যবাদ!'],
    directions: ['নমস্কার! কোথায় যাবেন?', 'স্টেশন বাজারের পরেই। হেঁটে যাবেন?', 'পরের মোড়ে বাঁ দিকে বাজার। হেঁটে যাবেন?', 'স্টেশন খুঁজছেন, না বাজার?', 'নীল বোর্ডটা দেখে নেবেন। ভালোভাবে পৌঁছান!'],
    intro: ['নমস্কার, আমি মীরা। আপনার নাম কী?', 'আলাপ হয়ে ভালো লাগল। কী করতে ভালোবাসেন?', 'আলাপ হয়ে ভালো লাগল। আজ এখানে কেন এসেছেন?', '“আমি…” দিয়ে শুরু করে নামটা বলবেন?', 'আবার দেখা হবে!'],
    interview: ['স্বাগতম। আপনার অভিজ্ঞতার কথা বলুন।', 'দলের সঙ্গে করা কোনো কাজের উদাহরণ দেবেন?', 'নতুন কিছু শেখার উদাহরণ দেবেন?', 'কোনো প্রকল্প, দক্ষতা বা দলের কথা বলবেন?', 'ধন্যবাদ। আমরা যোগাযোগ করব।'],
    help: ['কী নিয়ে সাহায্য দরকার?', 'খুঁজতে সাহায্য করি। শেষ কোথায় দেখেছিলেন?', 'বয়ে নিতে সাহায্য করি। কোথায় নিয়ে যাবেন?', 'কিছু হারিয়েছে, না কিছু বয়ে নিতে হবে?', 'ঠিক আছে, চলুন দেখি।'],
    phone: ['হ্যালো, আমি মীরা। কীভাবে সাহায্য করব?', 'বার্তা নিতে পারি। কী জানাব?', 'সময় ঠিক করতে পারি। কোন দিন সুবিধা?', 'বার্তা দেবেন, না সময় ঠিক করবেন?', 'ফোন করার জন্য ধন্যবাদ!'],
  },
  ta: {
    food: ['வணக்கம்! தேநீரா, காபியா?', 'தேநீர் வருகிறது. ஏதாவது சாப்பிட வேண்டுமா?', 'காபியில் பால் சேர்க்கவா?', 'தேநீர் வேண்டுமா, காபி வேண்டுமா?', 'வந்ததற்கு நன்றி!'],
    directions: ['வணக்கம்! எங்கே போக வேண்டும்?', 'சந்தையைத் தாண்டினால் நிலையம் வரும். நடந்து போவீர்களா?', 'அடுத்த இடதுபுறத்தில் சந்தை. நடந்து போவீர்களா?', 'நிலையத்தைத் தேடுகிறீர்களா, சந்தையையா?', 'நீலப் பலகையைப் பாருங்கள். நல்ல பயணம்!'],
    intro: ['வணக்கம், நான் மீரா. உங்கள் பெயர் என்ன?', 'சந்தித்ததில் மகிழ்ச்சி. என்ன செய்யப் பிடிக்கும்?', 'சந்தித்ததில் மகிழ்ச்சி. இன்று ஏன் இங்கே வந்தீர்கள்?', '“நான்…” என்று தொடங்கி பெயரைச் சொல்ல முடியுமா?', 'மீண்டும் சந்திப்போம்!'],
    interview: ['வரவேற்கிறேன். உங்கள் அனுபவத்தைப் பற்றிச் சொல்லுங்கள்.', 'குழுவுடன் செய்த ஒரு வேலையைப் பகிர முடியுமா?', 'புதிதாகக் கற்ற ஒன்றைப் பற்றிச் சொல்ல முடியுமா?', 'ஒரு திட்டம், திறன் அல்லது குழுவைப் பற்றிச் சொல்லுங்கள்.', 'நன்றி. உங்களைத் தொடர்புகொள்வோம்.'],
    help: ['என்ன உதவி வேண்டும்?', 'தேட உதவுகிறேன். கடைசியாக எங்கே பார்த்தீர்கள்?', 'சுமக்க உதவுகிறேன். எங்கே கொண்டு போக வேண்டும்?', 'எதையாவது தொலைத்தீர்களா, அல்லது சுமக்க உதவி வேண்டுமா?', 'சரி, வாருங்கள் பார்க்கலாம்.'],
    phone: ['வணக்கம், நான் மீரா பேசுகிறேன். என்ன உதவி வேண்டும்?', 'செய்தியைக் குறிப்பெடுக்கிறேன். என்ன சொல்ல வேண்டும்?', 'நேரம் குறிக்கலாம். எந்த நாள் வசதி?', 'செய்தி சொல்லவா, நேரம் குறிக்கவா?', 'அழைத்ததற்கு நன்றி!'],
  },
  mr: {
    food: ['नमस्कार! चहा की कॉफी?', 'चहा आणते. सोबत काही खाणार?', 'कॉफीत दूध घालू का?', 'चहा हवा की कॉफी?', 'आल्याबद्दल धन्यवाद!'],
    directions: ['नमस्कार! कुठे जायचं आहे?', 'स्टेशन बाजाराच्या पुढे आहे. चालत जाणार?', 'पुढच्या वळणावर डावीकडे बाजार आहे. चालत जाणार?', 'स्टेशन शोधताय की बाजार?', 'निळी पाटी बघा. प्रवास छान होवो!'],
    intro: ['नमस्कार, मी मीरा. तुमचं नाव काय?', 'भेटून आनंद झाला. तुम्हाला काय करायला आवडतं?', 'भेटून आनंद झाला. आज इकडे कसे आलात?', '“मी…” असं सुरू करून नाव सांगाल?', 'पुन्हा भेटू!'],
    interview: ['स्वागत आहे. तुमच्या अनुभवाबद्दल सांगा.', 'टीमसोबत केलेल्या एखाद्या कामाचं उदाहरण द्याल?', 'नवीन काय शिकलात त्याचं एक उदाहरण द्याल?', 'एखादा प्रकल्प, कौशल्य किंवा टीम याबद्दल सांगाल?', 'धन्यवाद. आम्ही संपर्क करू.'],
    help: ['कशासाठी मदत हवी आहे?', 'शोधायला मदत करते. शेवटचं कुठे पाहिलंत?', 'उचलायला मदत करते. कुठे न्यायचं आहे?', 'काही हरवलंय की उचलायला मदत हवी आहे?', 'ठीक आहे, चला बघू.'],
    phone: ['हॅलो, मी मीरा बोलतेय. कशी मदत करू?', 'निरोप घेते. काय सांगू?', 'वेळ ठरवूया. कोणता दिवस चालेल?', 'निरोप द्यायचा आहे की वेळ ठरवायची?', 'फोन केल्याबद्दल धन्यवाद!'],
  },
}

const firstIntents: Record<Situation, [RegExp, RegExp]> = {
  food: [/chai|\btea\b|चाय|चहा|চা|தேநீர்/i, /coffee|कॉफ़ी|कॉफी|কফি|காபி/i],
  directions: [/station|rail|स्टेशन|স্টেশন|நிலையம்/i, /market|बाज़ार|बाजार|বাজার|சந்தை/i],
  intro: [/\bi(?: am|'m)\b|name|मेरा|আমার|என்|माझं/i, /नम|হ্যালো|வணக்கம்|\bhi\b|hello/i],
  interview: [/team|work|project|टीम|काम|কাজ|দল|குழு|வேலை|प्रकल्प/i, /learn|skill|सीख|দক্ষতা|திறன்|शिकल/i],
  help: [/lost|find|खो|हरव|হারি|தொலை/i, /carry|lift|उठा|उचल|বয়ে|சும/i],
  phone: [/message|संदेश|निरोप|বার্তা|செய்தி/i, /time|book|appointment|समय|वेळ|সময়|நேரம்/i],
}
const followIntent: Record<Situation, RegExp> = {
  food: /yes|no|milk|samosa|nothing|please|हाँ|नहीं|दूध|हो|नको|হ্যাঁ|না|দুধ|ஆம்|இல்லை|பால்/i,
  directions: /yes|no|walk|bus|auto|पैदल|बस|चालत|হেঁটে|বাস|நடந்து|பேருந்து/i,
  intro: /\p{L}.*\s+.*\p{L}/u, interview: /\p{L}.*\s+.*\p{L}/u,
  help: /\p{L}.*\s+.*\p{L}/u, phone: /[\p{L}\p{N}].*\s+.*[\p{L}\p{N}]/u,
}
export const conversation = (language: Language, scenario: Situation) => dialogues[language][scenario]
export function firstReply(scenario: Situation, answer: string) {
  const normalized = answer.normalize('NFC').replaceAll('’', "'")
  return firstIntents[scenario].findIndex(intent => intent.test(normalized))
}
export const followedUp = (scenario: Situation, answer: string) => followIntent[scenario].test(answer)
export const sceneOptions: Record<Situation, [string, string]> = {
  food: ['Chai', 'Coffee'], directions: ['Station', 'Market'], intro: ['I’m [name]', 'Hello'], interview: ['A team project', 'A skill I learned'],
  help: ['I lost something', 'I need help carrying something'], phone: ['Leave a message', 'Book a time'],
}
