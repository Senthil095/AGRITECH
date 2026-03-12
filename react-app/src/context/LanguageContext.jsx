import React, { createContext, useState, useContext } from 'react';

const translations = {
  en: {
    home: "Home",
    disease_detection: "Disease Detection",
    disease_risk: "Disease Risk Prediction",
    pest_risk: "Pest Risk Prediction",
    fertilizer: "Fertilizer Recommendation",
    language: "Language",
    
    // Home Page
    hero_title_1: "Nurture the future",
    hero_title_2: "of ",
    hero_title_3: "farming.",
    hero_subtitle: "AgriTech AI bridges the gap between traditional agriculture and modern machine learning, delivering predictive insights right to your fields.",
    explore_btn: "Explore Capabilities",
    intelligent_precision: "Intelligent precision.",
    intelligent_desc: "Upload images of symptomatic leaves, predict atmospheric risks, and optimize your soil nutrient balance in one unified platform.",
    get_started: "Get Started",
    predict_risk: "Predict Risk",

    // Disease Detection
    upload_title: "Leaf Specimen Upload",
    upload_desc: "Upload a high-resolution image of a symptomatic leaf. Our EfficientNetB4 AI model analyzes 38 disease classes across 14 crops with 97.66% accuracy.",
    dropzone_text: "Drag and drop your image here",
    dropzone_drop_text: "Drop your image here",
    dropzone_sub: "Supports JPG, PNG and HEIC up to 10MB.",
    browse_files: "Browse Files",
    analyze_btn: "Analyze Image",
    analyzing_btn: "Analyzing with AI...",
    
    // Feature descriptions
    feature_disease_desc: "Upload plant leaf images to detect diseases and get treatment recommendations using AI-powered analysis.",
    feature_disease_risk_desc: "Predict disease risk BEFORE symptoms appear using real-time weather data and crop analysis.",
    feature_pest_desc: "Predict pest pressure BEFORE infestation using weather patterns and soil analysis. Get preventive control measures.",
    feature_fert_desc: "Get personalized fertilizer advice based on your crop type, soil conditions, and growth stage.",
  },
  hi: {
    home: "होम",
    disease_detection: "रोग का पता लगाना",
    disease_risk: "रोग जोखिम की भविष्यवाणी",
    pest_risk: "कीट जोखिम की भविष्यवाणी",
    fertilizer: "उर्वरक अनुशंसा",
    language: "भाषा",

    hero_title_1: "भविष्य को संवारें",
    hero_title_2: "",
    hero_title_3: "खेती के।",
    hero_subtitle: "एग्रीटेक एआई पारंपरिक कृषि और आधुनिक मशीन लर्निंग के बीच की खाई को पाटने का काम करता है, जो आपके खेतों तक सटीक भविष्यवाणी पहुँचाता है।",
    explore_btn: "सुविधाएं खोजें",
    intelligent_precision: "बुद्धिमान सटीकता।",
    intelligent_desc: "रोगग्रस्त पत्तियों की छवियां अपलोड करें, वायुमंडलीय जोखिमों की भविष्यवाणी करें, और अपने मिट्टी के पोषक संतुलन को एक एकीकृत मंच में अनुकूलित करें।",
    get_started: "शुरू करें",
    predict_risk: "जोखिम का अनुमान लगाएं",

    upload_title: "पत्ती का नमूना अपलोड करें",
    upload_desc: "रोगग्रस्त पत्ती की उच्च-रिज़ॉल्यूशन वाली छवि अपलोड करें। हमारा AI मॉडल 97.66% सटीकता के साथ 14 फसलों में 38 रोग वर्गों का विश्लेषण करता है।",
    dropzone_text: "अपनी छवि यहाँ खींचें और छोड़ें",
    dropzone_drop_text: "अपनी छवि यहाँ छोड़ें",
    dropzone_sub: "JPG, PNG और HEIC 10MB तक समर्थित।",
    browse_files: "फ़ाइलें ब्राउज़ करें",
    analyze_btn: "छवि का विश्लेषण करें",
    analyzing_btn: "AI के साथ विश्लेषण किया जा रहा है...",

    feature_disease_desc: "रोगों का पता लगाने और AI-आधारित विश्लेषण का उपयोग करके उपचार की सिफारिशें प्राप्त करने के लिए पौधे के पत्ते की छवियां अपलोड करें।",
    feature_disease_risk_desc: "लक्षण दिखाई देने से पहले वास्तविक समय के मौसम डेटा और फसल विश्लेषण का उपयोग करके रोग के जोखिम की भविष्यवाणी करें।",
    feature_pest_desc: "संक्रमण से पहले मौसम के पैटर्न और मिट्टी के विश्लेषण का उपयोग करके कीट के दबाव की भविष्यवाणी करें।",
    feature_fert_desc: "अपनी फसल के प्रकार, मिट्टी की स्थिति और विकास के चरण के आधार पर व्यक्तिगत उर्वरक सलाह प्राप्त करें।",
  },
  ta: {
    home: "முகப்பு",
    disease_detection: "நோய் கண்டறிதல்",
    disease_risk: "நோய் ஆபத்து கணிப்பு",
    pest_risk: "பூச்சி ஆபத்து கணிப்பு",
    fertilizer: "உர பரிந்துரை",
    language: "மொழி",

    hero_title_1: "எதிர்காலத்தை வளர்க்கலாம்",
    hero_title_2: " ",
    hero_title_3: "விவசாயத்தின்.",
    hero_subtitle: "பாரம்பரிய விவசாயத்திற்கும் நவீன இயந்திர கற்றலுக்கும் இடையிலான இடைவெளியை AgriTech AI குறைத்து, உங்கள் வயல்களுக்கு முன்கணிப்பு நுண்ணறிவுகளை வழங்குகிறது.",
    explore_btn: "அம்சங்களை ஆராயுங்கள்",
    intelligent_precision: "அறிவார்ந்த துல்லியம்.",
    intelligent_desc: "பாதிக்கப்பட்ட இலைகளின் படங்களை பதிவேற்றவும், வளிமண்டல அபாயங்களை கணிக்கவும், மற்றும் ஒரு ஒருங்கிணைந்த தளத்தில் உங்கள் மணலின் ஊட்டச்சத்து சமநிலையை மேம்படுத்தவும்.",
    get_started: "தொடங்குங்கள்",
    predict_risk: "ஆபத்தை கணிக்க",

    upload_title: "இலை மாதிரி பதிவேற்றம்",
    upload_desc: "பாதிக்கப்பட்ட இலையின் உயர் தெளிவுத்திறன் படத்தை பதிவேற்றவும். எங்கள் AI மாடல் 97.66% துல்லியத்துடன் 14 பயிர்களில் 38 நோய் வகைகளை பகுப்பாய்வு செய்கிறது.",
    dropzone_text: "உங்கள் படத்தை இங்கே இழுத்து விடவும்",
    dropzone_drop_text: "உங்கள் படத்தை இங்கே விடவும்",
    dropzone_sub: "JPG, PNG மற்றும் HEIC 10MB வரை ஆதரிக்கப்படும்.",
    browse_files: "கோப்புகளை உலாவுக",
    analyze_btn: "படத்தை பகுப்பாய்வு செய்",
    analyzing_btn: "AI உடன் பகுப்பாய்வு செய்யப்படுகிறது...",

    feature_disease_desc: "நோய்களைக் கண்டறிந்து, AI-அடிப்படையிலான பகுப்பாய்வைப் பயன்படுத்தி சிகிச்சை பரிந்துரைகளைப் பெற தாவர இலைகளின் படங்களை பதிவேற்றவும்.",
    feature_disease_risk_desc: "உண்மையான நேர வானிலை தரவு மற்றும் பயிர் பகுப்பாய்வு ஆகியவற்றைப் பயன்படுத்தி அறிகுறிகள் தோன்றுவதற்கு முன்பே நோய் அபாயத்தை கணிக்கவும்.",
    feature_pest_desc: "வானிலை முறைகள் மற்றும் மண் பகுப்பாய்வு ஆகியவற்றைப் பயன்படுத்தி தொற்று ஏற்படுவதற்கு முன்பே பூச்சி அழுத்தத்தை கணிக்கவும்.",
    feature_fert_desc: "உங்கள் பயிர் வகை, மண்ணின் நிலைமைகள் மற்றும் வளர்ச்சி நிலைக்கு ஏற்ப தனிப்பயனாக்கப்பட்ட உர ஆலோசனையைப் பெறுங்கள்.",
  },
  te: {
    home: "హోమ్",
    disease_detection: "వ్యాధి నిర్ధారణ",
    disease_risk: "వ్యాధి ప్రమాద అంచనా",
    pest_risk: "తెగులు ప్రమాదం అంచనా",
    fertilizer: "ఎరువుల సిఫార్సు",
    language: "భాష",

    hero_title_1: "భవిష్యత్తును పెంచండి",
    hero_title_2: " ",
    hero_title_3: "వ్యవసాయం.",
    hero_subtitle: "AgriTech AI సంప్రదాయ వ్యవసాయం మరియు ఆధునిక యంత్ర అభ్యాసం మధ్య అంతరాన్ని తగ్గిస్తుంది, మీ పొలాలకు అంచనా అంతర్దృష్టులను అందిస్తుంది.",
    explore_btn: "ఫీచర్‌లను అన్వేషించండి",
    intelligent_precision: "తెలివైన ఖచ్చితత్వం.",
    intelligent_desc: "వ్యాధితో ఉన్న ఆకుల చిత్రాలను అప్‌లోడ్ చేయండి, వాతావరణ ప్రమాదాలను అంచనా వేయండి మరియు ఏకీకృత వేదికపై మీ నేల పోషక సమతుల్యతను ఆప్టిమైజ్ చేయండి.",
    get_started: "ప్రారంభించండి",
    predict_risk: "రిస్క్ అంచనా",

    upload_title: "ఆకు నమూనా అప్‌లోడ్",
    upload_desc: "వ్యాధితో ఉన్న ఆకు యొక్క అధిక-రిజల్యూషన్ చిత్రాన్ని అప్‌లోడ్ చేయండి. మా AI మోడల్ 97.66% ఖచ్చితత్వంతో 14 పంటలలో 38 వ్యాధి రకాలను విశ్లేషిస్తుంది.",
    dropzone_text: "మీ చిత్రాన్ని ఇక్కడ లాగి వదలండి",
    dropzone_drop_text: "మీ చిత్రాన్ని ఇక్కడ వదలండి",
    dropzone_sub: "JPG, PNG మరియు HEIC 10MB వరకు సపోర్ట్ చేస్తుంది.",
    browse_files: "ఫైళ్ళను బ్రౌజ్ చేయండి",
    analyze_btn: "చిత్రాన్ని విశ్లేషించండి",
    analyzing_btn: "AIతో విశ్లేషిస్తోంది...",

    feature_disease_desc: "వ్యాధులను గుర్తించడానికి మరియు AI విశ్లేషణను ఉపయోగించి చికిత్స సిఫార్సులను పొందడానికి మొక్కల ఆకుల చిత్రాలను అప్‌లోడ్ చేయండి.",
    feature_disease_risk_desc: "లక్షణాలు కనిపించక ముందే రియల్ టైమ్ వాతావరణ డేటా మరియు పంట విశ్లేషణను ఉపయోగించి వ్యాధి ప్రమాదాన్ని అంచనా వేయండి.",
    feature_pest_desc: "వాతావరణ నమూనాలు మరియు నేల విశ్లేషణను ఉపయోగించి తెగులు ముట్టడి కంటే ముందే తెగులు ఒత్తిడిని అంచనా వేయండి.",
    feature_fert_desc: "మీ పంట రకం, నేల పరిస్థితులు మరియు పెరుగుదల దశ ఆధారంగా అనుకూలీకరించిన ఎరువుల సలహాలను పొందండి.",
  },
  gu: {
    home: "હોમ",
    disease_detection: "રોગની શોધ",
    disease_risk: "રોગના જોખમની આગાહી",
    pest_risk: "જંતુના જોખમની આગાહી",
    fertilizer: "ખાતરની ભલામણ",
    language: "ભાષા",

    hero_title_1: "ભવિષ્યને પોષવું",
    hero_title_2: " ",
    hero_title_3: "ખેતીનું.",
    hero_subtitle: "AgriTech AI પરંપરાગત કૃષિ અને આધુનિક મશીન લર્નિંગ વચ્ચેના અંતરને દૂર કરે છે, જે તમારા ખેતરોમાં આગાહીની આંતરદૃષ્ટિ પહોંચાડે છે.",
    explore_btn: "ક્ષમતાઓનું અન્વેષણ કરો",
    intelligent_precision: "બુદ્ધિશાળી ચોકસાઈ.",
    intelligent_desc: "રોગગ્રસ્ત પાંદડાઓની છબીઓ અપલોડ કરો, વાતાવરણીય જોખમોની આગાહી કરો અને એકીકૃત પ્લેટફોર્મ પર તમારા જમીનના પોષક સંતુલનને ઑપ્ટિમાઇઝ કરો.",
    get_started: "શરૂ કરો",
    predict_risk: "જોખમની આગાહી કરો",

    upload_title: "પર્ણ નમૂના અપલોડ",
    upload_desc: "રોગગ્રસ્ત પાંદડાની ઉચ્ચ રિઝોલ્યુશનવાળી છબી અપલોડ કરો. અમારું AI મોડેલ 97.66% ચોકસાઈ સાથે 14 પાકોમાં 38 રોગ વર્ગોનું વિશ્લેષણ કરે છે.",
    dropzone_text: "તમારી છબી અહીં ખેંચો અને છોડો",
    dropzone_drop_text: "તમારી છબી અહીં છોડો",
    dropzone_sub: "JPG, PNG અને HEIC 10MB સુધી સપોર્ટેડ.",
    browse_files: "ફાઇલો બ્રાઉઝ કરો",
    analyze_btn: "છબીનું વિશ્લેષણ કરો",
    analyzing_btn: "AI સાથે વિશ્લેષણ કરી રહ્યું છે...",

    feature_disease_desc: "રોગો શોધવા અને AI-આધારિત વિશ્લેષણનો ઉપયોગ કરીને સારવારની ભલામણો મેળવવા માટે છોડના પાંદડાની છબીઓ અપલોડ કરો.",
    feature_disease_risk_desc: "લક્ષણો દેખાય તે પહેલાં રીઅલ-ટાઇમ હવામાન ડેટા અને પાક વિશ્લેષણનો ઉપયોગ કરીને રોગના જોખમની આગાહી કરો.",
    feature_pest_desc: "હવામાનની પેટર્ન અને જમીનના વિશ્લેષણનો ઉપયોગ કરીને ઉપદ્રવ પહેલાં જંતુના દબાણની આગાહી કરો.",
    feature_fert_desc: "તમારા પાકનો પ્રકાર, જમીનની સ્થિતિ અને વૃદ્ધિના તબક્કાના આધારે વ્યક્તિગત ખાતરની સલાહ મેળવો.",
  },
  pa: {
    home: "ਹੋਮ",
    disease_detection: "ਬਿਮਾਰੀ ਦੀ ਪਛਾਣ",
    disease_risk: "ਬਿਮਾਰੀ ਦੇ ਜੋਖਮ ਦੀ ਭਵਿੱਖਬਾਣੀ",
    pest_risk: "ਕੀੜੇ ਦੇ ਜੋਖਮ ਦੀ ਭਵਿੱਖਬਾਣੀ",
    fertilizer: "ਖਾਦ ਦੀ ਸਿਫਾਰਸ਼",
    language: "ਭਾਸ਼ਾ",

    hero_title_1: "ਭਵਿੱਖ ਨੂੰ ਪਾਲੋ",
    hero_title_2: " ",
    hero_title_3: "ਖੇਤੀਬਾੜੀ ਦਾ।",
    hero_subtitle: "AgriTech AI ਰਵਾਇਤੀ ਖੇਤੀਬਾੜੀ ਅਤੇ ਆਧੁਨਿਕ ਮਸ਼ੀਨ ਲਰਨਿੰਗ ਵਿਚਕਾਰ ਪਾੜੇ ਨੂੰ ਦੂਰ ਕਰਦਾ ਹੈ, ਜੋ ਤੁਹਾਡੇ ਖੇਤਾਂ ਵਿੱਚ ਭਵਿੱਖਬਾਣੀ ਦੀ ਸੂਝ ਪਹੁੰਚਾਉਂਦਾ ਹੈ।",
    explore_btn: "ਸਮਰੱਥਾਵਾਂ ਦੀ ਪੜਚੋਲ ਕਰੋ",
    intelligent_precision: "ਬੁੱਧੀਮਾਨ ਸ਼ੁੱਧਤਾ।",
    intelligent_desc: "ਬਿਮਾਰ ਪੱਤਿਆਂ ਦੀਆਂ ਤਸਵੀਰਾਂ ਅੱਪਲੋਡ ਕਰੋ, ਵਾਯੂਮੰਡਲ ਦੇ ਜੋਖਮਾਂ ਦੀ ਭਵਿੱਖਬਾਣੀ ਕਰੋ, ਅਤੇ ਇੱਕ ਏਕੀਕ੍ਰਿਤ ਪਲੇਟਫਾਰਮ 'ਤੇ ਆਪਣੇ ਮਿੱਟੀ ਦੇ ਪੌਸ਼ਟਿਕ ਸੰਤੁਲਨ ਨੂੰ ਅਨੁਕੂਲਿਤ ਕਰੋ।",
    get_started: "ਸ਼ੁਰੂ ਕਰੋ",
    predict_risk: "ਜੋਖਮ ਦਾ ਅਨੁਮਾਨ ਲਗਾਓ",

    upload_title: "ਪੱਤਾ ਨਮੂਨਾ ਅੱਪਲੋਡ",
    upload_desc: "ਬਿਮਾਰ ਪੱਤੇ ਦੀ ਉੱਚ-ਰੈਜ਼ੋਲਿਊਸ਼ਨ ਵਾਲੀ ਤਸਵੀਰ ਅੱਪਲੋਡ ਕਰੋ। ਸਾਡਾ AI ਮਾਡਲ 97.66% ਸ਼ੁੱਧਤਾ ਨਾਲ 14 ਫਸਲਾਂ ਵਿੱਚ 38 ਬਿਮਾਰੀ ਵਰਗਾਂ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰਦਾ ਹੈ।",
    dropzone_text: "ਆਪਣੀ ਤਸਵੀਰ ਇੱਥੇ ਖਿੱਚੋ ਅਤੇ ਛੱਡੋ",
    dropzone_drop_text: "ਆਪਣੀ ਤਸਵੀਰ ਇੱਥੇ ਛੱਡੋ",
    dropzone_sub: "JPG, PNG ਅਤੇ HEIC 10MB ਤੱਕ ਸਹਿਯੋਗੀ।",
    browse_files: "ਫਾਈਲਾਂ ਬ੍ਰਾਊਜ਼ ਕਰੋ",
    analyze_btn: "ਤਸਵੀਰ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ",
    analyzing_btn: "AI ਨਾਲ ਵਿਸ਼ਲੇਸ਼ਣ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ...",

    feature_disease_desc: "ਬਿਮਾਰੀਆਂ ਦਾ ਪਤਾ ਲਗਾਉਣ ਅਤੇ AI-ਆਧਾਰਿਤ ਵਿਸ਼ਲੇਸ਼ਣ ਦੀ ਵਰਤੋਂ ਕਰਕੇ ਇਲਾਜ ਦੀਆਂ ਸਿਫ਼ਾਰਸ਼ਾਂ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਪੌਦੇ ਦੇ ਪੱਤੇ ਦੀਆਂ ਤਸਵੀਰਾਂ ਅੱਪਲੋਡ ਕਰੋ।",
    feature_disease_risk_desc: "ਲੱਛਣ ਦਿਖਾਈ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ ਰੀਅਲ-ਟਾਈਮ ਮੌਸਮ ਡੇਟਾ ਅਤੇ ਫਸਲ ਵਿਸ਼ਲੇਸ਼ਣ ਦੀ ਵਰਤੋਂ ਕਰਦੇ ਹੋਏ ਬਿਮਾਰੀ ਦੇ ਜੋਖਮ ਦੀ ਭਵਿੱਖਬਾਣੀ ਕਰੋ।",
    feature_pest_desc: "ਮੌਸਮ ਦੇ ਪੈਟਰਨਾਂ ਅਤੇ ਮਿੱਟੀ ਦੇ ਵਿਸ਼ਲੇਸ਼ਣ ਦੀ ਵਰਤੋਂ ਕਰਦੇ ਹੋਏ ਕੀੜੇ ਦੇ ਦਬਾਅ ਦੀ ਭਵਿੱਖਬਾਣੀ ਕਰੋ।",
    feature_fert_desc: "ਆਪਣੀ ਫਸਲ ਦੀ ਕਿਸਮ, ਮਿੱਟੀ ਦੀਆਂ ਸਥਿਤੀਆਂ ਅਤੇ ਵਿਕਾਸ ਦੇ ਪੜਾਅ ਦੇ ਆਧਾਰ 'ਤੇ ਵਿਅਕਤੀਗਤ ਖਾਦ ਦੀ ਸਲਾਹ ਪ੍ਰਾਪਤ ਕਰੋ。",
  }
};

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  // Sync with window so api.js can read it without React Context dependency
  React.useEffect(() => {
    window.appLanguage = language;
  }, [language]);

  const t = (key) => {
    if (!key) return key;
    // Try direct string key first, then short key, then return key itself (English fallback)
    const lang = translations[language] || {};
    const en = translations['en'] || {};
    return lang[key] ?? en[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
