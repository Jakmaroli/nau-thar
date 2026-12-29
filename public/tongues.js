// The ten Indian languages you can choose from, and English. Everyone in the pyramid speaks the one you pick on the first page.
// Each language holds, in this order, the coach's tips, the answers to excuses, two short lines and the numbers one to twenty.
export const TIPS = {
  lean: 'Chest up!', shallow: 'A bit lower!', caving: 'Knees out!', half: 'Arms all the way up!', short: 'Bend your knee more!',
  tip: 'Chest up, look ahead!', narrow: 'Take a longer step!', high: 'Closer to the floor!', sag: 'Hips up!', pike: 'Hips down!',
  nofloor: 'Feet back!', side: 'Turn side on to the camera!', bend: 'Both hands up!', feet: 'Feet wider!',
};
export const KINDS = {
  family: 'Family is calling? Listen to them first!', water: "Drink some water, we're standing here.", animal: 'An animal? In the house? Go and look!', cow: 'A cow? Inside? Go and look!',
  exam: "You have an exam, and you're here?", food: 'Food first! Come back soon.', chai: "Don't let your tea go cold!", other: 'Never heard that one before!', lazy: 'Tired? Everyone is standing on me!',
  again: 'That excuse is old now!', before: 'You said the same thing last time!', none: "You can't even make an excuse?", shaky: 'Fine, but only for a moment!',
};
// Bhima's shouts in each language: two to hurry you, then two to cheer. The second row is the caption in Latin letters.
export const CHEERS = {
  hi: ['जल्दी करो! मेरा कंधा गया!|इंसान हूँ मैं, दीवार नहीं!|एकदम मस्त!|शाबाश! ऐसे ही!',
    'Jaldi karo! Mera kandha gaya!|Insaan hoon main, deewar nahi!|Ekdum mast!|Shabaash! Aise hi!'],
  bn: ['তাড়াতাড়ি! আমার কাঁধ গেল!|আমি মানুষ, দেওয়াল নই!|দারুণ!|সাবাশ! ঠিক এইভাবে!',
    'Taratari! Amar kaandh gelo!|Ami manush, deoyal noi!|Darun!|Shabash! Thik eibhabe!'],
  mr: ['अरे लवकर! माझा खांदा गेला!|मी भिंत नाही, माणूस आहे!|एकदम मस्त!|शाब्बास! असंच!',
    'Are lavkar! Majha khanda gela!|Mi bhint nahi, maanus aahe!|Ekdum mast!|Shabbaas! Asach!'],
  gu: ['જલદી કરો! મારો ખભો ગયો!|હું માણસ છું, દીવાલ નથી!|એકદમ મસ્ત!|શાબાશ! આમ જ!',
    'Jaldi karo! Maaro khabho gayo!|Hu maanas chhu, deewal nathi!|Ekdum mast!|Shabaash! Aam ja!'],
  pa: ['ਛੇਤੀ ਕਰੋ! ਮੇਰਾ ਮੋਢਾ ਗਿਆ!|ਮੈਂ ਬੰਦਾ ਹਾਂ, ਕੰਧ ਨਹੀਂ!|ਬਹੁਤ ਵਧੀਆ!|ਸ਼ਾਬਾਸ਼! ਇਸੇ ਤਰ੍ਹਾਂ!',
    'Chheti karo! Mera modha gaya!|Main banda haan, kandh nahi!|Bahut vadhiya!|Shabaash! Ise tarhaan!'],
  ta: ['சீக்கிரம்! என் தோள் போச்சு!|நான் மனுஷன், சுவர் இல்ல!|அருமை!|சபாஷ்! இப்படித்தான்!',
    'Seekiram! En thol pochu!|Naan manushan, suvar illa!|Arumai!|Sabaash! Ippadithaan!'],
  te: ['త్వరగా! నా భుజం పోయింది!|నేను మనిషిని, గోడని కాదు!|అద్భుతం!|శభాష్! అలాగే చేయండి!',
    'Tvaraga! Naa bhujam poyindi!|Nenu manishini, godani kaadu!|Adbhutam!|Shabhaash! Alaage cheyandi!'],
  kn: ['ಬೇಗ! ನನ್ನ ಭುಜ ಹೋಯ್ತು!|ನಾನು ಮನುಷ್ಯ, ಗೋಡೆ ಅಲ್ಲ!|ಅದ್ಭುತ!|ಶಭಾಷ್! ಹೀಗೇ ಮಾಡಿ!',
    'Bega! Nanna bhuja hoytu!|Naanu manushya, gode alla!|Adbhuta!|Shabhaash! Heege maadi!'],
  ml: ['വേഗം! എന്റെ തോൾ പോയി!|ഞാൻ മനുഷ്യനാണ്, മതിലല്ല!|അടിപൊളി!|കൊള്ളാം! ഇങ്ങനെ തന്നെ!',
    'Vegam! Ente thol poyi!|Njaan manushyanaanu, mathilalla!|Adipoli!|Kollaam! Ingane thanne!'],
  od: ['ଶୀଘ୍ର କର! ମୋ କାନ୍ଧ ଗଲା!|ମୁଁ ମଣିଷ, କାନ୍ଥ ନୁହେଁ!|ବହୁତ ବଢ଼ିଆ!|ସାବାସ୍! ଏମିତି କର!',
    'Shighra kara! Mo kandha gala!|Mu manisha, kantha nuhe!|Bahut badhia!|Sabaas! Emiti kara!'],
  en: ["Hurry! There goes my shoulder!|I'm a man, not a wall!|Superb!|Bravo! Just like that!", "Hurry! There goes my shoulder!|I'm a man, not a wall!|Superb!|Bravo! Just like that!"],
};
const T = (code, name, script, tips, replies, hurt, hmm, numbers) => ({ code, name, script, tips: tips?.split('|'), replies: replies?.split('|'), hurt, hmm, numbers: numbers.split(' ') });
export const TONGUES = {
  // Hindi, Kannada and Tamil have longer lines with their captions in lines.js.
  hi: T('hi-IN', 'Hindi', 'Devanagari', null, null, 'रुको! आराम करो, खेल बाद में।', 'हम्म... अच्छा?',
    'एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस'),
  bn: T('bn-IN', 'Bengali', 'Bengali script',
    'বুক সোজা!|আরও নিচে!|হাঁটু বাইরে!|হাত পুরো উপরে!|হাঁটু আরও ভাঁজ করো!|বুক তোলো, সামনে তাকাও!|বড় পা ফেলো!|মেঝের আরও কাছে!|কোমর তোলো!|কোমর নামাও!|পা পেছনে!|ক্যামেরার দিকে পাশ ফিরে দাঁড়াও!|দুই হাত উপরে!|পা আরও ফাঁক!',
    'বাড়ির লোক ডাকছে? আগে তাদের কথা শোনো!|জল খেয়ে নাও, আমরা দাঁড়িয়ে আছি।|জন্তু? ঘরের ভেতরে? যাও, দেখো!|গরু? ঘরের ভেতরে? যাও, দেখো!|পরীক্ষা আছে, আর তুমি এখানে?|আগে খাওয়া! তাড়াতাড়ি এসো।|চা ঠান্ডা হতে দিও না!|এটা তো প্রথমবার শুনলাম!|ক্লান্ত? আমার উপরে সবাই দাঁড়িয়ে!|এই অজুহাত পুরোনো হয়ে গেছে!|আগের বারও এটাই বলেছিলে!|অজুহাতও দিতে পারো না?|ঠিক আছে, একটুখানি!',
    'থামো! বিশ্রাম নাও, খেলা পরে।', 'হুম... তাই নাকি?',
    'এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ কুড়ি'),
  mr: T('mr-IN', 'Marathi', 'Devanagari',
    'छाती वर!|अजून खाली!|गुडघे बाहेर!|हात पूर्ण वर!|गुडघा अजून वाकवा!|छाती वर, समोर बघा!|लांब पाऊल टाका!|जमिनीच्या अजून जवळ!|कंबर वर!|कंबर खाली!|पाय मागे!|कॅमेऱ्याकडे बाजूने उभे राहा!|दोन्ही हात वर!|पाय अजून रुंद!',
    'घरचे बोलावतायत? आधी त्यांचं ऐका!|पाणी प्या, आम्ही उभे आहोत.|प्राणी? घरात? जा, बघा!|गाय? घरात? जा, बघा!|परीक्षा आहे आणि तुम्ही इथे?|आधी जेवण! लवकर या.|चहा थंड होऊ देऊ नका!|हे तर पहिल्यांदाच ऐकलं!|थकलात? माझ्यावर सगळे उभे आहेत!|हे कारण जुनं झालं!|मागच्या वेळीही हेच सांगितलं!|कारणही देता येत नाही?|ठीक आहे, थोडाच वेळ!',
    'थांबा! आराम करा, खेळ नंतर.', 'हं... असं का?',
    'एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस'),
  gu: T('gu-IN', 'Gujarati', 'Gujarati script',
    'છાતી ઉપર!|હજી નીચે!|ઘૂંટણ બહાર!|હાથ પૂરા ઉપર!|ઘૂંટણ વધારે વાળો!|છાતી ઉપર, સામે જુઓ!|લાંબું પગલું ભરો!|જમીનની વધુ નજીક!|કમર ઉપર!|કમર નીચે!|પગ પાછળ!|કેમેરા તરફ બાજુથી ઊભા રહો!|બંને હાથ ઉપર!|પગ વધુ પહોળા!',
    'ઘરના બોલાવે છે? પહેલાં એમનું સાંભળો!|પાણી પી લો, અમે ઊભા છીએ.|જાનવર? ઘરમાં? જાઓ, જુઓ!|ગાય? ઘરમાં? જાઓ, જુઓ!|પરીક્ષા છે અને તમે અહીં?|પહેલાં જમવાનું! જલદી આવજો.|ચા ઠંડી ન થવા દો!|આ તો પહેલી વાર સાંભળ્યું!|થાકી ગયા? મારી ઉપર બધા ઊભા છે!|આ બહાનું જૂનું થઈ ગયું!|ગયા વખતે પણ આ જ કહ્યું હતું!|બહાનું પણ નથી આવડતું?|સારું, થોડી જ વાર!',
    'રોકાઓ! આરામ કરો, રમત પછી.', 'હમ્મ... એવું?',
    'એક બે ત્રણ ચાર પાંચ છ સાત આઠ નવ દસ અગિયાર બાર તેર ચૌદ પંદર સોળ સત્તર અઢાર ઓગણીસ વીસ'),
  pa: T('pa-IN', 'Punjabi', 'Gurmukhi',
    'ਛਾਤੀ ਉੱਪਰ!|ਹੋਰ ਹੇਠਾਂ!|ਗੋਡੇ ਬਾਹਰ!|ਹੱਥ ਪੂਰੇ ਉੱਪਰ!|ਗੋਡਾ ਹੋਰ ਮੋੜੋ!|ਛਾਤੀ ਉੱਪਰ, ਸਾਹਮਣੇ ਦੇਖੋ!|ਲੰਮਾ ਕਦਮ ਲਓ!|ਜ਼ਮੀਨ ਦੇ ਹੋਰ ਨੇੜੇ!|ਲੱਕ ਉੱਪਰ!|ਲੱਕ ਹੇਠਾਂ!|ਪੈਰ ਪਿੱਛੇ!|ਕੈਮਰੇ ਵੱਲ ਪਾਸੇ ਤੋਂ ਖੜ੍ਹੋ!|ਦੋਵੇਂ ਹੱਥ ਉੱਪਰ!|ਪੈਰ ਹੋਰ ਚੌੜੇ!',
    'ਘਰ ਵਾਲੇ ਬੁਲਾ ਰਹੇ ਨੇ? ਪਹਿਲਾਂ ਉਹਨਾਂ ਦੀ ਸੁਣੋ!|ਪਾਣੀ ਪੀ ਲਓ, ਅਸੀਂ ਖੜ੍ਹੇ ਹਾਂ।|ਜਾਨਵਰ? ਘਰ ਵਿੱਚ? ਜਾਓ, ਦੇਖੋ!|ਗਾਂ? ਅੰਦਰ? ਜਾਓ, ਦੇਖੋ!|ਪੇਪਰ ਹੈ ਤੇ ਤੁਸੀਂ ਇੱਥੇ ਹੋ?|ਪਹਿਲਾਂ ਰੋਟੀ! ਛੇਤੀ ਆਇਓ।|ਚਾਹ ਠੰਢੀ ਨਾ ਹੋਣ ਦਿਓ!|ਇਹ ਤਾਂ ਪਹਿਲੀ ਵਾਰ ਸੁਣਿਆ!|ਥੱਕ ਗਏ? ਮੇਰੇ ਉੱਤੇ ਸਾਰੇ ਖੜ੍ਹੇ ਨੇ!|ਇਹ ਬਹਾਨਾ ਪੁਰਾਣਾ ਹੋ ਗਿਆ!|ਪਿਛਲੀ ਵਾਰ ਵੀ ਇਹੀ ਕਿਹਾ ਸੀ!|ਬਹਾਨਾ ਵੀ ਨਹੀਂ ਆਉਂਦਾ?|ਠੀਕ ਹੈ, ਬਸ ਥੋੜ੍ਹੀ ਦੇਰ!',
    'ਰੁਕੋ! ਆਰਾਮ ਕਰੋ, ਖੇਡ ਬਾਅਦ ਵਿੱਚ।', 'ਹੂੰ... ਅੱਛਾ?',
    'ਇੱਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ ਛੇ ਸੱਤ ਅੱਠ ਨੌਂ ਦਸ ਗਿਆਰਾਂ ਬਾਰਾਂ ਤੇਰਾਂ ਚੌਦਾਂ ਪੰਦਰਾਂ ਸੋਲਾਂ ਸਤਾਰਾਂ ਅਠਾਰਾਂ ਉੱਨੀ ਵੀਹ'),
  ta: T('ta-IN', 'Tamil', 'Tamil script',
    'நெஞ்சு மேல!|இன்னும் கீழ!|முட்டி வெளிய!|கை முழுசா மேல!|முட்டிய இன்னும் மடக்குங்க!|நெஞ்சு மேல, நேரா பாருங்க!|பெரிய அடி வைங்க!|தரைக்கு இன்னும் கிட்ட!|இடுப்பு மேல!|இடுப்பு கீழ!|கால் பின்னாடி!|கேமராவுக்கு பக்கவாட்டுல நில்லுங்க!|ரெண்டு கையும் மேல!|கால் இன்னும் அகலமா!', null,
    'நில்லுங்க! ஓய்வெடுங்க, விளையாட்டு அப்புறம்.', 'ம்ம்... அப்படியா?',
    'ஒன்னு ரெண்டு மூணு நாலு அஞ்சு ஆறு ஏழு எட்டு ஒம்பது பத்து பதினொன்னு பன்னெண்டு பதிமூணு பதினாலு பதினஞ்சு பதினாறு பதினேழு பதினெட்டு பத்தொம்பது இருபது'),
  te: T('te-IN', 'Telugu', 'Telugu script',
    'ఛాతీ పైకి!|ఇంకా కిందికి!|మోకాళ్ళు బయటికి!|చేతులు పూర్తిగా పైకి!|మోకాలు ఇంకా వంచండి!|ఛాతీ పైకి, ముందుకు చూడండి!|పెద్ద అడుగు వేయండి!|నేలకి ఇంకా దగ్గరగా!|నడుము పైకి!|నడుము కిందికి!|కాళ్ళు వెనక్కి!|కెమెరాకి పక్కగా తిరగండి!|రెండు చేతులూ పైకి!|కాళ్ళు ఇంకా దూరంగా!',
    'ఇంట్లో వాళ్ళు పిలుస్తున్నారా? ముందు వాళ్ళ మాట వినండి!|నీళ్ళు తాగండి, మేము నిలబడతాం.|జంతువా? ఇంట్లోనా? వెళ్ళి చూడండి!|ఆవా? లోపలా? వెళ్ళి చూడండి!|పరీక్ష ఉంది, మీరు ఇక్కడ ఉన్నారా?|ముందు భోజనం! త్వరగా రండి.|టీ చల్లారనివ్వకండి!|ఇది మొదటిసారి వింటున్నా!|అలసిపోయారా? అందరూ నా మీద నిలబడ్డారు!|ఈ సాకు పాతదైపోయింది!|పోయినసారి కూడా ఇదే చెప్పారు!|సాకు చెప్పడం కూడా రాదా?|సరే, కొంచెం సేపే!',
    'ఆగండి! విశ్రాంతి తీసుకోండి, ఆట తర్వాత.', 'హ్మ్... అవునా?',
    'ఒకటి రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది పది పదకొండు పన్నెండు పదమూడు పద్నాలుగు పదిహేను పదహారు పదిహేడు పద్దెనిమిది పంతొమ్మిది ఇరవై'),
  kn: T('kn-IN', 'Kannada', 'Kannada script',
    'ಎದೆ ಮೇಲಕ್ಕೆ!|ಇನ್ನೂ ಕೆಳಗೆ!|ಮಂಡಿ ಹೊರಗೆ!|ಕೈ ಪೂರ್ತಿ ಮೇಲಕ್ಕೆ!|ಮಂಡಿ ಇನ್ನೂ ಬಗ್ಗಿಸಿ!|ಎದೆ ಮೇಲಕ್ಕೆ, ಮುಂದೆ ನೋಡಿ!|ದೊಡ್ಡ ಹೆಜ್ಜೆ ಇಡಿ!|ನೆಲಕ್ಕೆ ಇನ್ನೂ ಹತ್ತಿರ!|ಸೊಂಟ ಮೇಲಕ್ಕೆ!|ಸೊಂಟ ಕೆಳಗೆ!|ಕಾಲು ಹಿಂದಕ್ಕೆ!|ಕ್ಯಾಮೆರಾಗೆ ಪಕ್ಕಕ್ಕೆ ತಿರುಗಿ!|ಎರಡೂ ಕೈ ಮೇಲಕ್ಕೆ!|ಕಾಲು ಇನ್ನೂ ಅಗಲ!', null,
    'ನಿಲ್ಲಿ! ವಿಶ್ರಾಂತಿ ತಗೊಳ್ಳಿ, ಆಟ ಆಮೇಲೆ.', 'ಹ್ಮ್... ಹೌದಾ?',
    'ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು ಹನ್ನೊಂದು ಹನ್ನೆರಡು ಹದಿಮೂರು ಹದಿನಾಲ್ಕು ಹದಿನೈದು ಹದಿನಾರು ಹದಿನೇಳು ಹದಿನೆಂಟು ಹತ್ತೊಂಬತ್ತು ಇಪ್ಪತ್ತು'),
  ml: T('ml-IN', 'Malayalam', 'Malayalam script',
    'നെഞ്ച് ഉയർത്തൂ!|കുറച്ചുകൂടി താഴേക്ക്!|മുട്ട് പുറത്തേക്ക്!|കൈകൾ മുഴുവൻ മുകളിലേക്ക്!|മുട്ട് കുറച്ചുകൂടി മടക്കൂ!|നെഞ്ച് ഉയർത്തി മുന്നോട്ട് നോക്കൂ!|വലിയ ചുവട് വയ്ക്കൂ!|നിലത്തോട് കുറച്ചുകൂടി അടുക്കൂ!|അരക്കെട്ട് ഉയർത്തൂ!|അരക്കെട്ട് താഴ്ത്തൂ!|കാലുകൾ പിന്നിലേക്ക്!|ക്യാമറയ്ക്ക് വശം തിരിഞ്ഞു നിൽക്കൂ!|രണ്ടു കൈയും മുകളിലേക്ക്!|കാലുകൾ കൂടുതൽ അകറ്റൂ!',
    'വീട്ടുകാർ വിളിക്കുന്നുണ്ടോ? ആദ്യം അവർ പറയുന്നത് കേൾക്കൂ!|വെള്ളം കുടിക്കൂ, ഞങ്ങൾ ഇവിടെ നിൽക്കാം.|മൃഗമോ? വീട്ടിലോ? പോയി നോക്കൂ!|പശുവോ? അകത്തോ? പോയി നോക്കൂ!|പരീക്ഷയുണ്ട്, എന്നിട്ട് ഇവിടെയോ?|ആദ്യം ഭക്ഷണം! വേഗം വരണേ.|ചായ തണുക്കാൻ വിടരുത്!|ഇത് ആദ്യമായി കേൾക്കുകയാ!|ക്ഷീണിച്ചോ? എല്ലാവരും എന്റെ മുകളിലാ!|ഈ ഒഴികഴിവ് പഴയതായി!|കഴിഞ്ഞ തവണയും ഇതു തന്നെ പറഞ്ഞു!|ഒഴികഴിവ് പറയാനും അറിയില്ലേ?|ശരി, കുറച്ചു നേരം മാത്രം!',
    'നിർത്തൂ! വിശ്രമിക്കൂ, കളി പിന്നെ.', 'ഉം... ആണോ?',
    'ഒന്ന് രണ്ട് മൂന്ന് നാല് അഞ്ച് ആറ് ഏഴ് എട്ട് ഒമ്പത് പത്ത് പതിനൊന്ന് പന്ത്രണ്ട് പതിമൂന്ന് പതിനാല് പതിനഞ്ച് പതിനാറ് പതിനേഴ് പതിനെട്ട് പത്തൊമ്പത് ഇരുപത്'),
  od: T('od-IN', 'Odia', 'Odia script',
    'ଛାତି ଉପରକୁ!|ଆଉ ତଳକୁ!|ଆଣ୍ଠୁ ବାହାରକୁ!|ହାତ ପୂରା ଉପରକୁ!|ଆଣ୍ଠୁ ଆଉ ବଙ୍କା କର!|ଛାତି ଉପରକୁ, ସାମ୍ନାକୁ ଦେଖ!|ଲମ୍ବା ପାହୁଣ୍ଡ ନିଅ!|ଭୂଇଁର ଆଉ ପାଖକୁ!|ଅଣ୍ଟା ଉପରକୁ!|ଅଣ୍ଟା ତଳକୁ!|ଗୋଡ଼ ପଛକୁ!|କ୍ୟାମେରା ଆଡ଼କୁ କଡ଼ ହୋଇ ଠିଆ ହୁଅ!|ଦୁଇ ହାତ ଉପରକୁ!|ଗୋଡ଼ ଆଉ ଚଉଡ଼ା!',
    'ଘର ଲୋକ ଡାକୁଛନ୍ତି? ଆଗେ ତାଙ୍କ କଥା ଶୁଣ!|ପାଣି ପିଇନିଅ, ଆମେ ଠିଆ ହୋଇଛୁ।|ଜନ୍ତୁ? ଘରେ? ଯାଅ, ଦେଖ!|ଗାଈ? ଘର ଭିତରେ? ଯାଅ, ଦେଖ!|ପରୀକ୍ଷା ଅଛି, ଆଉ ତୁମେ ଏଠି?|ଆଗେ ଖାଇବା! ଶୀଘ୍ର ଆସ।|ଚା ଥଣ୍ଡା ହେବାକୁ ଦିଅନି!|ଏଇଟା ପ୍ରଥମ ଥର ଶୁଣିଲି!|ଥକିଗଲ? ମୋ ଉପରେ ସମସ୍ତେ ଠିଆ ହୋଇଛନ୍ତି!|ଏ ବାହାନା ପୁରୁଣା ହୋଇଗଲା!|ଗତ ଥର ବି ଏଇଆ କହିଥିଲ!|ବାହାନା ବି ଆସେନି?|ହଉ, ଟିକିଏ ସମୟ ମାତ୍ର!',
    'ରୁହ! ବିଶ୍ରାମ ନିଅ, ଖେଳ ପରେ।', 'ହଁ... ସତରେ?',
    'ଏକ ଦୁଇ ତିନି ଚାରି ପାଞ୍ଚ ଛଅ ସାତ ଆଠ ନଅ ଦଶ ଏଗାର ବାର ତେର ଚଉଦ ପନ୍ଦର ଷୋହଳ ସତର ଅଠର ଉଣେଇଶ କୋଡ଼ିଏ'),
  en: T('en-IN', 'English', 'Latin letters',
    'Lost something on the floor? Chest up!|Half a squat? Half a pyramid! Go lower!|Knees out! Out!|Are you flying a kite? Arms all the way up!|Is that it? Bend your knee more!|Looking for your slippers? Chest up!|Such a tiny step? Make it longer!|The floor does not bite! Go lower!|Why is there a swing in the middle? Hips up!|Have you put up a tent? Hips down!|That was only a sit-up! Feet back, all the way to a plank!|Turn side on to the camera!|One hand will not break the pot! Both hands!|Are your feet glued together? Jump them wider!',
    "Family is calling? Listen to them first!|Drink some water, we're standing here.|An animal? In the house? Go and look!|A cow? Inside? Go and look!|You have an exam, and you're here?|Food first! Come back soon.|Don't let your tea go cold!|Never heard that one before!|Tired? Everyone is standing on me!|That excuse is old now!|You said the same thing last time!|You can't even make an excuse?|Fine, but only for a moment!",
    'Stop! Rest, the game can wait.', 'Hmm... is that so?',
    'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'),
};
export const CODES = Object.keys(TONGUES);

