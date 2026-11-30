import { languages, type Language } from './languages'

type Pack = {
  word: string
  passage: string
  greetings: [string, string]
  words: string[]
  story: [string, string, string]
  topics: string[]
  stem: string
}

const packs: Record<Language, Pack> = {
  en: {
    word: 'Chai', passage: 'Rain tapped on the roof. I wrapped my hands around my warm cup and watched the street wake up.',
    greetings: ['Good morning!', 'I’m glad we had a chance to talk today.'],
    words: ['chai', 'mango', 'garden'],
    story: ['Pip finds a little blue bag under a tree. What does the scene look like?', 'Something inside the bag begins to glow. What happens next?', 'Pip follows the glow to a surprising place. How does your story end?'],
    topics: ['What food could you eat every week?', 'Tell us about a childhood memory.', 'How would you describe your favourite hobby?', 'Where would you like to travel?', 'Describe something within reach.', 'How would you explain an idea you love?', 'What made today a little brighter?'],
    stem: 'You could start with “The first thing I noticed was…”',
  },
  hi: {
    word: 'चाय', passage: 'छत पर बारिश की बूँदें पड़ रही थीं। मैंने गरम कप थामा और गली को जागते देखा।',
    greetings: ['सुप्रभात!', 'अच्छा लगा कि आज हम बात कर पाए।'], words: ['चाय', 'आम', 'किताब'],
    story: ['पिप को पेड़ के नीचे एक नीला थैला मिलता है। वहाँ क्या दिखता है?', 'थैले में कुछ चमकने लगता है। आगे क्या होता है?', 'पिप रोशनी के पीछे जाता है। कहानी कैसे खत्म होती है?'],
    topics: ['आपका पसंदीदा खाना क्या है?', 'बचपन की कोई याद बताइए।', 'आपका पसंदीदा शौक क्या है?', 'आप कहाँ घूमना चाहेंगे?', 'पास की किसी चीज़ का वर्णन करें।', 'कोई पसंदीदा विचार समझाइए।', 'आज क्या अच्छा लगा?'],
    stem: 'ऐसे शुरू कर सकते हैं: “सबसे पहले मैंने देखा…”',
  },
  bn: {
    word: 'চা', passage: 'ছাদে বৃষ্টির শব্দ হচ্ছিল। গরম কাপ হাতে নিয়ে দেখলাম রাস্তা ধীরে ধীরে জেগে উঠছে।',
    greetings: ['সুপ্রভাত!', 'আজ কথা বলতে পেরে ভালো লাগল।'], words: ['চা', 'আম', 'বই'],
    story: ['গাছের নিচে পিপ একটি নীল ব্যাগ পেল। দৃশ্যটা কেমন?', 'ব্যাগের ভেতরে কিছু জ্বলতে শুরু করল। এবার কী হলো?', 'পিপ আলোটা অনুসরণ করল। গল্পটা কীভাবে শেষ হবে?'],
    topics: ['আপনার প্রিয় খাবার কী?', 'ছোটবেলার একটা কথা বলুন।', 'আপনার প্রিয় শখ কী?', 'কোথায় বেড়াতে যেতে চান?', 'কাছের কোনো জিনিসের বর্ণনা দিন।', 'পছন্দের কোনো ধারণা ব্যাখ্যা করুন।', 'আজ কী ভালো লাগল?'],
    stem: 'এভাবে শুরু করতে পারেন: “প্রথমে আমি দেখলাম…”',
  },
  ta: {
    word: 'தேநீர்', passage: 'கூரை மீது மழை தட்டியது. சூடான கோப்பையைக் கையில் பிடித்தபடி தெரு விழிப்பதைப் பார்த்தேன்.',
    greetings: ['காலை வணக்கம்!', 'இன்று உங்களுடன் பேசியது மகிழ்ச்சி.'], words: ['தேநீர்', 'மாம்பழம்', 'புத்தகம்'],
    story: ['மரத்தடியில் பிப் ஒரு நீலப் பையைக் காண்கிறார். அந்த இடம் எப்படி இருக்கிறது?', 'பைக்குள் ஏதோ ஒளிர்கிறது. அடுத்து என்ன நடக்கிறது?', 'பிப் ஒளியைப் பின்தொடர்கிறார். கதை எப்படி முடிகிறது?'],
    topics: ['உங்களுக்குப் பிடித்த உணவு எது?', 'ஒரு சிறுவயது நினைவைப் பகிருங்கள்.', 'உங்களுக்குப் பிடித்த பொழுதுபோக்கு எது?', 'எங்கு பயணம் செய்ய விரும்புகிறீர்கள்?', 'அருகிலுள்ள ஒரு பொருளை விவரியுங்கள்.', 'உங்களுக்குப் பிடித்த கருத்தை விளக்குங்கள்.', 'இன்று எது மகிழ்ச்சி தந்தது?'],
    stem: '“நான் முதலில் பார்த்தது…” என்று தொடங்கலாம்.',
  },
  mr: {
    word: 'चहा', passage: 'छपरावर पाऊस पडत होता. गरम कप हातात धरून मी रस्ता हळूहळू जागा होताना पाहिला.',
    greetings: ['सुप्रभात!', 'आज तुमच्याशी बोलून छान वाटलं.'], words: ['चहा', 'आंबा', 'पुस्तक'],
    story: ['पिपला झाडाखाली एक निळी पिशवी दिसते. आजूबाजूला काय दिसतं?', 'पिशवीत काहीतरी चमकू लागतं. पुढे काय घडतं?', 'पिप त्या प्रकाशामागे जातो. गोष्टीचा शेवट कसा होतो?'],
    topics: ['तुमचा आवडता पदार्थ कोणता?', 'लहानपणीची एक आठवण सांगा.', 'तुमचा आवडता छंद कोणता?', 'तुम्हाला कुठे फिरायला आवडेल?', 'जवळच्या एखाद्या वस्तूचं वर्णन करा.', 'तुम्हाला आवडणारी एखादी कल्पना समजावून सांगा.', 'आज काय छान वाटलं?'],
    stem: '“सगळ्यात आधी मला दिसलं…” अशी सुरुवात करू शकता.',
  },
}

