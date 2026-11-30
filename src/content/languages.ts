export const languages = {
  en: { name: 'English', locale: 'en-IN', hello: 'Hello!', read: 'I’ll have a cup of chai, please.', short: 'A cup of chai, please.', repeat: 'It’s lovely to meet you.', quick: 'What is one small thing you enjoyed today?', cafe: 'Welcome! Would you like chai or coffee?', follow: 'Would you like anything to eat with that?' },
  hi: { name: 'हिन्दी', locale: 'hi-IN', hello: 'नमस्ते!', read: 'कृपया मुझे एक कप चाय दीजिए।', short: 'एक कप चाय, कृपया।', repeat: 'आपसे मिलकर खुशी हुई।', quick: 'आज आपको कौन-सी छोटी-सी बात अच्छी लगी?', cafe: 'नमस्ते! आप चाय लेंगे या कॉफ़ी?', follow: 'क्या आप साथ में कुछ खाना चाहेंगे?' },
  bn: { name: 'বাংলা', locale: 'bn-IN', hello: 'নমস্কার!', read: 'আমাকে এক কাপ চা দেবেন, দয়া করে।', short: 'এক কাপ চা, দয়া করে।', repeat: 'আপনার সঙ্গে দেখা হয়ে ভালো লাগল।', quick: 'আজ কোন ছোট্ট জিনিসটি আপনার ভালো লেগেছে?', cafe: 'স্বাগতম! চা নাকি কফি খাবেন?', follow: 'সঙ্গে কিছু খেতে চান?' },
  ta: { name: 'தமிழ்', locale: 'ta-IN', hello: 'வணக்கம்!', read: 'தயவுசெய்து எனக்கு ஒரு கோப்பை தேநீர் கொடுங்கள்.', short: 'ஒரு கோப்பை தேநீர், தயவுசெய்து.', repeat: 'உங்களைச் சந்தித்ததில் மகிழ்ச்சி.', quick: 'இன்று உங்களுக்குப் பிடித்த ஒரு சிறிய விஷயம் என்ன?', cafe: 'வணக்கம்! தேநீர் வேண்டுமா, காபி வேண்டுமா?', follow: 'அதனுடன் ஏதாவது சாப்பிட வேண்டுமா?' },
  mr: { name: 'मराठी', locale: 'mr-IN', hello: 'नमस्कार!', read: 'कृपया मला एक कप चहा द्या.', short: 'एक कप चहा, कृपया.', repeat: 'तुम्हाला भेटून आनंद झाला.', quick: 'आज कोणती छोटी गोष्ट तुम्हाला आवडली?', cafe: 'नमस्कार! तुम्हाला चहा हवा की कॉफी?', follow: 'सोबत काही खायला हवं का?' },
} as const

export type Language = keyof typeof languages
