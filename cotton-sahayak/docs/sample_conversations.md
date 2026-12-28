# Cotton Sahayak — Three Sample Farmer Conversations (Demo Scripts)

These three scripts match the live flow in **Voice Call** and **Text Chat** and demonstrate all three languages, disease vs. pest labelling, optional photo upload, dosage safety suppression, and escalation to the **Kisan Call Centre (`1800-180-1551`)**.

---

## Demo 1 — Telugu (Viral Disease + High-Severity Escalation)

**Scenario:** A farmer in Telangana notices curled cotton leaves and whiteflies during the vegetative stage.

1. **Cotton Sahayak:** Namaste! Welcome to Cotton Sahayak. Please choose your language: Telugu, Hindi, or English. నమస్కారం! తెలుగు కోసం 1 చెప్పండి. नमस्ते! हिंदी के लिए 2 कहें।
2. **Farmer:** తెలుగు *(or press `1`)*
3. **Cotton Sahayak:** ధన్యవాదాలు. మీ పత్తి పంట ప్రస్తుతం ఏ దశలో ఉంది? ఉదాహరణకు: విత్తన/నాటు, మొలక, పెరుగుదల, పూత లేదా కాయ దశ.
4. **Farmer:** పెరుగుదల దశ
5. **Cotton Sahayak:** మొక్కలో ఏ భాగం దెబ్బతింది? విత్తనం, మొలక, ఆకు, కాండం, వేరు లేదా కాయ?
6. **Farmer:** ఆకు
7. **Cotton Sahayak:** దెబ్బతిన్న భాగంపై ఏమి కనిపిస్తుందో సులభంగా చెప్పండి — ఉదాహరణకు మచ్చలు, ఆకు ముడుత, వడలు, తెల్లని పొడి, కుళ్ళు లేదా చిన్న పురుగులు.
8. **Farmer:** ఆకు ముడుత మరియు ఈనెలు లావుగా ఉన్నాయి, ఆకు కింద తెల్లదోమ కనిపిస్తుంది
9. **Cotton Sahayak:** ఈ లక్షణాలను మీరు మొదటిసారి ఎప్పుడు గమనించారు?
10. **Farmer:** నాలుగు రోజుల క్రితం
11. **Cotton Sahayak:** సుమారు మీ పొలంలో ఎంత భాగం దెబ్బతింది — ఉదాహరణకు కొన్ని మొక్కలా, సుమారు 10 శాతమా, లేదా 30 శాతం కంటే ఎక్కువా?
12. **Farmer:** సుమారు 20 శాతం
13. **Cotton Sahayak:** గత వారం రోజులుగా వాతావరణం ఎలా ఉంది?
14. **Farmer:** ఎక్కువ ఎండ మరియు పొడిగా ఉంది
15. **Cotton Sahayak:** మీరు ఇటీవల ఏదైనా మందు పిచికారీ చేశారా లేదా ఎరువు వేశారా?
16. **Farmer:** లేదు
17. **Cotton Sahayak:** సాధ్యమైతే ఈ లింక్ ద్వారా స్పష్టమైన ఫోటో పంపండి: `http://localhost:5173/photo/<callId>`. ఫోటో పంపిన తర్వాత 'అయింది' అని చెప్పండి, లేదా 'స్కిప్' అని చెప్పండి.
18. **Farmer:** స్కిప్
19. **Cotton Sahayak (Diagnosis + Safety + Escalation):**
    - Likely **పత్తి ఆకు ముడుత తెగులు (Cotton leaf curl disease — తెగులు / disease)** — hedged confidence, never claims certainty.
    - Explains it is a viral disease (no spray cures already curled leaves), advises uprooting severely affected young plants and monitoring whiteflies with yellow sticky traps.
    - Suppresses unverified chemical dosages (`needs expert review`).
    - Reads the basic pesticide safety reminder in Telugu.
    - Escalates to the local Agriculture Officer and **Kisan Call Centre (`1800-180-1551`)** because CLCuD is a high-severity viral disease.

---

## Demo 2 — Hindi (Insect Pest Labelled as Pest + Wide-Spread Escalation)

**Scenario:** A farmer in Vidarbha opens a cotton boll and finds a pink caterpillar during late flowering/boll stage, with 40% field spread.

