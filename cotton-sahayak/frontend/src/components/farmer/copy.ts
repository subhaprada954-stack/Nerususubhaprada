import type { LangCode } from '../../types'

export const KISAN_NUMBER = '1800-180-1551'

export interface FarmerCopy {
  repeat: string
  back: string
  callExpert: string
  homeCall: string
  homeSpeak: string
  homePhoto: string
  homeInstruction: string
  listening: string
  thinking: string
  speaking: string
  tapToSpeak: string
  photoTitle: string
  photoInstruction: string
  takePhoto: string
  analyzingPhoto: string
  callTitle: string
  callInstruction: string
  callLive: string
  endCall: string
  tapToAnswer: string
  pestBadge: string
  diseaseBadge: string
  stepOf: (curr: number, total: number) => string
  safetyTitle: string
  safetyInstruction: string
  safetyButton: string
  noDosageWarning: string
  unsureTitle: string
  unsureInstruction: string
  anotherPhoto: string
  next: string
  prev: string
  doneHome: string
}

export const COPY: Record<LangCode, FarmerCopy> = {
  en: {
    repeat: 'Repeat',
    back: 'Back',
    callExpert: 'Call Expert',
    homeCall: 'Call',
    homeSpeak: 'Speak',
    homePhoto: 'Photo',
    homeInstruction:
      'Welcome to Cotton Sahayak. Tap Call to talk by phone, Speak to answer questions, or Photo to show your cotton plant.',
    listening: 'Listening…',
    thinking: 'Thinking…',
    speaking: 'Speaking…',
    tapToSpeak: 'Tap to Speak',
    photoTitle: 'Show Plant Photo',
    photoInstruction: 'Take a clear photo of the sick leaf, stem, boll, or seedling in bright sunlight.',
    takePhoto: 'Take Photo',
    analyzingPhoto: 'Checking your photo…',
    callTitle: 'Phone Helpline',
    callInstruction: 'Phone call connected. Speak after the tone, or press the big buttons below.',
    callLive: 'Call Live',
    endCall: 'End Call',
    tapToAnswer: 'Tap Mic to Talk',
    pestBadge: 'Pest (Insect)',
    diseaseBadge: 'Disease',
    stepOf: (c, t) => `Step ${c} of ${t}`,
    safetyTitle: 'Safety Rules',
    safetyInstruction: 'Follow these safety pictures whenever an expert recommends a spray.',
    safetyButton: 'Safety Rules',
    noDosageWarning: 'Ask an Agriculture Officer before using any spray.',
    unsureTitle: 'Not sure yet',
    unsureInstruction: 'I am not sure yet. Please take another clear photo in sunlight, or call the Kisan Call Centre expert now.',
    anotherPhoto: 'Another Photo',
    next: 'Next',
    prev: 'Back',
    doneHome: 'Home',
  },
  hi: {
    repeat: 'दोहराएं',
    back: 'पीछे',
    callExpert: 'विशेषज्ञ कॉल',
    homeCall: 'कॉल',
    homeSpeak: 'बोलें',
    homePhoto: 'फोटो',
    homeInstruction:
      'कॉटन सहायक में आपका स्वागत है। फोन पर बात करने के लिए कॉल दबाएं, सवालों के लिए बोलें दबाएं, या पौधा दिखाने के लिए फोटो दबाएं।',
    listening: 'सुन रहा हूं…',
    thinking: 'सोच रहा हूं…',
    speaking: 'बोल रहा हूं…',
    tapToSpeak: 'बोलने के लिए दबाएं',
    photoTitle: 'पौधे की फोटो दिखाएं',
    photoInstruction: 'बीमार पत्ती, तने, टिंडे या छोटे पौधे की तेज धूप में साफ फोटो लें।',
    takePhoto: 'फोटो लें',
    analyzingPhoto: 'फोटो देख रहा हूं…',
    callTitle: 'फोन हेल्पलाइन',
    callInstruction: 'फोन जुड़ गया है। आवाज़ के बाद बोलें या नीचे बड़े बटन दबाएं।',
    callLive: 'कॉल चालू',
    endCall: 'कॉल काटें',
    tapToAnswer: 'बोलने के लिए माइक दबाएं',
    pestBadge: 'कीट (इंसेक्ट)',
    diseaseBadge: 'रोग',
    stepOf: (c, t) => `कदम ${c} / ${t}`,
    safetyTitle: 'सुरक्षा नियम',
    safetyInstruction: 'कृषि अधिकारी की सलाह से दवा छिड़कते समय ये सुरक्षा नियम मानें।',
    safetyButton: 'सुरक्षा नियम',
    noDosageWarning: 'कोई भी दवा डालने से पहले कृषि अधिकारी से पूछें।',
    unsureTitle: 'अभी पक्का नहीं',
    unsureInstruction: 'मुझे अभी पक्का नहीं पता। धूप में एक और साफ फोटो लें, या अभी किसान कॉल सेंटर विशेषज्ञ से बात करें।',
    anotherPhoto: 'एक और फोटो',
    next: 'आगे',
    prev: 'पीछे',
    doneHome: 'होम',
  },
  te: {
    repeat: 'మళ్ళీ వినండి',
    back: 'వెనుకకు',
    callExpert: 'నిపుణుడి కాల్',
    homeCall: 'కాల్',
    homeSpeak: 'మాట్లాడండి',
    homePhoto: 'ఫోటో',
    homeInstruction:
      'కాటన్ సహాయక్‌కు స్వాగతం. ఫోన్‌లో మాట్లాడటానికి కాల్ నొక్కండి, ప్రశ్నలకు మాట్లాడండి నొక్కండి, లేదా మొక్క చూపించడానికి ఫోటో నొక్కండి.',
    listening: 'వింటున్నాను…',
    thinking: 'ఆలోచిస్తున్నాను…',
    speaking: 'చెబుతున్నాను…',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
    photoTitle: 'మొక్క ఫోటో చూపించండి',
    photoInstruction: 'దెబ్బతిన్న ఆకు, కాండం, కాయ లేదా మొలకను ఎండలో స్పష్టంగా ఫోటో తీయండి.',
    takePhoto: 'ఫోటో తీయండి',
    analyzingPhoto: 'ఫోటో చూస్తున్నాను…',
    callTitle: 'ఫోన్ సహాయ కేంద్రం',
    callInstruction: 'కాల్ కలిసింది. శబ్దం తర్వాత మాట్లాడండి లేదా కింది పెద్ద బటన్లు నొక్కండి.',
    callLive: 'కాల్ జరుగుతోంది',
    endCall: 'కాల్ ముగించు',
    tapToAnswer: 'మాట్లాడటానికి మైక్ నొక్కండి',
    pestBadge: 'పురుగు (పెస్ట్)',
    diseaseBadge: 'తెగులు',
    stepOf: (c, t) => `దశ ${c} / ${t}`,
    safetyTitle: 'భద్రతా నియమాలు',
    safetyInstruction: 'నిపుణుడు సూచించిన మందు పిచికారీ చేసేటప్పుడు ఈ భద్రతా నియమాలు పాటించండి.',
    safetyButton: 'భద్రతా నియమాలు',
    noDosageWarning: 'ఏ మందైనా వాడే ముందు వ్యవసాయ అధికారిని అడగండి.',
    unsureTitle: 'ఖచ్చితంగా తెలియదు',
    unsureInstruction: 'నాకు ఇంకా ఖచ్చితంగా తెలియదు. ఎండలో మరో స్పష్టమైన ఫోటో తీయండి లేదా వెంటనే కిసాన్ కాల్ సెంటర్ నిపుణుడికి కాల్ చేయండి.',
    anotherPhoto: 'మరో ఫోటో',
    next: 'తర్వాత',
    prev: 'వెనుకకు',
    doneHome: 'హోమ్',
  },
}