// The scripts of India share one layout, so any of them can be moved over to Hindi's letters.
// A Hindi voice then reads the line with an accent, but you hear the words.
const ODD = { '\u090E': '\u090F', '\u0912': '\u0913', '\u0946': '\u0947', '\u094A': '\u094B', '\u0929': '\u0928', '\u0931': '\u0930', '\u0934': '\u0933', '\u0957': '', '\u0956': '' };
const FEW = { 'ൺ': 'ണ്', 'ൻ': 'ന്', 'ർ': 'ര്', 'ൽ': 'ല്', 'ൾ': 'ള്', 'ൿ': 'ക്', 'ৎ': 'ত্', '\u0A70': '\u0A02', '\u0A71': '', 'ୱ': 'ଵ' };
export const inHindi = (text) => text
  .replace(/(?<!\u09CD)\u09AF(?!\u09BC)/g, '\u099C').replace(/(?<!\u0B4D)\u0B2F(?!\u0B3C)/g, '\u0B1C') // Bengali and Odia say j here
  .replace(/[ൺൻർൽൾൿৎ\u0A70\u0A71ୱ]/g, (c) => FEW[c])
  .replace(/[\u0980-\u0D7F]/g, (c) => String.fromCharCode(0x900 + ((c.charCodeAt(0) - 0x900) % 0x80)))
  .replace(/[\u090E\u0912\u0946\u094A\u0929\u0931\u0934\u0956\u0957]/g, (c) => ODD[c]);

