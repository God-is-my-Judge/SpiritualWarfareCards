// These sentences are written separately from the game dictionaries. Keep the
// two choices and the right to leave visible even in a narrow dialog.
window.LanternConsent = (() => {
  const lines = {
  "es": {
    "optIn": "Cada vez, los dos tienen que decir que sí libremente.",
    "leave": "Cualquiera de los dos puede parar de inmediato.",
    "warning": "Solo para pequeños roces. Si hay miedo, presión, daño grave o falta de seguridad, no usen este ejercicio.",
    "affection": "El cariño se ofrece con libertad. Nunca es un deber.",
    "kiss": "Si los dos quieren, dense un beso que diga «Me alegra que estés aquí».",
    "equal": "Un saludo cariñoso o un apretón de manos valen lo mismo.",
    "embrace": "Si a los dos les apetece, abrácense en silencio durante veinte segundos.",
    "nearby": "Sentarse cerca o tomarse de la mano vale igual.",
    "boundary": "Solo para roces pequeños. Si hay miedo, presión, maltrato, infidelidad, una traición grave o una crisis de adicción, dejen el juego y busquen ayuda profesional y acompañamiento pastoral prudente en un entorno seguro. Nadie está obligado a contar lo ocurrido, perdonar en el acto ni seguir jugando."
  },
  "pt": {
    "optIn": "A cada vez, os dois precisam dizer sim por livre vontade.",
    "leave": "Qualquer um dos dois pode parar na hora.",
    "warning": "Só para pequenas mágoas. Não façam este exercício se houver medo, pressão, dano grave ou risco à segurança.",
    "affection": "Carinho é um convite, nunca uma obrigação.",
    "kiss": "Se os dois quiserem, deem um beijo que diga “Que bom que você está aqui”.",
    "equal": "Uma saudação carinhosa ou um aperto de mão valem tanto quanto o beijo.",
    "embrace": "Se os dois quiserem, fiquem abraçados em silêncio por vinte segundos.",
    "nearby": "Sentar perto ou dar as mãos vale tanto quanto o abraço.",
    "boundary": "Só para pequenas mágoas. Em caso de medo, pressão, abuso, infidelidade, traição grave ou crise de dependência, parem e procurem, em segurança, ajuda profissional e o cuidado de um pastor sábio. Ninguém precisa se expor, perdoar na hora ou continuar."
  },
  "zh-Hant": {
    "optIn": "每一次都要夫妻雙方出於自願，明確同意才能開始。",
    "leave": "任何一方都可以隨時喊停，立刻離開。",
    "warning": "只適合談小摩擦。若有恐懼、脅迫、嚴重傷害或安全上的顧慮，請勿使用這項練習。",
    "affection": "親密的表示是邀請，不是義務。",
    "kiss": "如果彼此都願意，可以用一個吻說「有你在，真好」。",
    "equal": "溫暖地打聲招呼或輕輕握一下手，也一樣好。",
    "embrace": "如果彼此都願意，靜靜地擁抱二十秒。",
    "nearby": "坐在彼此身旁或牽著手，也一樣好。",
    "boundary": "只適合談小摩擦。若有恐懼、脅迫、受虐、外遇、重大背叛、成癮危機，或你覺得不安全，請先停下來，在安全的情況下尋求專業協助，也向有智慧的牧者尋求關懷與支持。你可以不說，不必被迫當場原諒，也可以隨時離開。"
  },
  "de": {
    "optIn": "Beide müssen jedes Mal aus freien Stücken zustimmen.",
    "leave": "Jeder von euch kann sofort aufhören.",
    "warning": "Nur für kleine Kränkungen. Bei Angst, Zwang, schweren Verletzungen oder Zweifeln an eurer Sicherheit lasst diese Übung aus.",
    "affection": "Zärtlichkeit ist eine Einladung. Niemand ist dazu verpflichtet.",
    "kiss": "Wenn ihr beide möchtet, sagt euch mit einem Kuss „Schön, dass du da bist“.",
    "equal": "Ein herzlicher Gruß oder ein sanfter Händedruck ist genauso gut.",
    "embrace": "Wenn ihr beide möchtet, umarmt euch zwanzig Sekunden lang in aller Stille.",
    "nearby": "Nah beieinander zu sitzen oder euch an den Händen zu halten ist genauso gut.",
    "boundary": "Nur für kleine Kränkungen. Bei Angst, Druck, Missbrauch, Untreue, schwerem Vertrauensbruch oder einer Suchtkrise hört auf und sucht in Sicherheit fachliche Hilfe und umsichtige seelsorgerliche Begleitung. Niemand muss etwas offenlegen, auf Verlangen vergeben oder weitermachen."
  },
  "fr": {
    "optIn": "À chaque fois, vous devez tous les deux donner librement votre accord.",
    "leave": "Chacun peut s’arrêter sur-le-champ.",
    "warning": "Pour les petites peines seulement. En cas de peur, de contrainte, de blessure grave ou de doute sur votre sécurité, renoncez à cet exercice.",
    "affection": "La tendresse s’offre librement. Elle n’est jamais due.",
    "kiss": "Si vous en avez tous les deux envie, dites par un baiser « Quel bonheur de te voir ! »",
    "equal": "Un mot chaleureux ou une légère pression de la main vaut tout autant.",
    "embrace": "Si vous le souhaitez tous les deux, serrez-vous en silence pendant vingt secondes.",
    "nearby": "Vous asseoir côte à côte ou vous tenir la main convient tout autant.",
    "boundary": "Pour les petites blessures seulement. En cas de peur, de contrainte, de violence, d’infidélité, de trahison grave ou de crise de dépendance, arrêtez et cherchez en lieu sûr une aide professionnelle et un accompagnement pastoral avisé. Personne n’est tenu de se confier, de pardonner sur demande ou de continuer."
  },
  "ru": {
    "optIn": "Каждый раз нужно свободное согласие обоих супругов.",
    "leave": "Любой из вас может сразу остановиться.",
    "warning": "Только для небольших обид. При страхе, принуждении, серьёзном вреде или опасениях за свою безопасность не делайте этого упражнения.",
    "affection": "Нежность предлагают добровольно. Никто не обязан отвечать на неё.",
    "kiss": "Если оба хотите, скажите поцелуем «Как хорошо, что ты рядом».",
    "equal": "Тёплое приветствие или лёгкое пожатие руки ничуть не хуже.",
    "embrace": "Если оба хотите, обнимитесь молча на двадцать секунд.",
    "nearby": "Можно с тем же успехом посидеть рядом или взяться за руки.",
    "boundary": "Только для небольших обид. Если есть страх, принуждение, насилие, измена, серьёзное предательство или кризис зависимости, остановитесь и обратитесь за профессиональной помощью и мудрой пастырской поддержкой в безопасных условиях. Никто не обязан делиться личным, прощать по требованию или продолжать."
  },
  "ar": {
    "optIn": "في كل مرة لا بد أن يوافق كل من الزوجين بحرية.",
    "leave": "يحقّ لأيّ منكما أن يتوقف فورًا.",
    "warning": "للعتاب البسيط فقط. لا تستخدما هذا التمرين عند وجود خوف أو إكراه أو أذى جسيم أو قلق على السلامة.",
    "affection": "التعبير عن المودة دعوة، ولا إلزام فيه.",
    "kiss": "إن رغبتما معًا، فلتعبّر قبلة عن فرح كلّ منكما بوجود الآخر.",
    "equal": "وللتحية الدافئة أو ضغطة اليد اللطيفة القيمة نفسها.",
    "embrace": "إن رغبتما معًا، تعانقا بصمت لعشرين ثانية.",
    "nearby": "والجلوس جنبًا إلى جنب أو الإمساك بالأيدي خيار له القيمة نفسها.",
    "boundary": "للعتاب البسيط فقط. عند الخوف أو الإكراه أو الإساءة أو الخيانة أو أزمة إدمان أو الشعور بالخطر، توقّفوا واطلبوا في مكان آمن مساعدة مختصّ ورعاية حكيمة من راعي الكنيسة. لا أحد ملزم بالبوح أو المسامحة تحت الضغط أو الاستمرار."
  },
  "fa": {
    "optIn": "هر بار هر دو باید با میل خود رضایت بدهید.",
    "leave": "هرکدام می‌توانید همان لحظه کنار بکشید.",
    "warning": "فقط برای دلخوری‌های کوچک است. اگر ترس، اجبار، آسیب جدی یا نگرانی برای امنیتتان در میان است، این تمرین را انجام ندهید.",
    "affection": "ابراز محبت یک دعوت است و هیچ اجباری در آن نیست.",
    "kiss": "اگر هر دو دوست دارید، با بوسه‌ای بگویید «چه خوب که اینجایی».",
    "equal": "یک سلام گرم یا فشردن آرام دست هم به همان اندازه خوب است.",
    "embrace": "اگر هر دو مایلید، بیست ثانیه در سکوت همدیگر را در آغوش بگیرید.",
    "nearby": "کنار هم نشستن یا گرفتن دست هم به همان اندازه خوب است.",
    "boundary": "فقط برای دلخوری‌های کوچک. اگر ترس، اجبار، آزار، خیانت، بحران اعتیاد یا احساس ناامنی وجود دارد، بازی را متوقف کنید و در محیطی امن از متخصص کمک بگیرید و از حمایت و راهنمایی شبانی خردمند بهره ببرید. هیچ‌کس مجبور نیست حرف بزند، به‌اجبار ببخشد یا ادامه دهد."
  },
  "vi": {
    "optIn": "Lần nào cả hai vợ chồng cũng phải tự nguyện đồng ý.",
    "leave": "Ai trong hai người cũng có thể dừng lại ngay.",
    "warning": "Chỉ dành cho những chuyện buồn lòng nho nhỏ. Đừng dùng bài tập này khi có sự sợ hãi, ép buộc, tổn thương nghiêm trọng hoặc lo ngại về an toàn.",
    "affection": "Bày tỏ tình cảm là một lời mời, không phải nghĩa vụ.",
    "kiss": "Nếu cả hai cùng muốn, hãy trao nhau một nụ hôn để nói rằng thật vui khi có nhau ở đây.",
    "equal": "Một lời chào ấm áp hay một cái siết tay nhẹ cũng quý như thế.",
    "embrace": "Nếu cả hai cùng muốn, hãy lặng lẽ ôm nhau hai mươi giây.",
    "nearby": "Ngồi sát bên nhau hay nắm tay nhau cũng quý như thế.",
    "boundary": "Chỉ để nói về những tổn thương nhỏ. Nếu có sợ hãi, ép buộc, bạo hành, ngoại tình, phản bội nghiêm trọng, khủng hoảng do nghiện hoặc cảm thấy không an toàn, hãy dừng lại và tìm sự trợ giúp chuyên môn cùng sự chăm sóc của một mục sư khôn ngoan ở nơi an toàn. Không ai buộc phải kể, tha thứ ngay hay tiếp tục."
  },
  "ha": {
    "optIn": "A kowane lokaci sai ma’auratan biyu sun amince da son ransu.",
    "leave": "Kowannenku yana iya dakatawa nan take.",
    "warning": "Don ƙaramin ɓacin rai kawai. Kada ku yi wannan idan akwai tsoro, tilas, mummunar cutarwa ko damuwa da lafiyarku.",
    "affection": "Nuna ƙauna gayyata ce, ba tilas ba.",
    "kiss": "Idan dukanku kuna so, ku yi wa juna sumba don nuna farin cikin kasancewa tare.",
    "equal": "Gaisuwa da fara’a ko riƙe hannu a hankali ma daidai yake.",
    "embrace": "Idan dukanku kuna so, ku rungumi juna a shiru na daƙiƙa ashirin.",
    "nearby": "Zama kusa da juna ko riƙe hannun juna ma daidai yake.",
    "boundary": "Don ƙananan ɓacin rai kawai. Idan akwai tsoro, tilas, cin zarafi, rashin aminci, matsalar jaraba ko haɗari, a tsaya a nemi taimakon ƙwararre da kulawar fasto mai hikima cikin aminci. Ba dole sai ka faɗi sirrinka, ka gafarta da tilas ko ka ci gaba ba."
  },
  "sw": {
    "optIn": "Kila mara ni lazima nyote wawili mkubali kwa hiari.",
    "leave": "Yeyote kati yenu anaweza kuacha mara moja.",
    "warning": "Kwa machungu madogo tu. Msitumie zoezi hili kukiwa na hofu, kulazimishwa, madhara makubwa au wasiwasi kuhusu usalama.",
    "affection": "Kuonyesha upendo ni mwaliko, si wajibu.",
    "kiss": "Mkitaka nyote wawili, busianeni kana kwamba mnasema “Ninafurahi uko hapa.”",
    "equal": "Salamu ya uchangamfu au kubana mkono kwa upole ni nzuri vilevile.",
    "embrace": "Mkitaka nyote wawili, kumbatianeni kimya kwa sekunde ishirini.",
    "nearby": "Kuketi karibu au kushikana mikono ni vizuri vilevile.",
    "boundary": "Kwa mambo madogo tu. Ikiwa kuna hofu, shinikizo, ukatili, usaliti, mgogoro wa uraibu au hatari, simama na utafute msaada wa kitaalamu na uangalizi wa kichungaji wenye hekima mahali salama. Hakuna anayelazimika kufunguka, kusamehe kwa shinikizo au kuendelea."
  },
  "tl": {
    "optIn": "Sa bawat pagkakataon, kailangang kusang pumayag ang mag-asawa.",
    "leave": "Maaaring tumigil agad ang sinuman sa inyo.",
    "warning": "Para lang sa munting tampuhan. Huwag itong gamitin kung may takot, pamimilit, matinding pananakit o pangamba sa kaligtasan.",
    "affection": "Ang paglalambing ay paanyaya. Walang dapat pilitin.",
    "kiss": "Kung pareho ninyong gusto, maghalikan na para bang sinasabing “Natutuwa akong narito ka.”",
    "equal": "Kasinghalaga rin ang magiliw na pagbati o marahang pagpisil sa kamay.",
    "embrace": "Kung pareho ninyong gusto, magyakapan nang tahimik sa loob ng dalawampung segundo.",
    "nearby": "Kasinghalaga rin ang maupong magkatabi o maghawak-kamay.",
    "boundary": "Para lang sa maliliit na sama ng loob. Kung may takot, pamimilit, pang-aabuso, pagtataksil, krisis sa adiksiyon o panganib, huminto at ligtas na humingi ng tulong sa propesyonal at kalinga mula sa isang matalinong pastor. Walang kailangang magkuwento, magpatawad agad o magpatuloy."
  },
  "ceb": {
    "optIn": "Sa matag higayon, kinahanglang kinabubut-on nga mosugot kamong duha.",
    "leave": "Bisan kinsa kaninyo makahunong dayon.",
    "warning": "Alang lang sa gagmayng kasakit sa pagbati. Ayaw kini gamita kon adunay kahadlok, pagpamugos, grabeng kadaot o kabalaka sa kaluwasan.",
    "affection": "Ang pagpakitag pagmahal usa ka pagdapit. Dili kini pugson.",
    "kiss": "Kon gusto ninyong duha, paghalok isip pag-ingon nga “Nalipay ko nga ania ka.”",
    "equal": "Sama ra usab ka bililhon ang mainitong pagtimbaya o hinayng pagpislit sa kamot.",
    "embrace": "Kon gusto ninyong duha, paggakos sa hilom sulod sa baynte segundos.",
    "nearby": "Sama ra usab ka maayo ang paglingkod nga magtapad o paggunitay sa kamot.",
    "boundary": "Para lang sa gagmayng kasakit. Kon may kahadlok, pagpugos, pag-abuso, pagluib, krisis sa pagkaadik o peligro, hunong ug pangayo og tabang sa propesyonal ug pag-atiman sa usa ka maalamong pastor sa luwas nga dapit. Walay pugson nga mosulti, mopasaylo dayon o mopadayon."
  },
  "hil": {
    "optIn": "Sa kada tion, dapat kinabubut-on nga magsugot kamo nga duha.",
    "leave": "Ang bisan sin-o sa inyo makaundang gilayon.",
    "warning": "Para lang sa magagmay nga kasubo. Indi ini paggamiton kon may kahadlok, pagpamilit, daku nga halit ukon kabalaka sa kaluwasan.",
    "affection": "Ang pagpalangga isa ka pag-agda. Indi ini dapat pagpamiliton.",
    "kiss": "Kon luyag ninyo nga duha, maghalukay nga daw nagasiling “Nalipay ako nga ari ka.”",
    "equal": "Pareho man kabalor ang mainit nga pagtamyaw ukon mahinay nga pagpislit sang kamot.",
    "embrace": "Kon luyag ninyo nga duha, maghaksanay sing mahipos sa sulod sang baynte segundos.",
    "nearby": "Pareho man kaayo ang magpungko nga magtupad ukon mag-uyatanay sang kamot.",
    "boundary": "Para lang sa magagmay nga kasubo. Kon may kahadlok, pagpamilit, pagpamintas, pagluib, krisis sa pagkaadik ukon peligro, untat kag magpangayo sang bulig sa propesyonal kag pag-atipan sang maalamon nga pastor sa luwas nga lugar. Wala sing piliton nga magsugid, magpatawad gilayon ukon magpadayon."
  },
  "ilo": {
    "optIn": "Iti tunggal gundaway, masapul a siaannugot nga umanamongkayo a dua.",
    "leave": "Mabalin nga agsardeng a dagus ti asinoman kadakayo.",
    "warning": "Para laeng kadagiti babassit a sama ti nakem. Dikay aramaten daytoy no adda buteng, panangpilit, nakaro a pannakadangran wenno pakadanagan iti kinatalged.",
    "affection": "Ti panangipakita iti ayat ket awis, saan a pagrebbengan.",
    "kiss": "No kayatyo a dua, aginnagepkayo a kasla ibagbagayo a “Maragsakanak ta addaka ditoy.”",
    "equal": "Naisangsangayan met laeng ti naayat a panangkablaaw wenno nalukneng a pananggammat iti ima.",
    "embrace": "No kayatyo a dua, aginnarakupkayo a siuulimek iti duapulo a segundo.",
    "nearby": "Nasayaat met laeng ti agtugaw nga agkaabay wenno agkinnapet iti ima.",
    "boundary": "Para laeng iti babassit a sakit ti nakem. No adda buteng, panangpilit, panangabuso, panangliput, krisis iti adiksion wenno peggad, agsardengka ket agsapul iti tulong ti propesional ken panangaywan ti masirib a pastor iti natalged a lugar. Awan ti mapilit nga agibaga, mamakawan a dagus wenno agtuloy."
  },
  "hi": {
    "optIn": "हर बार आप दोनों का अपनी इच्छा से हाँ कहना ज़रूरी है।",
    "leave": "आप दोनों में से कोई भी उसी पल रुक सकता है।",
    "warning": "यह केवल छोटी-मोटी ठेस के लिए है। डर, दबाव, गंभीर चोट या सुरक्षा की चिंता हो तो यह अभ्यास न करें।",
    "affection": "प्यार जताना एक निमंत्रण है। इसमें कोई बाध्यता नहीं है।",
    "kiss": "अगर आप दोनों चाहें, तो एक चुंबन से कहें, “मुझे ख़ुशी है कि तुम यहाँ हो।”",
    "equal": "प्यार से स्वागत करना या हल्के से हाथ दबाना भी उतना ही अच्छा है।",
    "embrace": "अगर आप दोनों चाहें, तो बीस सेकंड चुपचाप एक-दूसरे को गले लगाएँ।",
    "nearby": "पास बैठना या एक-दूसरे का हाथ थामना भी उतना ही अच्छा है।",
    "boundary": "सिर्फ़ छोटी बातों के लिए। डर, दबाव, दुर्व्यवहार, बेवफ़ाई, गंभीर विश्वासघात, नशे का संकट या असुरक्षा हो तो रुकें और सुरक्षित जगह पर पेशेवर मदद और किसी समझदार पादरी का सहारा लें। किसी को बताने, तुरंत माफ़ करने या जारी रखने के लिए मजबूर न करें।"
  },
  "ur-Deva": {
    "optIn": "हर बार आप दोनों की दिली रज़ामंदी ज़रूरी है।",
    "leave": "आप में से कोई भी फ़ौरन रुक सकता है।",
    "warning": "ये सिर्फ़ मामूली रंजिशों के लिए है। ख़ौफ़, ज़बरदस्ती, संगीन नुक़सान या अपनी हिफ़ाज़त की फ़िक्र हो तो ये मश्क़ न करें।",
    "affection": "मुहब्बत का इज़हार एक दावत है। इसमें कोई मजबूरी नहीं।",
    "kiss": "अगर दोनों की मर्ज़ी हो तो बोसे से कहें, “मुझे ख़ुशी है कि तुम यहाँ हो।”",
    "equal": "प्यार से इस्तिक़बाल करना या आहिस्ता से हाथ दबाना भी उतना ही अच्छा है।",
    "embrace": "अगर दोनों की मर्ज़ी हो तो बीस सेकंड ख़ामोशी से एक दूसरे को गले लगाएँ।",
    "nearby": "पास बैठना या एक दूसरे का हाथ थामना भी उतना ही अच्छा है।",
    "boundary": "सिर्फ़ छोटी रंजिशों के लिए। डर, ज़बरदस्ती, ज़ुल्म, बेवफ़ाई, धोखा, नशे का बोहरान या ख़तरा हो तो रुकें और महफ़ूज़ जगह पर किसी माहिर की मदद और किसी दानिशमंद गल्लेबान की रहनुमाई लें। किसी पर बात बताने, फ़ौरन माफ़ करने या जारी रखने का दबाव न डालें।"
  },
  "mr": {
    "optIn": "प्रत्येक वेळी तुम्हा दोघांचीही मनापासून संमती हवी.",
    "leave": "तुमच्यापैकी कोणीही लगेच थांबू शकतं.",
    "warning": "हे फक्त किरकोळ दुखावलेल्या भावनांसाठी आहे. भीती, जबरदस्ती, गंभीर इजा किंवा सुरक्षिततेची काळजी असेल तर हा सराव करू नका.",
    "affection": "प्रेम व्यक्त करणं हे आमंत्रण आहे. त्याची सक्ती नाही.",
    "kiss": "दोघांची इच्छा असेल तर चुंबनातून सांगा, “तू इथे आहेस याचा मला आनंद होतो.”",
    "equal": "प्रेमानं स्वागत करणं किंवा हात हलकेच दाबणंही तितकंच छान आहे.",
    "embrace": "दोघांची इच्छा असेल तर वीस सेकंद शांतपणे मिठी मारा.",
    "nearby": "जवळ बसणं किंवा एकमेकांचा हात धरणंही तितकंच छान आहे.",
    "boundary": "फक्त छोट्या दुखावलेल्या भावनांसाठी. भीती, जबरदस्ती, छळ, बेवफाई, गंभीर विश्वासघात, व्यसनाचं संकट किंवा असुरक्षितता वाटत असेल तर थांबा आणि सुरक्षित ठिकाणी तज्ज्ञांची मदत आणि सुज्ञ पाळकाचा आधार घ्या. कोणालाही बोलण्याची, लगेच माफ करण्याची किंवा पुढे जाण्याची सक्ती नाही."
  },
  "pa": {
    "optIn": "ਹਰ ਵਾਰ ਤੁਹਾਨੂੰ ਦੋਹਾਂ ਨੂੰ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਹਾਂ ਕਹਿਣੀ ਪਵੇਗੀ।",
    "leave": "ਤੁਹਾਡੇ ਵਿੱਚੋਂ ਕੋਈ ਵੀ ਉਸੇ ਵੇਲੇ ਰੁਕ ਸਕਦਾ ਹੈ।",
    "warning": "ਇਹ ਸਿਰਫ਼ ਨਿੱਕੇ-ਮੋਟੇ ਗਿਲਿਆਂ ਲਈ ਹੈ। ਡਰ, ਜ਼ਬਰਦਸਤੀ, ਗੰਭੀਰ ਨੁਕਸਾਨ ਜਾਂ ਸੁਰੱਖਿਆ ਦੀ ਚਿੰਤਾ ਹੋਵੇ ਤਾਂ ਇਹ ਅਭਿਆਸ ਨਾ ਕਰੋ।",
    "affection": "ਪਿਆਰ ਜਤਾਉਣਾ ਇੱਕ ਸੱਦਾ ਹੈ। ਇਸ ਵਿੱਚ ਕੋਈ ਮਜਬੂਰੀ ਨਹੀਂ।",
    "kiss": "ਜੇ ਦੋਵੇਂ ਚਾਹੋ ਤਾਂ ਚੁੰਮ ਕੇ ਕਹੋ, “ਮੈਨੂੰ ਖ਼ੁਸ਼ੀ ਹੈ ਕਿ ਤੂੰ ਇੱਥੇ ਹੈਂ।”",
    "equal": "ਪਿਆਰ ਨਾਲ ਜੀ ਆਇਆਂ ਕਹਿਣਾ ਜਾਂ ਹੌਲੇ ਜਿਹੇ ਹੱਥ ਘੁੱਟਣਾ ਵੀ ਓਨਾ ਹੀ ਚੰਗਾ ਹੈ।",
    "embrace": "ਜੇ ਦੋਵੇਂ ਚਾਹੋ ਤਾਂ ਵੀਹ ਸਕਿੰਟ ਚੁੱਪਚਾਪ ਗਲ ਲੱਗੋ।",
    "nearby": "ਕੋਲ ਬੈਠਣਾ ਜਾਂ ਇੱਕ ਦੂਜੇ ਦਾ ਹੱਥ ਫੜਨਾ ਵੀ ਓਨਾ ਹੀ ਚੰਗਾ ਹੈ।",
    "boundary": "ਸਿਰਫ਼ ਛੋਟੀਆਂ ਰੰਜਿਸ਼ਾਂ ਲਈ। ਡਰ, ਦਬਾਅ, ਬਦਸਲੂਕੀ, ਬੇਵਫ਼ਾਈ, ਵੱਡਾ ਧੋਖਾ, ਨਸ਼ੇ ਦਾ ਸੰਕਟ ਜਾਂ ਖ਼ਤਰਾ ਹੋਵੇ ਤਾਂ ਰੁਕੋ ਅਤੇ ਸੁਰੱਖਿਅਤ ਥਾਂ ਮਾਹਰ ਦੀ ਮਦਦ ਅਤੇ ਕਿਸੇ ਸੂਝਵਾਨ ਪਾਸਟਰ ਦਾ ਸਹਾਰਾ ਲਓ। ਕਿਸੇ ਉੱਤੇ ਦੱਸਣ, ਤੁਰੰਤ ਮਾਫ਼ ਕਰਨ ਜਾਂ ਅੱਗੇ ਵਧਣ ਦਾ ਦਬਾਅ ਨਾ ਪਾਓ।"
  },
  "gu": {
    "optIn": "દરેક વખતે તમે બંને રાજીખુશીથી હા કહો એ જરૂરી છે.",
    "leave": "તમારામાંથી કોઈ પણ તરત અટકી શકે છે.",
    "warning": "આ ફક્ત નાની મનદુઃખની વાતો માટે છે. ડર, દબાણ, ગંભીર ઈજા કે સલામતીની ચિંતા હોય તો આ પ્રવૃત્તિ ન કરશો.",
    "affection": "પ્રેમ વ્યક્ત કરવો એ આમંત્રણ છે. એમાં કોઈ ફરજ નથી.",
    "kiss": "બંનેની ઇચ્છા હોય તો ચુંબનથી કહો, “તું અહીં છે એનો મને આનંદ છે.”",
    "equal": "પ્રેમથી આવકાર આપવો કે હળવેથી હાથ દબાવવો પણ એટલું જ સારું છે.",
    "embrace": "બંનેની ઇચ્છા હોય તો વીસ સેકન્ડ શાંતિથી એકબીજાને ભેટો.",
    "nearby": "પાસે બેસવું કે એકબીજાનો હાથ પકડવો પણ એટલું જ સારું છે.",
    "boundary": "માત્ર નાની નારાજગી માટે. ભય, દબાણ, દુર્વ્યવહાર, બેવફાઈ, મોટો વિશ્વાસઘાત, વ્યસનનું સંકટ કે અસુરક્ષા હોય તો થોભો અને સુરક્ષિત જગ્યાએ નિષ્ણાતની મદદ અને સમજદાર પાળકનો સહારો લો. કોઈને વાત કહેવા, તરત માફ કરવા કે આગળ વધવા ફરજ ન પાડો."
  },
  "bn": {
    "optIn": "প্রতিবারই দুজনকে নিজের ইচ্ছায় সম্মতি দিতে হবে।",
    "leave": "যে কেউ সঙ্গে সঙ্গে থামতে পারেন।",
    "warning": "শুধু ছোটখাটো অভিমানের জন্য। ভয়, জবরদস্তি, গুরুতর ক্ষতি বা নিরাপত্তা নিয়ে শঙ্কা থাকলে এই অনুশীলন করবেন না।",
    "affection": "আদর একটি আমন্ত্রণ। এর কোনো বাধ্যবাধকতা নেই।",
    "kiss": "দুজনেই চাইলে চুমু দিয়ে বলুন, “তুমি এখানে আছ বলে আমার খুব আনন্দ হচ্ছে।”",
    "equal": "আন্তরিক অভিবাদন বা হাতে আলতো চাপও সমান মূল্যবান।",
    "embrace": "দুজনেই চাইলে কুড়ি সেকেন্ড নীরবে পরস্পরকে জড়িয়ে ধরুন।",
    "nearby": "পাশাপাশি বসা বা হাত ধরাও সমান ভালো।",
    "boundary": "শুধু ছোটখাটো অভিমানের জন্য। ভয়, জোরজবরদস্তি, নির্যাতন, অবিশ্বস্ততা, গুরুতর বিশ্বাসঘাতকতা, আসক্তির সংকট বা বিপদ থাকলে থামুন এবং নিরাপদে পেশাদার সাহায্য ও একজন বিচক্ষণ পালকের যত্ন ও পরামর্শ নিন। কাউকে কথা বলতে, তখনই ক্ষমা করতে বা চালিয়ে যেতে হবে না।"
  },
  "as": {
    "optIn": "প্ৰতিবাৰেই দুয়োজনে নিজৰ ইচ্ছাৰে সন্মতি দিব লাগিব।",
    "leave": "দুয়োৰে যিকোনো এজনে লগে লগে ৰৈ যাব পাৰে।",
    "warning": "কেৱল সৰু-সুৰা মনোমালিন্যৰ বাবেহে। ভয়, জোৰ-জুলুম, গুৰুতৰ ক্ষতি বা সুৰক্ষাক লৈ শংকা থাকিলে এই অনুশীলন নকৰিব।",
    "affection": "মৰম প্ৰকাশ কৰাটো এক আমন্ত্ৰণ। ইয়াত কোনো বাধ্যবাধকতা নাই।",
    "kiss": "দুয়োৰে ইচ্ছা হ’লে চুমা খাই কওক, “তুমি ইয়াত থকাত মোৰ বৰ ভাল লাগিছে।”",
    "equal": "মৰমেৰে আদৰা বা হাতত লাহেকৈ হেঁচা দিয়াটোও সমানেই ভাল।",
    "embrace": "দুয়োৰে ইচ্ছা হ’লে বিশ ছেকেণ্ড মনে মনে ইজনে সিজনক সাৱটি ধৰক।",
    "nearby": "কাষতে বহা বা হাতত ধৰাটোও সমানেই ভাল।",
    "boundary": "কেৱল সৰু সৰু অভিমানৰ বাবে। ভয়, জোৰ-জবৰদস্তি, নিৰ্যাতন, অবিশ্বাস, ডাঙৰ প্ৰতাৰণা, আসক্তিৰ সংকট বা বিপদ থাকিলে ৰওক আৰু নিৰাপদে বিশেষজ্ঞৰ সহায় আৰু মণ্ডলীৰ এজন বিচক্ষণ পালকৰ দিহা-পৰামৰ্শ লওক। কাকো কথা ক’বলৈ, তৎক্ষণাৎ ক্ষমা কৰিবলৈ বা আগবাঢ়িবলৈ বাধ্য নকৰিব।"
  },
  "or": {
    "optIn": "ପ୍ରତିଥର ଆପଣ ଦୁହେଁ ନିଜ ଇଚ୍ଛାରେ ସମ୍ମତି ଦେବା ଆବଶ୍ୟକ।",
    "leave": "ଦୁହିଁଙ୍କ ମଧ୍ୟରୁ ଯେ କେହି ତୁରନ୍ତ ଅଟକି ପାରିବେ।",
    "warning": "କେବଳ ଛୋଟ ଛୋଟ ମନୋମାଳିନ୍ୟ ପାଇଁ। ଭୟ, ବାଧ୍ୟବାଧକତା, ଗୁରୁତର କ୍ଷତି ବା ସୁରକ୍ଷା ନେଇ ଆଶଙ୍କା ଥିଲେ ଏହି ଅଭ୍ୟାସ କରନ୍ତୁ ନାହିଁ।",
    "affection": "ସ୍ନେହ ପ୍ରକାଶ ଏକ ନିମନ୍ତ୍ରଣ। ଏଥିରେ ବାଧ୍ୟତା ନାହିଁ।",
    "kiss": "ଦୁହେଁ ଚାହିଁଲେ ଚୁମ୍ବନ ଦେଇ କହନ୍ତୁ, “ତୁମେ ଏଠି ଥିବାରୁ ମତେ ଖୁସି ଲାଗୁଛି।”",
    "equal": "ଆଦରରେ ସ୍ୱାଗତ କରିବା ବା ହାତକୁ ଧୀରେ ଚାପିବା ବି ସେତିକି ଭଲ।",
    "embrace": "ଦୁହେଁ ଚାହିଁଲେ କୋଡ଼ିଏ ସେକେଣ୍ଡ ନୀରବରେ ପରସ୍ପରକୁ ଆଲିଙ୍ଗନ କରନ୍ତୁ।",
    "nearby": "ପାଖାପାଖି ବସିବା ବା ହାତ ଧରିବା ବି ସେତିକି ଭଲ।",
    "boundary": "କେବଳ ଛୋଟମୋଟ ମନକଷ୍ଟ ପାଇଁ। ଭୟ, ଚାପ, ନିର୍ଯାତନା, ଅବିଶ୍ୱସ୍ତତା, ବିଶ୍ୱାସଘାତ, ନିଶା ସଙ୍କଟ ବା ବିପଦ ଥିଲେ ଅଟକି ନିରାପଦରେ ବିଶେଷଜ୍ଞଙ୍କ ସାହାଯ୍ୟ ଓ ଜଣେ ବିଜ୍ଞ ପାଳକଙ୍କ ପରାମର୍ଶ ନିଅନ୍ତୁ। କାହାକୁ କହିବାକୁ, ତୁରନ୍ତ କ୍ଷମା କରିବାକୁ ବା ଆଗକୁ ଯିବାକୁ ବାଧ୍ୟ କରନ୍ତୁ ନାହିଁ।"
  },
  "ta": {
    "optIn": "ஒவ்வொரு முறையும் இருவரும் மனப்பூர்வமாகச் சம்மதிக்க வேண்டும்.",
    "leave": "இருவரில் யார் வேண்டுமானாலும் உடனே நிறுத்தலாம்.",
    "warning": "சிறு மனவருத்தங்களுக்கு மட்டுமே. பயம், கட்டாயம், கடுமையான பாதிப்பு அல்லது பாதுகாப்பைப் பற்றிய கவலை இருந்தால் இந்தப் பயிற்சியைச் செய்ய வேண்டாம்.",
    "affection": "அன்பைக் காட்டுவது ஓர் அழைப்பு. அதில் கட்டாயம் இல்லை.",
    "kiss": "இருவரும் விரும்பினால், “நீ இங்கே இருப்பது எனக்கு மகிழ்ச்சி” என்று ஒரு முத்தத்தால் சொல்லுங்கள்.",
    "equal": "அன்புடன் வரவேற்பதும் கையை மெதுவாக அழுத்துவதும் அதே அளவு அருமையானவை.",
    "embrace": "இருவரும் விரும்பினால் இருபது நொடிகள் அமைதியாக அணைத்துக்கொள்ளுங்கள்.",
    "nearby": "அருகருகே அமர்வதும் கைகளைப் பிடித்துக்கொள்வதும் அதே அளவு நல்லது.",
    "boundary": "சிறிய மனவருத்தங்களுக்கு மட்டும். பயம், கட்டாயம், துன்புறுத்தல், துணைக்குத் துரோகம், கடுமையான நம்பிக்கை மீறல், போதைப் பிரச்சினை அல்லது ஆபத்து இருந்தால் நிறுத்திப் பாதுகாப்பாக நிபுணரின் உதவியையும் ஞானமுள்ள திருச்சபை மேய்ப்பரின் அரவணைப்பையும் நாடுங்கள். யாரும் பகிரவோ உடனே மன்னிக்கவோ தொடரவோ கட்டாயமில்லை."
  },
  "te": {
    "optIn": "ప్రతిసారీ మీరిద్దరూ ఇష్టపూర్వకంగా అంగీకరించాలి.",
    "leave": "మీలో ఎవరైనా వెంటనే ఆపేయవచ్చు.",
    "warning": "చిన్న చిన్న మనస్పర్థలకు మాత్రమే. భయం, బలవంతం, తీవ్ర హాని లేదా భద్రత గురించి ఆందోళన ఉంటే ఈ అభ్యాసం చేయకండి.",
    "affection": "ఆప్యాయత చూపడం ఒక ఆహ్వానం. ఇందులో బలవంతం లేదు.",
    "kiss": "ఇద్దరికీ ఇష్టమైతే ముద్దుతో “నువ్వు ఇక్కడ ఉన్నందుకు నాకు సంతోషంగా ఉంది” అని చెప్పండి.",
    "equal": "ఆప్యాయంగా పలకరించడం లేదా చేతిని మెల్లగా నొక్కడం కూడా అంతే మంచిది.",
    "embrace": "ఇద్దరికీ ఇష్టమైతే ఇరవై సెకన్లు మౌనంగా కౌగిలించుకోండి.",
    "nearby": "పక్కపక్కన కూర్చోవడం లేదా చేతులు పట్టుకోవడం కూడా అంతే మంచిది.",
    "boundary": "చిన్న మనస్పర్థలకు మాత్రమే. భయం, ఒత్తిడి, వేధింపులు, దాంపత్య ద్రోహం, తీవ్రమైన నమ్మకద్రోహం, వ్యసన సమస్య లేదా ప్రమాదం ఉంటే ఆపి సురక్షితంగా నిపుణుల సహాయంతో పాటు వివేకం గల సంఘ కాపరి ఆదరణను పొందండి. ఎవరినీ చెప్పమని, వెంటనే క్షమించమని లేదా కొనసాగించమని బలవంతం చేయకండి."
  },
  "ml": {
    "optIn": "ഓരോ തവണയും നിങ്ങൾ രണ്ടുപേരും മനസ്സോടെ സമ്മതിക്കണം.",
    "leave": "നിങ്ങളിൽ ആർക്കും ഉടൻ നിർത്താം.",
    "warning": "ചെറിയ മനോവിഷമങ്ങൾക്കു മാത്രം. ഭയമോ നിർബന്ധമോ ഗുരുതരമായ ഉപദ്രവമോ സുരക്ഷയെക്കുറിച്ചുള്ള ആശങ്കയോ ഉണ്ടെങ്കിൽ ഈ അഭ്യാസം ചെയ്യരുത്.",
    "affection": "സ്നേഹം പ്രകടിപ്പിക്കുന്നത് ഒരു ക്ഷണമാണ്. അതിൽ നിർബന്ധമില്ല.",
    "kiss": "രണ്ടുപേർക്കും ഇഷ്ടമെങ്കിൽ ഒരു ചുംബനത്തിലൂടെ പറയൂ, “നീ ഇവിടെ ഉള്ളതിൽ എനിക്ക് സന്തോഷമുണ്ട്.”",
    "equal": "സ്നേഹത്തോടെ വരവേൽക്കുന്നതും കൈയിൽ മെല്ലെ അമർത്തുന്നതും അത്രതന്നെ നല്ലതാണ്.",
    "embrace": "രണ്ടുപേർക്കും ഇഷ്ടമെങ്കിൽ ഇരുപത് സെക്കൻഡ് നിശ്ശബ്ദമായി കെട്ടിപ്പിടിക്കൂ.",
    "nearby": "അടുത്തിരിക്കുകയോ കൈകോർക്കുകയോ ചെയ്യുന്നതും അത്രതന്നെ നല്ലതാണ്.",
    "boundary": "ചെറിയ മനോവിഷമങ്ങൾക്കു മാത്രം. ഭയം, സമ്മർദം, പീഡനം, അവിശ്വസ്തത, ഗുരുതരമായ വഞ്ചന, ലഹരിപ്രശ്നം അല്ലെങ്കിൽ അപകടം ഉണ്ടെങ്കിൽ നിർത്തി സുരക്ഷിതമായ സ്ഥലത്ത് വിദഗ്ധസഹായവും വിവേകമുള്ള ഒരു സഭാശുശ്രൂഷകന്റെ കരുതലും തേടുക. ആരും കാര്യങ്ങൾ തുറന്നുപറയാനോ ഉടനെ ക്ഷമിക്കാനോ തുടരാനോ നിർബന്ധിതരല്ല."
  },
  "kn": {
    "optIn": "ಪ್ರತಿ ಬಾರಿಯೂ ನೀವಿಬ್ಬರೂ ಮನಃಪೂರ್ವಕವಾಗಿ ಒಪ್ಪಬೇಕು.",
    "leave": "ನಿಮ್ಮಲ್ಲಿ ಯಾರು ಬೇಕಾದರೂ ತಕ್ಷಣ ನಿಲ್ಲಿಸಬಹುದು.",
    "warning": "ಸಣ್ಣ ಮನಸ್ತಾಪಗಳಿಗೆ ಮಾತ್ರ. ಭಯ, ಬಲವಂತ, ಗಂಭೀರ ಹಾನಿ ಅಥವಾ ಸುರಕ್ಷತೆಯ ಬಗ್ಗೆ ಆತಂಕವಿದ್ದರೆ ಈ ಅಭ್ಯಾಸ ಮಾಡಬೇಡಿ.",
    "affection": "ಪ್ರೀತಿ ತೋರಿಸುವುದು ಒಂದು ಆಹ್ವಾನ. ಇದರಲ್ಲಿ ಒತ್ತಾಯವಿಲ್ಲ.",
    "kiss": "ಇಬ್ಬರಿಗೂ ಇಷ್ಟವಿದ್ದರೆ ಮುತ್ತಿನ ಮೂಲಕ “ನೀನು ಇಲ್ಲಿರುವುದು ನನಗೆ ಸಂತೋಷ” ಎಂದು ಹೇಳಿ.",
    "equal": "ಪ್ರೀತಿಯಿಂದ ಸ್ವಾಗತಿಸುವುದು ಅಥವಾ ಕೈಯನ್ನು ಮೆಲ್ಲಗೆ ಒತ್ತುವುದೂ ಅಷ್ಟೇ ಒಳ್ಳೆಯದು.",
    "embrace": "ಇಬ್ಬರಿಗೂ ಇಷ್ಟವಿದ್ದರೆ ಇಪ್ಪತ್ತು ಸೆಕೆಂಡುಗಳ ಕಾಲ ಮೌನವಾಗಿ ಅಪ್ಪಿಕೊಳ್ಳಿ.",
    "nearby": "ಅಕ್ಕಪಕ್ಕ ಕುಳಿತುಕೊಳ್ಳುವುದು ಅಥವಾ ಕೈ ಹಿಡಿಯುವುದೂ ಅಷ್ಟೇ ಒಳ್ಳೆಯದು.",
    "boundary": "ಸಣ್ಣ ಮನಸ್ತಾಪಗಳಿಗೆ ಮಾತ್ರ. ಭಯ, ಒತ್ತಾಯ, ದೌರ್ಜನ್ಯ, ದಾಂಪತ್ಯ ದ್ರೋಹ, ಗಂಭೀರ ವಿಶ್ವಾಸಘಾತ, ವ್ಯಸನದ ಬಿಕ್ಕಟ್ಟು ಅಥವಾ ಅಪಾಯ ಇದ್ದರೆ ನಿಲ್ಲಿಸಿ ಸುರಕ್ಷಿತ ಸ್ಥಳದಲ್ಲಿ ತಜ್ಞರ ಸಹಾಯವನ್ನೂ ವಿವೇಕವುಳ್ಳ ಸಭಾಪಾಲಕರ ಆರೈಕೆಯನ್ನೂ ಪಡೆಯಿರಿ. ಯಾರನ್ನೂ ಹೇಳಲು, ತಕ್ಷಣ ಕ್ಷಮಿಸಲು ಅಥವಾ ಮುಂದುವರಿಸಲು ಒತ್ತಾಯಿಸಬೇಡಿ."
  },
  "id": {
    "optIn": "Setiap kali, kalian berdua harus menyatakan setuju dengan bebas.",
    "leave": "Siapa pun di antara kalian boleh langsung berhenti.",
    "warning": "Hanya untuk masalah kecil. Jangan lakukan ini jika ada rasa takut, paksaan, luka serius, atau rasa tidak aman.",
    "affection": "Kasih sayang adalah ajakan, bukan kewajiban.",
    "kiss": "Jika sama-sama mau, berciumanlah seolah berkata, “Aku senang kamu di sini.”",
    "equal": "Sapaan hangat atau genggaman lembut sama baiknya.",
    "embrace": "Jika sama-sama mau, berpelukanlah dalam hening selama dua puluh detik.",
    "nearby": "Duduk berdekatan atau bergandengan tangan sama baiknya.",
    "boundary": "Hanya untuk luka hati yang ringan. Jika ada rasa takut, paksaan, kekerasan, perselingkuhan, pengkhianatan berat, krisis kecanduan, atau rasa tidak aman, berhentilah. Carilah bantuan profesional dan pendampingan pastoral yang bijaksana dengan cara yang aman. Tidak seorang pun wajib bercerita, langsung memaafkan, atau melanjutkan permainan."
  },
  "zh-Hans": {
    "optIn": "每一次都要夫妻双方出于自愿，明确同意才能开始。",
    "leave": "任何一方都可以随时喊停，立刻离开。",
    "warning": "只适合谈小摩擦。若有恐惧、胁迫、严重伤害或安全上的顾虑，请勿使用这项练习。",
    "affection": "亲密的表示是邀请，不是义务。",
    "kiss": "如果彼此都愿意，可以用一个吻说“有你在，真好”。",
    "equal": "温暖地打声招呼或轻轻握一下手，也一样好。",
    "embrace": "如果彼此都愿意，静静地拥抱二十秒。",
    "nearby": "坐在彼此身旁或牵着手，也一样好。",
    "boundary": "只适合谈小摩擦。若有恐惧、胁迫、受虐、外遇、重大背叛、成瘾危机，或你觉得不安全，请先停下来，在安全的情况下寻求专业协助，也向有智慧的牧者寻求关怀与支持。你可以不说，不必被迫当场原谅，也可以随时离开。"
  },
  "ur-Arab": {
    "optIn": "ہر بار آپ دونوں کی آزادانہ رضامندی ضروری ہے۔",
    "leave": "آپ دونوں میں سے کوئی بھی فوراً رک سکتا ہے۔",
    "warning": "صرف معمولی رنجشوں کے لیے۔ اگر خوف، جبر، سنگین نقصان یا سلامتی کا خدشہ ہو تو یہ مشق نہ کریں۔",
    "affection": "محبت کا اظہار ایک دعوت ہے، فرض نہیں۔",
    "kiss": "اگر دونوں چاہیں تو ایک دوسرے کو ایسا بوسہ دیں جس کا مطلب ہو «مجھے خوشی ہے کہ تم یہاں ہو۔»",
    "equal": "گرم جوشی سے سلام کرنا یا ہاتھ ہولے سے دبانا بھی اتنا ہی اچھا ہے۔",
    "embrace": "اگر دونوں چاہیں تو بیس سیکنڈ خاموشی سے گلے ملیں۔",
    "nearby": "پاس بیٹھنا یا ہاتھ تھامنا بھی اتنا ہی اچھا ہے۔",
    "boundary": "صرف معمولی رنجشوں کے لیے۔ اگر خوف، جبر، بدسلوکی، ازدواجی بے وفائی، سنگین دھوکا، نشے کی لت کا بحران یا عدم تحفظ ہو تو کھیل روک دیں۔ محفوظ طریقے سے کسی متعلقہ ماہر کی مدد اور کسی دانش مند پادری کی رہنمائی حاصل کریں۔ کسی پر لازم نہیں کہ وہ کوئی بات ظاہر کرے، کہنے پر فوراً معاف کرے یا کھیل جاری رکھے۔"
  },
  "ja": {
    "optIn": "そのつど、二人とも自分の意思で同意することが必要です。",
    "leave": "どちらもすぐにやめられます。",
    "warning": "小さな行き違いのためのものです。恐れや強制、深刻な被害、安全への不安があるときは行わないでください。",
    "affection": "愛情表現は誘いかけであって、義務ではありません。",
    "kiss": "二人とも望むなら、「ここにいてくれてうれしい」という気持ちを込めてキスをしましょう。",
    "equal": "温かい挨拶や、手をそっと握るのも同じようにすてきです。",
    "embrace": "二人とも望むなら、20秒間そっと抱き合いましょう。",
    "nearby": "そばに座ったり、手をつないだりするのも同じようにすてきです。",
    "boundary": "小さな心の傷だけを扱います。恐れ、強制、虐待、不倫、深刻な裏切り、依存症による危機、安全への不安があるときは中止し、安全を確保した上で専門家の助けと、思慮深い牧師の支えを求めてください。打ち明けることも、求められてすぐに赦すことも、最後まで続けることも、義務ではありません。"
  },
  "ko": {
    "optIn": "매번 두 분 모두 자유롭게 동의해야 합니다.",
    "leave": "누구든지 바로 그만둘 수 있습니다.",
    "warning": "작은 마음의 상처만 다루세요. 두려움이나 강요, 심각한 피해, 안전에 대한 걱정이 있다면 이 활동을 하지 마세요.",
    "affection": "애정 표현은 초대이지 의무가 아닙니다.",
    "kiss": "두 분 다 원하시면 “당신이 여기 있어서 기뻐요”라는 마음으로 입을 맞추세요.",
    "equal": "따뜻한 인사나 손을 살짝 잡아 주는 것도 똑같이 좋습니다.",
    "embrace": "두 분 다 원하시면 20초 동안 말없이 안아 주세요.",
    "nearby": "나란히 앉거나 손을 잡는 것도 똑같이 좋습니다.",
    "boundary": "작은 마음의 상처만 다루세요. 두려움이나 강요, 학대, 외도, 심각한 배신, 중독으로 인한 위기가 있거나 안전하지 않다고 느끼면 멈추세요. 안전한 방법으로 전문가의 도움과 지혜로운 목회자의 돌봄을 구하세요. 누구도 속내를 털어놓거나, 요구에 따라 바로 용서하거나, 끝까지 계속할 의무는 없습니다."
  },
  "am": {
    "optIn": "በእያንዳንዱ ጊዜ ሁለታችሁም በነፃ ፈቃዳችሁ መስማማት አለባችሁ።",
    "leave": "ከሁለታችሁ አንዳችሁም ብትሆኑ ወዲያውኑ ማቆም ትችላላችሁ።",
    "warning": "ይህ ለቀላል ቅሬታዎች ብቻ ነው። ፍርሃት፣ ማስገደድ፣ ከባድ ጉዳት ወይም የደህንነት ስጋት ካለ ይህን መልመጃ አታድርጉ።",
    "affection": "ፍቅርን መግለጽ ግብዣ እንጂ ግዴታ አይደለም።",
    "kiss": "ሁለታችሁም ከፈለጋችሁ «አብረን በመሆናችን ደስ ብሎኛል» የሚል ስሜት በመሳሳም ግለጹ።",
    "equal": "በፍቅር ሰላም መባባል ወይም እጅን በቀስታ መጨበጥም ያንኑ ያህል ጥሩ ነው።",
    "embrace": "ሁለታችሁም ከፈለጋችሁ ለሃያ ሰከንድ ዝም ብላችሁ ተቃቀፉ።",
    "nearby": "ጎን ለጎን መቀመጥ ወይም እጅ ለእጅ መያያዝም ያንኑ ያህል ጥሩ ነው።",
    "boundary": "ይህ ለቀላል ቅሬታዎች ብቻ ነው። ፍርሃት፣ ማስገደድ፣ ግፍ፣ የጋብቻ ታማኝነት ማጉደል፣ ከባድ ክህደት፣ የሱስ ቀውስ ወይም የደህንነት ስጋት ካለ ጨዋታውን አቁሙ። ደህንነታችሁን ጠብቃችሁ ተገቢ የባለሙያ እርዳታና የጥበበኛ የቤተ ክርስቲያን እረኛ እንክብካቤ ፈልጉ። ማንም የግል ጉዳዩን ለመግለጽ፣ ሲጠየቅ ወዲያውኑ ይቅር ለማለት ወይም ጨዋታውን ለመጨረስ አይገደድም።"
  },
  "yo": {
    "optIn": "Ẹ̀yin méjèèjì gbọ́dọ̀ fohùn sí i láìsí ìfipámú ní gbogbo ìgbà.",
    "leave": "Èyíkéyìí nínú yín lè dáwọ́ dúró lẹ́sẹ̀kẹsẹ̀.",
    "warning": "Fún èdè àìyedè kéékèèké nìkan. Bí ẹ̀rù, ìfipámú, ìpalára ńlá tàbí àníyàn nípa ààbò bá wà, ẹ má ṣe eré yìí.",
    "affection": "Ìfihàn ìfẹ́ jẹ́ ìpè, kì í ṣe dandan.",
    "kiss": "Bí ẹ bá jọ fẹ́, ẹ fẹnuko ara yín láti sọ pé “Inú mi dùn pé o wà níbí.”",
    "equal": "Kíkí ara yín pẹ̀lú ìfẹ́ tàbí fífi ọwọ́ rọra di ọwọ́ ẹnìkejì dára bákan náà.",
    "embrace": "Bí ẹ bá jọ fẹ́, ẹ gbá ara yín mọ́ra ní ìdákẹ́jẹ́ fún ìṣẹ́jú àáyá ogún.",
    "nearby": "Jíjókòó lẹ́gbẹ̀ẹ́ ara yín tàbí dídì ọwọ́ ara yín mú dára bákan náà.",
    "boundary": "Fún ìbànújẹ́ kéékèèké nìkan. Bí ẹ̀rù, ìfipámú, ìwà ìkà, àìṣòótọ́ nínú ìgbéyàwó, ìwà ọ̀dàlẹ̀ tó le, ìṣòro ńlá nítorí àṣà búburú tí ó ti di bárakú, tàbí àìní ààbò bá wà, ẹ dá eré dúró. Ẹ wá ìrànlọ́wọ́ lọ́dọ̀ onímọ̀ tó yẹ àti àbójútó lọ́dọ̀ pásítọ̀ ọlọ́gbọ́n ní ọ̀nà tó dájú pé ẹ wà láìléwu. Kò sí ẹni tó ní láti tú àṣírí, dárí jì lẹ́sẹ̀kẹsẹ̀ nítorí a ní kó ṣe bẹ́ẹ̀, tàbí parí eré yìí."
  }
};
  const keys = {
  "A separately chosen Moonlight path for small hurts; both must opt in each time.": "short",
  "Affection is an invitation, not an obligation.": "affection",
  "Bridge of Mercy is an optional Moonlight path. Both can choose it in Tonight’s pace.": "short",
  "Bridge of Mercy is an optional path for small hurts. Both must opt in, and either can leave. Do not use this for fear, coercion, serious harm, or safety concerns.": "short",
  "Bridge of Mercy is an original, optional conversation for small hurts, not a clinically validated REACH exercise. Both spouses must opt in each time, and either can leave at once. Little Foxes addresses small shared habits. Neither is for abuse, fear, coercion, affairs, serious betrayal, an addiction crisis, or feeling unsafe.": "long",
  "Discover mutual invitations. Both spouses opt in.": "mutual",
  "Each spouse must freely opt in again before crossing. It is never a required repair exercise.": "short",
  "For little wounds, not deep ones. Do not use this for abuse, fear, coercion, affairs, serious betrayal, an addiction crisis, or feeling unsafe. Those deserve appropriate professional support and wise pastoral care. No one must disclose, forgive on demand, or finish this encounter.": "boundary",
  "If both welcome it, share a kiss meant to say “I am glad you are here.” A warm greeting or hand squeeze is an equal alternative.": "kiss",
  "If welcomed, share a quiet embrace for twenty seconds. Sitting nearby or holding hands is an equal alternative.": "hug",
  "Offer Bridge of Mercy · an optional Moonlight path for small hurts": "short"
};
  function translations(lang, bridge) {
    const row = lines[lang];
    const join = (...parts)=>parts.join(['zh-Hant','zh-Hans','ja'].includes(lang) ? '' : ' ');
    const mutual = join(row.optIn,row.leave);
    const phrases = {
      mutual, short:join(bridge+' ·',row.warning,mutual), long:join(mutual,row.boundary),
      affection:row.affection, boundary:row.boundary,
      kiss:join(row.kiss,row.equal), hug:join(row.embrace,row.nearby)
    };
    return Object.fromEntries(Object.entries(keys).map(([key,id])=>[key,phrases[id]]));
  }
  // Add an edition here only after review of its intimacy cards and opt-outs.
  const reviewed = new Set(['en']);
  return {lines, translations, reviewed};
})();
