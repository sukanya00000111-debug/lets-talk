import type { Language } from './languages'
import { hiveWords, marketWords } from './adventure'
const hive:Record<Language,string> = {
 en:'necessary familiar occasion separate comfortable receive schedule available opportunity knowledge restaurant environment communication convenient recommendation responsibility independent experience maintenance colleague achievement perspective accommodation appreciate entrepreneur questionnaire perseverance acknowledgement conscientious negotiation miscellaneous bureaucracy liaison sophisticated exaggeration',
 hi:'अनुभव अवसर प्रयास भरोसा निर्णय संबंध सुझाव समस्या समाधान अभ्यास सहायता सम्मान संतुलन विचार अभियान संदेश विनम्रता आत्मविश्वास उपलब्धि जिम्मेदारी स्वतंत्रता सहयोग परिस्थिति संवाद परिचय प्रतियोगिता प्राथमिकता प्रबंधन अभिव्यक्ति दृष्टिकोण',
 bn:'অভিজ্ঞতা সুযোগ পরিচয় সিদ্ধান্ত পরামর্শ সমাধান সাহায্য সম্মান অনুশীলন পরিবর্তন প্রস্তুতি পরিবেশ যোগাযোগ সহযোগিতা দায়িত্ব স্বাধীনতা সম্ভাবনা প্রতিযোগিতা আত্মবিশ্বাস অভিনন্দন ব্যবস্থাপনা অভিব্যক্তি প্রয়োজনীয়তা দৃষ্টিভঙ্গি গুরুত্বপূর্ণ',
 ta:'அனுபவம் வாய்ப்பு முயற்சி நம்பிக்கை முடிவு ஆலோசனை தீர்வு உதவி மரியாதை பயிற்சி மாற்றம் தயாரிப்பு சுற்றுச்சூழல் தொடர்பு ஒத்துழைப்பு பொறுப்பு சுதந்திரம் சாத்தியம் போட்டி தன்னம்பிக்கை வாழ்த்து நிர்வாகம் வெளிப்பாடு முன்னுரிமை கண்ணோட்டம்',
 mr:'अनुभव संधी परिचय निर्णय सल्ला उपाय मदत सन्मान सराव बदल तयारी पर्यावरण संवाद सहकार्य जबाबदारी स्वातंत्र्य शक्यता स्पर्धा आत्मविश्वास अभिनंदन व्यवस्थापन अभिव्यक्ती प्राधान्य दृष्टिकोन महत्त्वाकांक्षा',
}
const market:Record<Language,string> = {
 en:'colleague enthusiasm architecture hierarchy vocabulary pronunciation negotiation subtle thorough genuine charismatic ambiguous articulate resilient particularly entrepreneur comfortable schedule available convenient appreciate responsible opportunity perspective recommendation sophisticated',
 hi:'बातचीत उपलब्ध उपयोगी सहज सलाह स्वागत ग्राहक परिवार कार्यालय परियोजना समर्पण संभावना उत्साह कार्यक्रम व्यवस्था प्रतिनिधि विशेषज्ञ समुदाय नवाचार पारदर्शिता तर्कसंगत साक्षात्कार निष्पक्षता दृढ़ता',
 bn:'আলোচনা আমন্ত্রণ ব্যবহার উপযুক্ত স্বাগত ক্রেতা পরিবার কার্যালয় প্রকল্প উদ্যোগ সম্ভাব্য উৎসাহ অনুষ্ঠান আয়োজন প্রতিনিধি বিশেষজ্ঞ সম্প্রদায় উদ্ভাবন স্বচ্ছতা সাক্ষাৎকার নিরপেক্ষতা অধ্যবসায়',
 ta:'உரையாடல் அழைப்பு பயன்பாடு பொருத்தம் வரவேற்பு வாடிக்கையாளர் குடும்பம் அலுவலகம் திட்டம் முயற்சி உற்சாகம் நிகழ்ச்சி ஏற்பாடு பிரதிநிதி நிபுணர் சமூகம் புதுமை வெளிப்படைத்தன்மை நேர்காணல் நடுநிலை விடாமுயற்சி',
 mr:'चर्चा निमंत्रण उपयोग योग्य स्वागत ग्राहक कुटुंब कार्यालय प्रकल्प उपक्रम उत्साह कार्यक्रम व्यवस्था प्रतिनिधी तज्ज्ञ समुदाय नवकल्पना पारदर्शकता मुलाखत निष्पक्षता चिकाटी',
}
export function honeyWord(chapter:'hive'|'market',language:Language,round:number,seed:number|undefined,offset:number,used:string[],expanded=false) {
  if(seed===undefined&&language==='en'&&offset===0)return (chapter==='hive'?hiveWords:marketWords)[round]
  const all=(chapter==='hive'?hive:market)[language].split(' ')
  if(expanded&&chapter==='hive'&&language==='en'){
    all.splice(8,0,'confirm','invitation','deadline')
    all.splice(19,0,'resilience','pronunciation','neighbourhood')
    all.push('accommodate','entrepreneurship','interpretation','sustainability')
  }
  const band=Math.floor(round/4)
  const bandWords=chapter==='hive'?all.slice(Math.floor(band*all.length/3),Math.floor((band+1)*all.length/3)):all
  const available=bandWords.filter(word=>!used.includes(word))
  const pool=available.length?available:all.filter(word=>!used.includes(word))
  const list=pool.length?pool:all
  return list[((seed??0)+round*7+offset)%list.length]
}
const names:Record<string,string>={}
;['a ay','b bee be','c cee see sea','d dee','e ee','f ef eff','g gee','h aitch haitch','i eye','j jay','k kay','l el ell','m em','n en','o oh','p pee pea','q cue queue','r ar are','s ess','t tee tea','u you','v vee','w double-u','x ex','y why','z zee zed'].forEach(group=>{const [letter,...aliases]=group.split(' ');[letter,...aliases].forEach(alias=>names[alias]=letter)})
export function segments(text:string,locale:string) {
  const normalized=text.normalize('NFC')
  if(typeof Intl.Segmenter==='function')return Array.from(new Intl.Segmenter(locale,{granularity:'grapheme'}).segment(normalized),item=>item.segment)
  return normalized.match(/\P{M}\p{M}*|\p{M}+/gu)??[]
}
export function unitTokens(text:string,language:Language) {
  const parts=text.toLowerCase().normalize('NFC').replace(/double\s+(?:you|u)/g,'double-u').split(/[\s,.;:।!?/–—-]+/u).filter(Boolean)
  if(language==='en')return text.toLowerCase().replace(/double\s+(?:you|u)/g,'double-u').split(/[\s,.;:!?/–—]+/u).flatMap(token=>token.split(token==='double-u'?/\u0000/:/-/)).filter(Boolean).map(token=>names[token]??token)
  return parts
}
export function matchesWord(answer:string,word:string) {
  const normalize=(value:string)=>value.normalize('NFC').toLocaleLowerCase().replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu,'')
  return normalize(answer)===normalize(word)
}
export type AlignedUnit={value:string; status:'correct'|'different'|'missing'|'extra'}
export function alignUnits(expected:string[],actual:string[]):AlignedUnit[] {
  const cost=Array.from({length:expected.length+1},(_,i)=>Array.from({length:actual.length+1},(_,j)=>i?j?0:i:j))
  for(let i=1;i<=expected.length;i++)for(let j=1;j<=actual.length;j++)cost[i][j]=Math.min(cost[i-1][j]+1,cost[i][j-1]+1,cost[i-1][j-1]+Number(expected[i-1]!==actual[j-1]))
  const result:AlignedUnit[]=[]
  let i=expected.length,j=actual.length
  while(i||j){
    if(i&&j&&expected[i-1]===actual[j-1]){result.push({value:actual[--j],status:'correct'});i--;continue}
    if(i&&cost[i][j]===cost[i-1][j]+1){result.push({value:'',status:'missing'});i--;continue}
    if(j&&cost[i][j]===cost[i][j-1]+1){result.push({value:actual[--j],status:'extra'});continue}
    result.push({value:actual[--j],status:'different'});i--
  }
  return result.reverse()
}