// The same line in Latin letters, for the speech bubble, close to how people type it.
// \u0978 is a Malayalam t that stays a t, \u0979 the zh of Tamil and Malayalam. A capital T or P is not softened.
const LETTERS = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h', '\u095B': 'z', '\u095C': 'd', '\u095D': 'dh', '\u095F': 'y', '\u0978': 'T', '\u0979': 'zh' };
const VOWELS = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri', ऍ: 'e', ए: 'e', ऐ: 'ai', ऑ: 'o', ओ: 'o', औ: 'au' };
const SIGNS = { '\u093E': 'aa', '\u093F': 'i', '\u0940': 'ee', '\u0941': 'u', '\u0942': 'oo', '\u0943': 'ri', '\u0945': 'e', '\u0947': 'e', '\u0948': 'ai', '\u0949': 'o', '\u094B': 'o', '\u094C': 'au' };
const NUKTA = { '\u095B': 'ज\u093C', '\u095C': 'ड\u093C', '\u095D': 'ढ\u093C', '\u095F': 'य\u093C' };
const BENGALI = { '\u095C': 'r', '\u095D': 'rh', अ: 'o' };
// What the letters alone get wrong. SCRIPT works on the language's own letters, MOVED on Hindi's.
const HARD = 'ਖਘਛਝਠਢਥਧਫਭ', BARE = 'ਕਗਚਜਟਡਤਦਪਬ';
const SCRIPT = {
  bn: (s) => s.replace(/(েছ|ছিল|যাব)(?![\u0980-\u09FF])/g, '$1ো').replace(/ঁ(?=[ডট])/g, ''), // gechho, chhilo, jabo; dariye
  pa: (s) => s.replace(/\u0A71(.)/g, (_, c) => (BARE[HARD.indexOf(c)] || c) + '\u0A4D' + c), // the sign for a doubled letter
  ta: (s) => s.replace(/ற்ற/g, 'ட்ர').replace(/ன்ற/g, 'ன்ட்ர'),
  ml: (s) => s.replace(/(?<![ശഷസഹ])\u0D4D(?=[\s\p{P}]|$)/gu, '\u0D41'), // a word that ends in a bare consonant ends in a short u
};
const MOVED = {
  gu: (s) => s.replace(/\u0902(?![\u0900-\u097F])/g, ''),
  // people type th for the soft t, and dh for it between vowels and after n: thol, pathu, idhu, vandhutten
  ta: (s) => s.replace(/(?<![\u0900-\u097F])ञ/g, 'न\u094Dय').replace(/त\u094Dत/g, 'थ').replace(/((?<![\u0900-\u097F])|[^न]\u094D)त/g, '$1थ').replace(/त/g, 'ध'),
  ml: (s) => s.replace(/ङ\u094Dङ/g, 'ङ\u094Dग').replace(/ञ\u094Dञ|(?<![\u0900-\u097F])ञ/g, 'न\u094Dज').replace(/न\u094Dर/g, 'न\u094D\u0978').replace(/त\u094Dत|त/g, 'थ'),
};
// Words that everybody spells their own way.
const USUAL = { ih: 'eh', ihee: 'ehi', uh: 'oh', uhee: 'ohi', bass: 'bas', svalpa: 'swalpa', naheen: 'nahi', yaheen: 'yahin', aseen: 'asin', vichch: 'vich', dosat: 'dost', lavakar: 'lavkar', jabaradast: 'jabardast', jabaradasta: 'jabardast', zabaradasat: 'zabardast', supar: 'super', supara: 'super', supaar: 'super', soopar: 'super', sooppar: 'super', chooppar: 'suPer', mun: 'mu', taraph: 'taraf', phon: 'phone', egjaam: 'exam', tee: 'tea' };
const HINDI = { mainne: 'maine', men: 'mein', ham: 'hum', yah: 'yeh', vo: 'wo', vahee: 'wahi', kyon: 'kyun', donon: 'dono', gae: 'gaye', nae: 'naye', karen: 'karein', oopar: 'upar', jaanavar: 'jaanwar', sirph: 'sirf', skvaat: 'squat', piraamid: 'pyramid', plaink: 'plank', saaid: 'side', kaimre: 'camera' };
const SHORT = { aa: 'a', ee: 'i', oo: 'u' };
export function roman(text, code) {
  if (code === 'en') return text[0].toUpperCase() + text.slice(1);
  text = text.normalize('NFC');
  let s = inHindi((SCRIPT[code]?.(text) ?? text).replace(/[\u0BB4\u0D34]/g, '\u0979')).replaceAll('\u0964', '.');
  for (const k in NUKTA) s = s.replaceAll(NUKTA[k], k);
  s = s.replaceAll('स\u093C', 'श').replaceAll('\u093C', '');
  s = MOVED[code]?.(s) ?? s;
  const quiet = ['hi', 'mr', 'gu', 'pa', 'bn'].includes(code), own = code === 'bn' ? 'o' : 'a';
  const out = s.replace(/[\u0900-\u0963\u0966-\u097F]+/g, (word) => {
    // [consonant, vowel] pairs; '*' is the vowel a letter has when none is written
    const p = [];
    [...word].forEach((c, i) => {
      if (LETTERS[c]) p.push([(code === 'bn' && BENGALI[c]) || LETTERS[c], '*']);
      else if (VOWELS[c]) p.push(['', (code === 'bn' && BENGALI[c]) || VOWELS[c]]);
      else if (SIGNS[c] && p.length) p.at(-1)[1] = SIGNS[c];
      else if (c === '\u094D' && p.length) p.at(-1)[1] = '';
      else if (c === '\u0903' && p.length) p.push(['h', '']);
      // at the end of a Marathi word the dot is a spoken a: jhaala, dukhtay
      else if (code === 'mr' && c === '\u0902' && p.length > 1 && p.at(-1)[1] === '*' && /^य?$/.test(word.slice(i + 1))) p.at(-1)[1] = 'a';
      else if ('\u0901\u0902'.includes(c) && p.length) p.push(['n', '', 'nose']);
    });
    const n = p.length, last = p[n - 1];
    if (['te', 'kn', 'ml'].includes(code) && word.endsWith('\u0902')) last[0] = 'm';
    if (quiet) for (let i = n - 1; i > 0; i--) {
      if (p[i][1] !== '*') continue;
      const end = i === n - 1, before = p[i - 1][1] || p[i - 1][2];
      // Bengali keeps the vowel after two joined letters: shokto
      if (end ? before || (i > 1 && code !== 'bn') : before && p[i + 1][0] && p[i + 1][1] && i + 1 < n && p[i + 1][1] !== '*') p[i][1] = '';
    }
    const join = () => p.map(([c, v]) => c + (v === '*' ? own : v)).join('').replace(/([aeiou])oo/g, '$1u');
    const whole = join(), usual = (code === 'hi' && HINDI[whole]) || USUAL[whole];
    if (usual) return usual;
    // a long vowel at the end of a word is typed short: bhi, tha, tu
    if ((quiet || code === 'od') && (n > 1 || last[0])) last[1] = SHORT[last[1]] ?? last[1];
    if (code === 'pa' && word.endsWith('\u0942\u0902')) { p.pop(); p.at(-1)[1] = 'u'; } // nu
    if (code === 'gu' && word === 'ज') return 'j';
    return code === 'bn' ? join().replace(/aa/g, 'a').replace(/oo$/, 'o') : join();
  });
  // Tamil and Malayalam write k, ch, t and p, and say g, j, d and b after n and m
  let soft = ['ta', 'ml'].includes(code) ? out.replace(/nk/g, 'ng').replace(/nch/g, 'nj').replace(/nt(?!h)/g, 'nd').replace(/mp/g, 'mb').replace(/([aeiou])t(?=[aeiou])/g, '$1d') : out.replace(/ee(?=[ea])/g, 'iy');
  // Tamil also says s for a lone ch, and g and b between vowels: sari, mirugam, sabaash. Nanba keeps its n.
  if (code === 'ta') soft = soft.replace(/(?<!ch|t|n|r)ch(?!ch|\b)/g, 's').replace(/([aeiou])k(?=[aeiou])/g, '$1g').replace(/([aeiou])p(?=[aeiou])/g, '$1b').replace(/np/g, 'nb');
  return soft.replace(code === 'ta' ? /n(?=m)/g : /n(?=[pbm])/g, 'm').replace(/[TP]/g, (c) => c.toLowerCase()).replace(/chchh?/g, 'cch').replace(/aaa+/g, 'aa')
    .replace(/“[^”]*”/g, '“Kuch Nahi”') // the only name in these quotes
    .replace(/\bmumba(ee|ai|i)/gi, 'Mumbai').replace(/(^|[.!?] +)([a-z])/g, (_, a, b) => a + b.toUpperCase());
}
