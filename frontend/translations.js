/**
 * Multi-Language Translation System for AgriTech AI
 * Supports: English, Hindi, Tamil, Telugu, Kannada, Malayalam
 */

const translations = {
    en: {
        // Sidebar
        appName: "AgriTech AI",
        home: "Home",
        diseaseDetection: "Disease Detection",
        diseaseRisk: "Disease Risk Prediction",
        pestRisk: "Pest Risk Prediction",
        fertilizerRecommendation: "Fertilizer Recommendation",
        language: "Language",

        // Home Page
        welcomeTitle: "Welcome to AgriTech AI",
        welcomeDesc: "Your intelligent farming assistant powered by AI. Get personalized recommendations for disease detection and fertilizer management.",
        taglineMain: "Sustainable Farming Decision Support System",
        diseaseTitle: "Disease Detection",
        diseaseDesc: "Upload plant leaf images to detect diseases and get treatment recommendations using AI-powered analysis.",
        fertilizerTitle: "Fertilizer Recommendation",
        fertilizerDesc: "Get personalized fertilizer advice based on your crop type, soil conditions, and growth stage.",
        getStarted: "Get Started →",
        whyUse: "🌿 Why Use AgriTech AI?",
        aiPowered: "AI-powered disease detection",
        personalizedRec: "Personalized recommendations",
        organicOptions: "Organic solution options",
        easyUse: "Easy to use interface",
        supportedCrops: "📊 Supported Crops",
        andMore: "And more coming soon!",

        // Disease Detection Page
        uploadPlantImage: "Upload Plant Image",
        selectPlantLeaf: "Select a plant leaf image",
        browseImage: "Browse Image",
        detectDisease: "🔍 Detect Disease",
        uploadTagline: "Upload a plant leaf image to detect diseases",
        processing: "Processing…",

        // Disease Risk Prediction Page
        diseaseRiskTitle: "Disease Risk Prediction",
        diseaseRiskDesc: "Predict disease risk BEFORE symptoms appear using weather data",
        farmDetails: "Farm Details",
        locationMethod: "Location Method",
        useGps: "Use GPS Coordinates (Most Accurate)",
        useCityPincode: "Enter City/Pincode",
        latitude: "Latitude",
        longitude: "Longitude",
        useMyLocation: "📍 Use My Current Location",
        locationCityPincode: "Location (City or Pincode)",
        predictDiseaseRisk: "🔮 Predict Disease Risk",
        overallRiskAssessment: "Overall Risk Assessment",
        weatherConditions: "Current Weather Conditions",
        diseaseRisks: "Disease Risks",
        preventiveMeasures: "Preventive Measures",
        recommendedSprays: "Recommended Sprays",
        culturalPractices: "Cultural Practices",
        monitoringPoints: "Monitoring Points",
        recommendations: "Recommendations",

        // Pest Risk Prediction Page
        pestRiskTitle: "Pest Risk Prediction",
        pestRiskDesc: "Predict pest pressure BEFORE infestation using real-time weather data",
        farmInformation: "Farm Information",
        predictPestRisk: "🔍 Predict Pest Risk",
        overallPestRisk: "Overall Pest Risk Assessment",
        currentWeatherConditions: "Current Weather Conditions",
        specificPestRisks: "Specific Pest Risks",
        actionAlerts: "Action Alerts",
        riskScore: "Risk Score",
        riskFactors: "Risk Factors",
        damageSymptoms: "Damage Symptoms",
        temperature: "Temperature",
        humidity: "Humidity",
        conditions: "Conditions",
        analyzingPestRisk: "Analyzing pest risk...",

        // Fertilizer Page
        farmInfo: "🚜 Farm Information",
        selectCrop: "Select Crop",
        chooseCrop: "-- Choose Crop --",
        soilType: "Soil Type",
        selectSoilType: "-- Select Soil Type --",
        cultivatedArea: "Cultivated Area (acres)",
        growthStage: "Growth Stage",
        selectGrowthStage: "-- Select Growth Stage --",
        preferOrganic: "Prefer Organic Solutions",
        getFertilizerAdvice: "Get Fertilizer Advice",
        fertilizerRecTitle: "📋 Fertilizer Recommendation",
        fertilizerPlaceholder: "Your fertilizer recommendations will appear here after submitting farm information.",
        fertilizerTagline: "Get personalized fertilizer advice for your crops",

        // Common UI Elements
        loading: "Loading...",
        error: "Error",
        success: "Success",
        submit: "Submit",
        cancel: "Cancel",
        highRisk: "HIGH RISK",
        mediumRisk: "MEDIUM RISK",
        lowRisk: "LOW RISK",
        noData: "No data available",

        // Crops
        tomato: "Tomato",
        potato: "Potato",
        pepper: "Pepper",
        rice: "Rice",
        wheat: "Wheat",
        maize: "Maize",
        cotton: "Cotton",
        sugarcane: "Sugarcane",
        onion: "Onion",
        chilli: "Chilli",
        brinjal: "Brinjal (Eggplant)",
        groundnut: "Groundnut",
        cabbage: "Cabbage",

        // Soil Types
        loamy: "Loamy",
        sandy: "Sandy",
        clay: "Clay",
        clayLoam: "Clay Loam",
        sandyLoam: "Sandy Loam",
        blackCotton: "Black Cotton Soil",
        redSoil: "Red Soil",
        alluvial: "Alluvial Soil",

        // Growth Stages
        seedling: "Seedling",
        vegetative: "Vegetative",
        flowering: "Flowering",
        tillering: "Tillering",
        fruiting: "Fruiting/Pod Development",
        ripening: "Ripening/Maturation"
    },

    hi: {
        // Sidebar
        appName: "एग्रीटेक AI",
        home: "होम",
        diseaseDetection: "रोग पहचान",
        diseaseRisk: "रोग जोखिम भविष्यवाणी",
        pestRisk: "कीट जोखिम भविष्यवाणी",
        fertilizerRecommendation: "उर्वरक सिफारिश",
        language: "भाषा",

        // Home Page
        welcomeTitle: "एग्रीटेक AI में आपका स्वागत है",
        welcomeDesc: "AI द्वारा संचालित आपका बुद्धिमान कृषि सहायक। रोग पहचान और उर्वरक प्रबंधन के लिए व्यक्तिगत सिफारिशें प्राप्त करें।",
        taglineMain: "टिकाऊ खेती निर्णय समर्थन प्रणाली",
        diseaseTitle: "रोग पहचान",
        diseaseDesc: "AI-संचालित विश्लेषण का उपयोग करके रोगों का पता लगाने और उपचार की सिफारिशें प्राप्त करने के लिए पौधे की पत्ती की छवियां अपलोड करें।",
        fertilizerTitle: "उर्वरक सिफारिश",
        fertilizerDesc: "अपनी फसल के प्रकार, मिट्टी की स्थिति और विकास चरण के आधार पर व्यक्तिगत उर्वरक सलाह प्राप्त करें।",
        getStarted: "शुरू करें →",
        whyUse: "🌿 एग्रीटेक AI क्यों उपयोग करें?",
        aiPowered: "AI-संचालित रोग पहचान",
        personalizedRec: "व्यक्तिगत सिफारिशें",
        organicOptions: "जैविक समाधान विकल्प",
        easyUse: "उपयोग में आसान इंटरफ़ेस",
        supportedCrops: "📊 समर्थित फसलें",
        andMore: "और अधिक जल्द आ रहे हैं!",

        // Disease Detection Page
        uploadPlantImage: "पौधे की छवि अपलोड करें",
        selectPlantLeaf: "पौधे की पत्ती की छवि चुनें",
        browseImage: "छवि ब्राउज़ करें",
        detectDisease: "🔍 रोग पहचानें",
        uploadTagline: "रोगों का पता लगाने के लिए पौधे की पत्ती की छवि अपलोड करें",
        processing: "प्रक्रिया जारी है…",

        // Disease Risk Prediction Page
        diseaseRiskTitle: "रोग जोखिम भविष्यवाणी",
        diseaseRiskDesc: "मौसम डेटा का उपयोग करके लक्षण दिखाई देने से पहले रोग जोखिम की भविष्यवाणी करें",
        farmDetails: "खेत का विवरण",
        locationMethod: "स्थान विधि",
        useGps: "GPS निर्देशांक का उपयोग करें (सबसे सटीक)",
        useCityPincode: "शहर/पिनकोड दर्ज करें",
        latitude: "अक्षांश",
        longitude: "देशांतर",
        useMyLocation: "📍 मेरा वर्तमान स्थान उपयोग करें",
        locationCityPincode: "स्थान (शहर या पिनकोड)",
        predictDiseaseRisk: "🔮 रोग जोखिम की भविष्यवाणी करें",
        overallRiskAssessment: "समग्र जोखिम मूल्यांकन",
        weatherConditions: "वर्तमान मौसम की स्थिति",
        diseaseRisks: "रोग जोखिम",
        preventiveMeasures: "निवारक उपाय",
        recommendedSprays: "अनुशंसित स्प्रे",
        culturalPractices: "सांस्कृतिक प्रथाएं",
        monitoringPoints: "निगरानी बिंदु",
        recommendations: "सिफारिशें",

        // Pest Risk Prediction Page
        pestRiskTitle: "कीट जोखिम भविष्यवाणी",
        pestRiskDesc: "रीयल-टाइम मौसम डेटा का उपयोग करके संक्रमण से पहले कीट दबाव की भविष्यवाणी करें",
        farmInformation: "खेत की जानकारी",
        predictPestRisk: "🔍 कीट जोखिम की भविष्यवाणी करें",
        overallPestRisk: "समग्र कीट जोखिम मूल्यांकन",
        currentWeatherConditions: "वर्तमान मौसम की स्थिति",
        specificPestRisks: "विशिष्ट कीट जोखिम",
        actionAlerts: "कार्रवाई अलर्ट",
        riskScore: "जोखिम स्कोर",
        riskFactors: "जोखिम कारक",
        damageSymptoms: "नुकसान के लक्षण",
        temperature: "तापमान",
        humidity: "आर्द्रता",
        conditions: "स्थितियां",
        analyzingPestRisk: "कीट जोखिम का विश्लेषण...",

        // Fertilizer Page
        farmInfo: "🚜 खेत की जानकारी",
        selectCrop: "फसल चुनें",
        chooseCrop: "-- फसल चुनें --",
        soilType: "मिट्टी का प्रकार",
        selectSoilType: "-- मिट्टी का प्रकार चुनें --",
        cultivatedArea: "खेती का क्षेत्र (एकड़)",
        growthStage: "विकास चरण",
        selectGrowthStage: "-- विकास चरण चुनें --",
        preferOrganic: "जैविक समाधान पसंद करें",
        getFertilizerAdvice: "उर्वरक सलाह प्राप्त करें",
        fertilizerRecTitle: "📋 उर्वरक सिफारिश",
        fertilizerPlaceholder: "खेत की जानकारी जमा करने के बाद आपकी उर्वरक सिफारिशें यहां दिखाई देंगी।",
        fertilizerTagline: "अपनी फसलों के लिए व्यक्तिगत उर्वरक सलाह प्राप्त करें",

        // Common UI Elements
        loading: "लोड हो रहा है...",
        error: "त्रुटि",
        success: "सफलता",
        submit: "जमा करें",
        cancel: "रद्द करें",
        highRisk: "उच्च जोखिम",
        mediumRisk: "मध्यम जोखिम",
        lowRisk: "कम जोखिम",
        noData: "कोई डेटा उपलब्ध नहीं",

        // Crops
        tomato: "टमाटर",
        potato: "आलू",
        pepper: "शिमला मिर्च",
        rice: "चावल",
        wheat: "गेहूं",
        maize: "मक्का",
        cotton: "कपास",
        sugarcane: "गन्ना",
        onion: "प्याज",
        chilli: "मिर्च",
        brinjal: "बैंगन",
        groundnut: "मूंगफली",
        cabbage: "पत्ता गोभी",

        // Soil Types
        loamy: "दोमट",
        sandy: "रेतीली",
        clay: "चिकनी मिट्टी",
        clayLoam: "मृत्तिका दोमट",
        sandyLoam: "बलुई दोमट",
        blackCotton: "काली कपास मिट्टी",
        redSoil: "लाल मिट्टी",
        alluvial: "जलोढ़ मिट्टी",

        // Growth Stages
        seedling: "अंकुर",
        vegetative: "वानस्पतिक",
        flowering: "फूल",
        tillering: "कल्ले निकलना",
        fruiting: "फल/फली विकास",
        ripening: "पकना/परिपक्वता"
    },

    ta: {
        // Sidebar
        appName: "அக்ரிடெக் AI",
        home: "முகப்பு",
        diseaseDetection: "நோய் கண்டறிதல்",
        fertilizerRecommendation: "உர பரிந்துரை",
        language: "மொழி",

        // Home Page
        welcomeTitle: "அக்ரிடெக் AI க்கு வரவேற்கிறோம்",
        welcomeDesc: "AI ஆல் இயக்கப்படும் உங்கள் புத்திசாலி விவசாய உதவியாளர். நோய் கண்டறிதல் மற்றும் உர மேலாண்மைக்கான தனிப்பயனாக்கப்பட்ட பரிந்துரைகளைப் பெறுங்கள்.",
        taglineMain: "நிலையான விவசாய முடிவு ஆதரவு அமைப்பு",
        diseaseTitle: "நோய் கண்டறிதல்",
        diseaseDesc: "AI-இயக்கப்படும் பகுப்பாய்வைப் பயன்படுத்தி நோய்களைக் கண்டறிந்து சிகிச்சை பரிந்துரைகளைப் பெற தாவர இலை படங்களைப் பதிவேற்றவும்.",
        fertilizerTitle: "உர பரிந்துரை",
        fertilizerDesc: "உங்கள் பயிர் வகை, மண் நிலைகள் மற்றும் வளர்ச்சி நிலை ஆகியவற்றின் அடிப்படையில் தனிப்பயனாக்கப்பட்ட உர ஆலோசனையைப் பெறுங்கள்.",
        getStarted: "தொடங்கு →",
        whyUse: "🌿 அக்ரிடெக் AI ஐ ஏன் பயன்படுத்த வேண்டும்?",
        aiPowered: "AI-இயக்கப்படும் நோய் கண்டறிதல்",
        personalizedRec: "தனிப்பயனாக்கப்பட்ட பரிந்துரைகள்",
        organicOptions: "கரிம தீர்வு விருப்பங்கள்",
        easyUse: "பயன்படுத்த எளிதான இடைமுகம்",
        supportedCrops: "📊 ஆதரிக்கப்படும் பயிர்கள்",
        andMore: "மேலும் விரைவில் வருகிறது!",

        // Disease Detection Page
        uploadPlantImage: "தாவர படத்தைப் பதிவேற்றவும்",
        selectPlantLeaf: "தாவர இலை படத்தைத் தேர்ந்தெடுக்கவும்",
        browseImage: "படத்தைத் தேடுங்கள்",
        detectDisease: "🔍 நோயைக் கண்டறியவும்",
        uploadTagline: "நோய்களைக் கண்டறிய தாவர இலை படத்தைப் பதிவேற்றவும்",
        processing: "செயலாக்கம்…",

        // Fertilizer Page
        farmInfo: "🚜 பண்ணை தகவல்",
        selectCrop: "பயிரைத் தேர்ந்தெடுக்கவும்",
        chooseCrop: "-- பயிரைத் தேர்ந்தெடுக்கவும் --",
        soilType: "மண் வகை",
        selectSoilType: "-- மண் வகையைத் தேர்ந்தெடுக்கவும் --",
        cultivatedArea: "சாகுபடி பரப்பளவு (ஏக்கர்)",
        growthStage: "வளர்ச்சி நிலை",
        selectGrowthStage: "-- வளர்ச்சி நிலையைத் தேர்ந்தெடுக்கவும் --",
        preferOrganic: "கரிம தீர்வுகளை விரும்புங்கள்",
        getFertilizerAdvice: "உர ஆலோசனையைப் பெறுங்கள்",
        fertilizerRecTitle: "📋 உர பரிந்துரை",
        fertilizerPlaceholder: "பண்ணை தகவலைச் சமர்ப்பித்த பிறகு உங்கள் உர பரிந்துரைகள் இங்கே தோன்றும்.",
        fertilizerTagline: "உங்கள் பயிர்களுக்கான தனிப்பயனாக்கப்பட்ட உர ஆலோசனையைப் பெறுங்கள்",

        // Crops
        tomato: "தக்காளி",
        potato: "உருளைக்கிழங்கு",
        pepper: "மிளகு",
        rice: "அரிசி",
        wheat: "கோதுமை",
        maize: "சோளம்",
        cotton: "பருத்தி",
        sugarcane: "கரும்பு",
        onion: "வெங்காயம்",
        chilli: "மிளகாய்",

        // Soil Types
        loamy: "களிமண்",
        sandy: "மணல்",
        clay: "களி",
        clayLoam: "களிமண் கலவை",
        sandyLoam: "மணல் கலவை",
        blackCotton: "கருப்பு பருத்தி மண்",
        redSoil: "சிவப்பு மண்",

        // Growth Stages
        seedling: "நாற்று",
        vegetative: "தாவர",
        flowering: "பூக்கும்"
    },

    te: {
        // Sidebar
        appName: "అగ్రిటెక్ AI",
        home: "హోమ్",
        diseaseDetection: "వ్యాధి గుర్తింపు",
        fertilizerRecommendation: "ఎరువుల సిఫార్సు",
        language: "భాష",

        // Home Page
        welcomeTitle: "అగ్రిటెక్ AI కి స్వాగతం",
        welcomeDesc: "AI ద్వారా నడిచే మీ తెలివైన వ్యవసాయ సహాయకుడు. వ్యాధి గుర్తింపు మరియు ఎరువుల నిర్వహణ కోసం వ్యక్తిగతీకరించిన సిఫార్సులు పొందండి.",
        taglineMain: "స్థిరమైన వ్యవసాయ నిర్ణయ మద్దతు వ్యవస్థ",
        diseaseTitle: "వ్యాధి గుర్తింపు",
        diseaseDesc: "AI-ఆధారిత విశ్లేషణను ఉపయోగించి వ్యాధులను గుర్తించడానికి మరియు చికిత్స సిఫార్సులు పొందడానికి మొక్క ఆకు చిత్రాలను అప్‌లోడ్ చేయండి.",
        fertilizerTitle: "ఎరువుల సిఫార్సు",
        fertilizerDesc: "మీ పంట రకం, నేల పరిస్థితులు మరియు పెరుగుదల దశ ఆధారంగా వ్యక్తిగతీకరించిన ఎరువుల సలహా పొందండి.",
        getStarted: "ప్రారంభించండి →",
        whyUse: "🌿 అగ్రిటెక్ AI ఎందుకు ఉపయోగించాలి?",
        aiPowered: "AI-ఆధారిత వ్యాధి గుర్తింపు",
        personalizedRec: "వ్యక్తిగతీకరించిన సిఫార్సులు",
        organicOptions: "సేంద్రీయ పరిష్కార ఎంపికలు",
        easyUse: "ఉపయోగించడానికి సులభమైన ఇంటర్‌ఫేస్",
        supportedCrops: "📊 మద్దతు ఉన్న పంటలు",
        andMore: "మరిన్ని త్వరలో వస్తున్నాయి!",

        // Disease Detection Page
        uploadPlantImage: "మొక్క చిత్రాన్ని అప్‌లోడ్ చేయండి",
        selectPlantLeaf: "మొక్క ఆకు చిత్రాన్ని ఎంచుకోండి",
        browseImage: "చిత్రాన్ని బ్రౌజ్ చేయండి",
        detectDisease: "🔍 వ్యాధిని గుర్తించండి",
        uploadTagline: "వ్యాధులను గుర్తించడానికి మొక్క ఆకు చిత్రాన్ని అప్‌లోడ్ చేయండి",
        processing: "ప్రాసెసింగ్…",

        // Fertilizer Page
        farmInfo: "🚜 వ్యవసాయ సమాచారం",
        selectCrop: "పంటను ఎంచుకోండి",
        chooseCrop: "-- పంటను ఎంచుకోండి --",
        soilType: "నేల రకం",
        selectSoilType: "-- నేల రకాన్ని ఎంచుకోండి --",
        cultivatedArea: "సాగు విస్తీర్ణం (ఎకరాలు)",
        growthStage: "పెరుగుదల దశ",
        selectGrowthStage: "-- పెరుగుదల దశను ఎంచుకోండి --",
        preferOrganic: "సేంద్రీయ పరిష్కారాలను ఇష్టపడండి",
        getFertilizerAdvice: "ఎరువుల సలహా పొందండి",
        fertilizerRecTitle: "📋 ఎరువుల సిఫార్సు",
        fertilizerPlaceholder: "వ్యవసాయ సమాచారాన్ని సమర్పించిన తర్వాత మీ ఎరువుల సిఫార్సులు ఇక్కడ కనిపిస్తాయి.",
        fertilizerTagline: "మీ పంటల కోసం వ్యక్తిగతీకరించిన ఎరువుల సలహా పొందండి",

        // Crops
        tomato: "టమాటో",
        potato: "బంగాళాదుంప",
        pepper: "మిరియాలు",
        rice: "బియ్యం",
        wheat: "గోధుమ",
        maize: "మొక్కజొన్న",
        cotton: "పత్తి",
        sugarcane: "చెరకు",
        onion: "ఉల్లిపాయ",
        chilli: "మిరపకాయ",

        // Soil Types
        loamy: "గరిష్ట",
        sandy: "ఇసుక",
        clay: "బంక మట్టి",
        clayLoam: "మృత్తిక లోమ్",
        sandyLoam: "ఇసుక లోమ్",
        blackCotton: "నల్ల పత్తి నేల",
        redSoil: "ఎర్ర నేల",

        // Growth Stages
        seedling: "మొలక",
        vegetative: "వృక్ష",
        flowering: "పుష్పించే"
    },

    kn: {
        // Sidebar
        appName: "ಅಗ್ರಿಟೆಕ್ AI",
        home: "ಹೋಮ್",
        diseaseDetection: "ರೋಗ ಪತ್ತೆ",
        fertilizerRecommendation: "ಗೊಬ್ಬರ ಶಿಫಾರಸು",
        language: "ಭಾಷೆ",

        // Home Page
        welcomeTitle: "ಅಗ್ರಿಟೆಕ್ AI ಗೆ ಸ್ವಾಗತ",
        welcomeDesc: "AI ಆಧಾರಿತ ನಿಮ್ಮ ಬುದ್ಧಿವಂತ ಕೃಷಿ ಸಹಾಯಕ. ರೋಗ ಪತ್ತೆ ಮತ್ತು ಗೊಬ್ಬರ ನಿರ್ವಹಣೆಗಾಗಿ ವೈಯಕ್ತಿಕ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ.",
        taglineMain: "ಸುಸ್ಥಿರ ಕೃಷಿ ನಿರ್ಧಾರ ಬೆಂಬಲ ವ್ಯವಸ್ಥೆ",
        diseaseTitle: "ರೋಗ ಪತ್ತೆ",
        diseaseDesc: "AI-ಆಧಾರಿತ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಬಳಸಿ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ಚಿಕಿತ್ಸೆ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಲು ಸಸ್ಯ ಎಲೆ ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        fertilizerTitle: "ಗೊಬ್ಬರ ಶಿಫಾರಸು",
        fertilizerDesc: "ನಿಮ್ಮ ಬೆಳೆ ಪ್ರಕಾರ, ಮಣ್ಣಿನ ಪರಿಸ್ಥಿತಿಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತದ ಆಧಾರದ ಮೇಲೆ ವೈಯಕ್ತಿಕ ಗೊಬ್ಬರ ಸಲಹೆ ಪಡೆಯಿರಿ.",
        getStarted: "ಪ್ರಾರಂಭಿಸಿ →",
        whyUse: "🌿 ಅಗ್ರಿಟೆಕ್ AI ಅನ್ನು ಏಕೆ ಬಳಸಬೇಕು?",
        aiPowered: "AI-ಆಧಾರಿತ ರೋಗ ಪತ್ತೆ",
        personalizedRec: "ವೈಯಕ್ತಿಕ ಶಿಫಾರಸುಗಳು",
        organicOptions: "ಸಾವಯವ ಪರಿಹಾರ ಆಯ್ಕೆಗಳು",
        easyUse: "ಬಳಸಲು ಸುಲಭವಾದ ಇಂಟರ್ಫೇಸ್",
        supportedCrops: "📊 ಬೆಂಬಲಿತ ಬೆಳೆಗಳು",
        andMore: "ಇನ್ನಷ್ಟು ಶೀಘ್ರದಲ್ಲಿ ಬರುತ್ತಿದೆ!",

        // Disease Detection Page
        uploadPlantImage: "ಸಸ್ಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        selectPlantLeaf: "ಸಸ್ಯ ಎಲೆ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
        browseImage: "ಚಿತ್ರವನ್ನು ಬ್ರೌಸ್ ಮಾಡಿ",
        detectDisease: "🔍 ರೋಗವನ್ನು ಪತ್ತೆಹಚ್ಚಿ",
        uploadTagline: "ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಸ್ಯ ಎಲೆ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        processing: "ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ…",

        // Fertilizer Page
        farmInfo: "🚜 ಕೃಷಿ ಮಾಹಿತಿ",
        selectCrop: "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ",
        chooseCrop: "-- ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ --",
        soilType: "ಮಣ್ಣಿನ ಪ್ರಕಾರ",
        selectSoilType: "-- ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ --",
        cultivatedArea: "ಸಾಗುವಳಿ ಪ್ರದೇಶ (ಎಕರೆಗಳು)",
        growthStage: "ಬೆಳವಣಿಗೆಯ ಹಂತ",
        selectGrowthStage: "-- ಬೆಳವಣಿಗೆಯ ಹಂತವನ್ನು ಆಯ್ಕೆಮಾಡಿ --",
        preferOrganic: "ಸಾವಯವ ಪರಿಹಾರಗಳನ್ನು ಆದ್ಯತೆ ನೀಡಿ",
        getFertilizerAdvice: "ಗೊಬ್ಬರ ಸಲಹೆ ಪಡೆಯಿರಿ",
        fertilizerRecTitle: "📋 ಗೊಬ್ಬರ ಶಿಫಾರಸು",
        fertilizerPlaceholder: "ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ಸಲ್ಲಿಸಿದ ನಂತರ ನಿಮ್ಮ ಗೊಬ್ಬರ ಶಿಫಾರಸುಗಳು ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.",
        fertilizerTagline: "ನಿಮ್ಮ ಬೆಳೆಗಳಿಗೆ ವೈಯಕ್ತಿಕ ಗೊಬ್ಬರ ಸಲಹೆ ಪಡೆಯಿರಿ",

        // Crops
        tomato: "ಟೊಮೆಟೊ",
        potato: "ಆಲೂಗಡ್ಡೆ",
        pepper: "ಮೆಣಸು",
        rice: "ಅಕ್ಕಿ",
        wheat: "ಗೋಧಿ",
        maize: "ಮೆಕ್ಕೆ ಜೋಳ",
        cotton: "ಹತ್ತಿ",
        sugarcane: "ಕಬ್ಬು",
        onion: "ಈರುಳ್ಳಿ",
        chilli: "ಮೆಣಸಿನಕಾಯಿ",

        // Soil Types
        loamy: "ಗೋರಡು",
        sandy: "ಮರಳು",
        clay: "ಜೇಡಿ",
        clayLoam: "ಜೇಡಿ ಲೋಮ್",
        sandyLoam: "ಮರಳು ಲೋಮ್",
        blackCotton: "ಕಪ್ಪು ಹತ್ತಿ ಮಣ್ಣು",
        redSoil: "ಕೆಂಪು ಮಣ್ಣು",

        // Growth Stages
        seedling: "ಸಸಿ",
        vegetative: "ಸಸ್ಯಕ",
        flowering: "ಹೂಬಿಡುವ"
    },

    ml: {
        // Sidebar
        appName: "അഗ്രിടെക് AI",
        home: "ഹോം",
        diseaseDetection: "രോഗ കണ്ടെത്തൽ",
        fertilizerRecommendation: "വളം ശുപാർശ",
        language: "ഭാഷ",

        // Home Page
        welcomeTitle: "അഗ്രിടെക് AI ലേക്ക് സ്വാഗതം",
        welcomeDesc: "AI പ്രവർത്തിപ്പിക്കുന്ന നിങ്ങളുടെ ബുദ്ധിമാനായ കൃഷി സഹായി. രോഗ കണ്ടെത്തലിനും വളം മാനേജ്മെന്റിനും വ്യക്തിഗതമാക്കിയ ശുപാർശകൾ നേടുക.",
        taglineMain: "സുസ്ഥിര കൃഷി തീരുമാന പിന്തുണ സംവിധാനം",
        diseaseTitle: "രോഗ കണ്ടെത്തൽ",
        diseaseDesc: "AI-അധിഷ്ഠിത വിശകലനം ഉപയോഗിച്ച് രോഗങ്ങൾ കണ്ടെത്തുന്നതിനും ചികിത്സാ ശുപാർശകൾ ലഭിക്കുന്നതിനും സസ്യ ഇല ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക.",
        fertilizerTitle: "വളം ശുപാർശ",
        fertilizerDesc: "നിങ്ങളുടെ വിള തരം, മണ്ണ് അവസ്ഥകൾ, വളർച്ചാ ഘട്ടം എന്നിവയുടെ അടിസ്ഥാനത്തിൽ വ്യക്തിഗതമാക്കിയ വളം ഉപദേശം നേടുക.",
        getStarted: "ആരംഭിക്കുക →",
        whyUse: "🌿 എന്തുകൊണ്ട് അഗ്രിടെക് AI ഉപയോഗിക്കണം?",
        aiPowered: "AI-അധിഷ്ഠിത രോഗ കണ്ടെത്തൽ",
        personalizedRec: "വ്യക്തിഗതമാക്കിയ ശുപാർശകൾ",
        organicOptions: "ജൈവ പരിഹാര ഓപ്ഷനുകൾ",
        easyUse: "ഉപയോഗിക്കാൻ എളുപ്പമുള്ള ഇന്റർഫേസ്",
        supportedCrops: "📊 പിന്തുണയ്ക്കുന്ന വിളകൾ",
        andMore: "കൂടുതൽ ഉടൻ വരുന്നു!",

        // Disease Detection Page
        uploadPlantImage: "സസ്യ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക",
        selectPlantLeaf: "സസ്യ ഇല ചിത്രം തിരഞ്ഞെടുക്കുക",
        browseImage: "ചിത്രം ബ്രൗസ് ചെയ്യുക",
        detectDisease: "🔍 രോഗം കണ്ടെത്തുക",
        uploadTagline: "രോഗങ്ങൾ കണ്ടെത്താൻ സസ്യ ഇല ചിത്രം അപ്‌ലോഡ് ചെയ്യുക",
        processing: "പ്രോസസ്സിംഗ്…",

        // Fertilizer Page
        farmInfo: "🚜 കൃഷി വിവരങ്ങൾ",
        selectCrop: "വിള തിരഞ്ഞെടുക്കുക",
        chooseCrop: "-- വിള തിരഞ്ഞെടുക്കുക --",
        soilType: "മണ്ണ് തരം",
        selectSoilType: "-- മണ്ണ് തരം തിരഞ്ഞെടുക്കുക --",
        cultivatedArea: "കൃഷി ഭൂമി (ഏക്കർ)",
        growthStage: "വളർച്ചാ ഘട്ടം",
        selectGrowthStage: "-- വളർച്ചാ ഘട്ടം തിരഞ്ഞെടുക്കുക --",
        preferOrganic: "ജൈവ പരിഹാരങ്ങൾ മുൻഗണന",
        getFertilizerAdvice: "വളം ഉപദേശം നേടുക",
        fertilizerRecTitle: "📋 വളം ശുപാർശ",
        fertilizerPlaceholder: "കൃഷി വിവരങ്ങൾ സമർപ്പിച്ചതിന് ശേഷം നിങ്ങളുടെ വളം ശുപാർശകൾ ഇവിടെ ദൃശ്യമാകും.",
        fertilizerTagline: "നിങ്ങളുടെ വിളകൾക്കായി വ്യക്തിഗതമാക്കിയ വളം ഉപദേശം നേടുക",

        // Crops
        tomato: "തക്കാളി",
        potato: "ഉരുളക്കിഴങ്ങ്",
        pepper: "കുരുമുളക്",
        rice: "അരി",
        wheat: "ഗോതമ്പ്",
        maize: "ചോളം",
        cotton: "പരുത്തി",
        sugarcane: "കരിമ്പ്",
        onion: "ഉള്ളി",
        chilli: "മുളക്",

        // Soil Types
        loamy: "ചെളി",
        sandy: "മണൽ",
        clay: "കളിമണ്ണ്",
        clayLoam: "കളിമണ്ണ് ലോം",
        sandyLoam: "മണൽ ലോം",
        blackCotton: "കറുത്ത പരുത്തി മണ്ണ്",
        redSoil: "ചുവന്ന മണ്ണ്",

        // Growth Stages
        seedling: "തൈ",
        vegetative: "സസ്യ",
        flowering: "പൂവിടുന്ന"
    }
};