1. **Cotton Sahayak:** Greeting + language prompt.
2. **Farmer:** हिंदी *(or press `2`)*
3. **Cotton Sahayak:** आपकी कपास की फसल अभी किस अवस्था में है?
4. **Farmer:** टिंडा बनने की अवस्था (boll stage)
5. **Cotton Sahayak:** पौधे का कौन सा हिस्सा प्रभावित है? बीज, छोटा पौधा, पत्ती, तना, जड़, या टिंडा?
6. **Farmer:** टिंडा और फूल
7. **Cotton Sahayak:** प्रभावित हिस्से पर क्या दिखाई दे रहा है?
8. **Farmer:** फूल बंद हैं और टिंडे में छेद करके गुलाबी सुंडी बीज खा रही है
9. **Cotton Sahayak:** आपको ये लक्षण पहली बार कब दिखाई दिए?
10. **Farmer:** एक हफ्ते पहले
11. **Cotton Sahayak:** अंदाजन खेत का कितना हिस्सा प्रभावित है?
12. **Farmer:** 40 प्रतिशत खेत में
13. **Cotton Sahayak:** पिछले एक हफ्ते से मौसम कैसा रहा है?
14. **Farmer:** गर्म और नमी वाला मौसम
15. **Cotton Sahayak:** क्या आपने हाल ही में कोई दवा या खाद डाली है?
16. **Farmer:** कुछ नहीं
17. **Cotton Sahayak:** Offers photo upload link (`/photo/<callId>`).
18. **Farmer:** स्किप
19. **Cotton Sahayak (Diagnosis + Safety + Escalation):**
    - Identifies likely **गुलाबी सुंडी / पिंक बॉलवर्म (Pink bollworm — कीट / pest)**, explicitly clarifying it is an insect pest, not a fungal disease.
    - Recommends pheromone traps, checking 20 green bolls/rosette flowers, destroying fallen damaged bolls, and ETL-based IPM.
    - Suppresses unverified insecticide dosages (`needs expert review`).
    - Reads basic pesticide safety instructions in Hindi.
    - Escalates to Agriculture Officer & **Kisan Call Centre (`1800-180-1551`)** due to both high severity and > 30% field spread.

---

## Demo 3 — English (Fungal Disease + Optional Photo Upload Link)

**Scenario:** A farmer spots pale angular spots and white powdery coating on the undersides of lower leaves, uploads a photo via the web link, and receives updated visual + voice guidance.

1. **Cotton Sahayak:** Greeting + language prompt.
2. **Farmer:** English *(or press `3`)*
3. **Cotton Sahayak:** What stage is your cotton crop in right now?
4. **Farmer:** Flowering stage
5. **Cotton Sahayak:** Which part of the plant is affected? Seed, seedling, leaf, stem, root, or boll?
6. **Farmer:** Leaf
7. **Cotton Sahayak:** Please describe what you see on the affected part in simple words.
8. **Farmer:** White powdery coating on the underside of lower leaves, grey mildew
9. **Cotton Sahayak:** When did you first notice these symptoms?
10. **Farmer:** About 5 days ago
11. **Cotton Sahayak:** Roughly how much of your field is affected?
12. **Farmer:** Around 10 percent
13. **Cotton Sahayak:** How has the weather been over the past week?
14. **Farmer:** High humidity and morning dew
15. **Cotton Sahayak:** Have you sprayed any medicine or fertilizer recently?
16. **Farmer:** None
17. **Cotton Sahayak:** Please upload a clear photo using this link: `http://localhost:5173/photo/<callId>`. Say 'done' after uploading, or 'skip'.
18. **Farmer:** Clicks **Upload Photo**, selects `grey_mildew_leaf.png` (or any photo), and clicks **Upload & Analyze Photo**.
19. **Cotton Sahayak (Refined Diagnosis + Safety):**
    - Merges photo analysis with spoken intake → likely **Grey mildew / Dahiya disease (disease)** with hedged confidence percentage.
    - Gives immediate action (clear weeds, check lower canopy, moderate irrigation), cultural/biological management, and prevention steps solely from `knowledge_base.json`.
    - Shows **"Chemical dosage: needs expert review"** and does **not** quote unverified chemical names or dosages.
    - Reads the basic pesticide safety reminder aloud and logs the call, transcript, photo, confidence, and status in the Dashboard.