export function rounds(language: Language) {
  const base = languages[language]
  const pack = packs[language]
  return { ...pack, read: [pack.word, base.read, pack.passage], repeat: [pack.greetings[0], base.repeat, pack.greetings[1]], short: base.short }
}

export function spellingTiles(answer: string, language: Language) {
  if (language !== 'en') {
    const text = answer.normalize('NFC')
    if (!Intl.Segmenter) return text.match(/\p{L}\p{M}*/gu) ?? []
    return [...new Intl.Segmenter(languages[language].locale, { granularity: 'grapheme' }).segment(text)]
      .map(item => item.segment).filter(piece => /[\p{L}\p{M}]/u.test(piece))
  }
  const names = Object.fromEntries('ay bee see dee ee eff gee aitch eye jay kay el em en oh pee cue ar ess tee you vee double-u ex why zee'.split(' ').map((name, index) => [name, 'abcdefghijklmnopqrstuvwxyz'[index]]))
  Object.assign(names, { a: 'a', be: 'b', cee: 'c', sea: 'c', de: 'd', e: 'e', ef: 'f', jee: 'g', haitch: 'h', i: 'i', ell: 'l', enn: 'n', are: 'r', queue: 'q', u: 'u', we: 'v', w: 'w', zed: 'z' })
  return answer.toLowerCase().replace(/double\s+(?:u|you)/g, 'double-u').split(/[^a-z-]+/).flatMap(word => names[word] ?? word.replace(/-/g, '').split(''))
}

export const practiceLabels: Record<Language, { response: string; listen: string }> = {
  en: { response: 'Your response', listen: 'Hear the prompt' },
  hi: { response: 'आपका जवाब', listen: 'सुनें' },
  bn: { response: 'আপনার উত্তর', listen: 'শুনুন' },
  ta: { response: 'உங்கள் பதில்', listen: 'கேளுங்கள்' },
  mr: { response: 'तुमचं उत्तर', listen: 'ऐका' },
}