// Language names for display
const languageNames = {
    en: "English",
    hi: "हिंदी",
    ta: "தமிழ்",
    te: "తెలుగు",
    kn: "ಕನ್ನಡ",
    ml: "മലയാളം"
};

// Current language (default: English)
let currentLanguage = localStorage.getItem('agritech_language') || 'en';

/**
 * Get translation for a key
 * @param {string} key - Translation key
 * @returns {string} - Translated text
 */
function t(key) {
    return translations[currentLanguage]?.[key] || translations['en']?.[key] || key;
}

/**
 * Set the current language and save to localStorage
 * @param {string} lang - Language code (en, hi, ta, te, kn, ml)
 */
function setLanguage(lang) {
    if (translations[lang]) {
        currentLanguage = lang;
        localStorage.setItem('agritech_language', lang);
        updatePageTranslations();
    }
}

/**
 * Update all translatable elements on the page
 */
function updatePageTranslations() {
    // Update elements with data-translate attribute
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (element.tagName === 'INPUT' && element.type !== 'submit') {
            element.placeholder = t(key);
        } else if (element.tagName === 'OPTION') {
            element.textContent = t(key);
        } else {
            element.textContent = t(key);
        }
    });

    // Update language selector display
    const langDisplay = document.getElementById('currentLangDisplay');
    if (langDisplay) {
        langDisplay.textContent = languageNames[currentLanguage];
    }

    // Update document language attribute
    document.documentElement.lang = currentLanguage;
}

/**
 * Initialize language on page load
 */
function initializeLanguage() {
    updatePageTranslations();

    // Highlight current language in dropdown
    const langItems = document.querySelectorAll('.lang-option');
    langItems.forEach(item => {
        if (item.dataset.lang === currentLanguage) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', initializeLanguage);
