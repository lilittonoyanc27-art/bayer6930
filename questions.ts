export interface QuestionOption {
  key: string;       // 'A' | 'B' | 'C' | 'D' | 'E'
  textEs: string;    // Spanish text
  textHy: string;    // Armenian text
}

export interface Question {
  id: number;
  type: 1 | 2;       // 1 = Conversational / Daily Routine (any chosen is valid representation or multiple/free choice), 2 = Single Correct Answer (A is correct)
  questionEs: string;
  questionHy: string;
  extraContextEs?: string;
  extraContextHy?: string;
  options: QuestionOption[];
}

export const questionsData: Question[] = [
  // ==================== TYPE 1: CONVERSATIONAL ====================
  {
    id: 1,
    type: 1,
    questionEs: "¿Qué haces normalmente en la cocina?",
    questionHy: "Սովորաբար ի՞նչ ես անում խոհանոցում։",
    options: [
      { key: "A", textEs: "Cocino la comida.", textHy: "Ես ուտելիք եմ պատրաստում։" },
      { key: "B", textEs: "Friego los platos.", textHy: "Ես լվանում եմ ամանները։" },
      { key: "C", textEs: "Preparo el desayuno.", textHy: "Ես նախաճաշ եմ պատրաստում։" },
      { key: "D", textEs: "Pongo la mesa.", textHy: "Ես սեղան եմ գցում։" },
      { key: "E", textEs: "Tomo un café.", textHy: "Ես սուրճ եմ խմում։" }
    ]
  },
  {
    id: 2,
    type: 1,
    questionEs: "¿Qué haces cuando estás cansado/a?",
    questionHy: "Ի՞նչ ես անում, երբ հոգնած ես։",
    options: [
      { key: "A", textEs: "Descanso en el sofá.", textHy: "Ես հանգստանում եմ բազմոցին։" },
      { key: "B", textEs: "Duermo un poco.", textHy: "Ես մի քիչ քնում եմ։" },
      { key: "C", textEs: "Escucho música.", textHy: "Ես երաժշտություն եմ լսում։" },
      { key: "D", textEs: "Me relajo en casa.", textHy: "Ես հանգստանում եմ տանը։" },
      { key: "E", textEs: "Veo la tele.", textHy: "Ես հեռուստացույց եմ դիտում։" }
    ]
  },
  {
    id: 3,
    type: 1,
    questionEs: "¿Qué puedes hacer en una biblioteca?",
    questionHy: "Ի՞նչ կարող ես անել գրադարանում։",
    options: [
      { key: "A", textEs: "Puedo leer un libro.", textHy: "Ես կարող եմ գիրք կարդալ։" },
      { key: "B", textEs: "Puedo estudiar.", textHy: "Ես կարող եմ սովորել։" },
      { key: "C", textEs: "Puedo escribir una carta.", textHy: "Ես կարող եմ նամակ գրել։" },
      { key: "D", textEs: "Puedo buscar información.", textHy: "Ես կարող եմ տեղեկություն փնտրել։" },
      { key: "E", textEs: "Puedo hacer ejercicios.", textHy: "Ես կարող եմ վարժություններ անել։" }
    ]
  },
  {
    id: 4,
    type: 1,
    questionEs: "¿Qué llevas en tu bolso?",
    questionHy: "Ի՞նչ ես տանում քո պայուսակում։",
    options: [
      { key: "A", textEs: "Llevo mi teléfono.", textHy: "Ես տանում եմ իմ հեռախոսը։" },
      { key: "B", textEs: "Llevo mi documentación.", textHy: "Ես տանում եմ իմ փաստաթղթերը։" },
      { key: "C", textEs: "Llevo las llaves.", textHy: "Ես տանում եմ բանալիները։" },
      { key: "D", textEs: "Llevo dinero.", textHy: "Ես փող եմ տանում։" },
      { key: "E", textEs: "Llevo una botella de agua.", textHy: "Ես ջրի շիշ եմ տանում։" }
    ]
  },
  {
    id: 6,
    type: 1,
    questionEs: "¿Qué haces por la mañana?",
    questionHy: "Ի՞նչ ես անում առավոտյան։",
    options: [
      { key: "A", textEs: "Me levanto temprano.", textHy: "Ես շուտ եմ արթնանում։" },
      { key: "B", textEs: "Me ducho.", textHy: "Ես լոգանք եմ ընդունում։" },
      { key: "C", textEs: "Desayuno.", textHy: "Ես նախաճաշում եմ։" },
      { key: "D", textEs: "Voy a clase.", textHy: "Ես գնում եմ դասի։" },
      { key: "E", textEs: "Cojo el autobús.", textHy: "Ես ավտոբուս եմ նստում։" }
    ]
  },
  {
    id: 7,
    type: 1,
    questionEs: "¿Qué haces por la noche?",
    questionHy: "Ի՞նչ ես անում երեկոյան / գիշերը։",
    options: [
      { key: "A", textEs: "Ceno con mi familia.", textHy: "Ես ընթրում եմ ընտանիքիս հետ։" },
      { key: "B", textEs: "Veo una película.", textHy: "Ես ֆիլմ եմ դիտում։" },
      { key: "C", textEs: "Leo un libro.", textHy: "Ես գիրք եմ կարդում։" },
      { key: "D", textEs: "Me acuesto tarde.", textHy: "Ես ուշ եմ պառկում քնելու։" },
      { key: "E", textEs: "Escucho música tranquila.", textHy: "Ես հանգիստ երաժշտություն եմ լսում։" }
    ]
  },
  {
    id: 8,
    type: 1,
    questionEs: "¿Qué hay en tu dormitorio?",
    questionHy: "Ի՞նչ կա քո ննջասենյակում։",
    options: [
      { key: "A", textEs: "Hay una cama.", textHy: "Կա մահճակալ։" },
      { key: "B", textEs: "Hay un armario.", textHy: "Կա պահարան։" },
      { key: "C", textEs: "Hay una lámpara.", textHy: "Կա լամպ։" },
      { key: "D", textEs: "Hay un escritorio.", textHy: "Կա գրասեղան։" },
      { key: "E", textEs: "Hay una silla.", textHy: "Կա աթոռ։" }
    ]
  },
  {
    id: 9,
    type: 1,
    questionEs: "¿Qué haces con tus amigos?",
    questionHy: "Ի՞նչ ես անում ընկերներիդ հետ։",
    options: [
      { key: "A", textEs: "Charlamos mucho.", textHy: "Մենք շատ ենք զրուցում։" },
      { key: "B", textEs: "Vamos al cine.", textHy: "Մենք գնում ենք կինոթատրոն։" },
      { key: "C", textEs: "Tomamos algo en un bar.", textHy: "Մենք մի բան ենք խմում բարում։" },
      { key: "D", textEs: "Paseamos por la ciudad.", textHy: "Մենք զբոսնում ենք քաղաքում։" },
      { key: "E", textEs: "Nos divertimos juntos.", textHy: "Մենք միասին զվարճանում ենք։" }
    ]
  },
  {
    id: 10,
    type: 1,
    questionEs: "¿Qué haces cuando tienes tiempo libre?",
    questionHy: "Ի՞նչ ես անում, երբ ազատ ժամանակ ունես։",
    options: [
      { key: "A", textEs: "Leo un libro.", textHy: "Ես գիրք եմ կարդում։" },
      { key: "B", textEs: "Juego a videojuegos.", textHy: "Ես տեսախաղեր եմ խաղում։" },
      { key: "C", textEs: "Voy al gimnasio.", textHy: "Ես գնում եմ մարզասրահ։" },
      { key: "D", textEs: "Escucho música.", textHy: "Ես երաժշտություն եմ լսում։" },
      { key: "E", textEs: "Doy un paseo.", textHy: "Ես զբոսնում եմ։" }
    ]
  },
  {
    id: 11,
    type: 1,
    questionEs: "¿Qué necesitas para estudiar?",
    questionHy: "Ի՞նչ է քեզ պետք սովորելու համար։",
    options: [
      { key: "A", textEs: "Necesito un libro.", textHy: "Ինձ գիրք է պետք։" },
      { key: "B", textEs: "Necesito un cuaderno.", textHy: "Ինձ տետր է պետք։" },
      { key: "C", textEs: "Necesito un bolígrafo.", textHy: "Ինձ գրիչ է պետք։" },
      { key: "D", textEs: "Necesito un ordenador.", textHy: "Ինձ համակարգիչ է պետք։" },
      { key: "E", textEs: "Necesito tiempo.", textHy: "Ինձ ժամանակ է պետք։" }
    ]
  },
  {
    id: 13,
    type: 1,
    questionEs: "¿Qué haces en vacaciones?",
    questionHy: "Ի՞նչ ես անում արձակուրդներին։",
    options: [
      { key: "A", textEs: "Viajo a otro país.", textHy: "Ես ճանապարհորդում եմ ուրիշ երկիր։" },
      { key: "B", textEs: "Voy a la playa.", textHy: "Ես գնում եմ լողափ։" },
      { key: "C", textEs: "Visito a mi familia.", textHy: "Ես այցելում եմ ընտանիքիս։" },
      { key: "D", textEs: "Descanso mucho.", textHy: "Ես շատ եմ հանգստանում։" },
      { key: "E", textEs: "Hago fotos.", textHy: "Ես լուսանկարներ եմ անում։" }
    ]
  },
  {
    id: 14,
    type: 1,
    questionEs: "¿Qué haces en el restaurante?",
    questionHy: "Ի՞նչ ես անում ռեստորանում։",
    options: [
      { key: "A", textEs: "Pido el menú.", textHy: "Ես ճաշացանկ եմ խնդրում։" },
      { key: "B", textEs: "Como un primer plato.", textHy: "Ես առաջին ուտեստն եմ ուտում։" },
      { key: "C", textEs: "Pido agua sin gas.", textHy: "Ես ոչ գազավորված ջուր եմ պատվիրում։" },
      { key: "D", textEs: "Tomo un postre.", textHy: "Ես աղանդեր եմ ուտում։" },
      { key: "E", textEs: "Pago la cuenta.", textHy: "Ես հաշիվն եմ վճարում։" }
    ]
  },
  {
    id: 15,
    type: 1,
    questionEs: "¿Cómo vas al centro?",
    questionHy: "Ինչպե՞ս ես գնում կենտրոն։",
    options: [
      { key: "A", textEs: "Voy a pie.", textHy: "Ես գնում եմ ոտքով։" },
      { key: "B", textEs: "Voy en autobús.", textHy: "Ես գնում եմ ավտոբուսով։" },
      { key: "C", textEs: "Voy en metro.", textHy: "Ես գնում եմ մետրոյով։" },
      { key: "D", textEs: "Voy en coche.", textHy: "Ես գնում եմ մեքենայով։" },
      { key: "E", textEs: "Voy en taxi.", textHy: "Ես գնում եմ տաքսիով։" }
    ]
  },
  {
    id: 16,
    type: 1,
    questionEs: "¿Qué deportes practicas?",
    questionHy: "Ի՞նչ սպորտաձևերով ես զբաղվում։",
    options: [
      { key: "A", textEs: "Practico fútbol.", textHy: "Ես ֆուտբոլով եմ զբաղվում։" },
      { key: "B", textEs: "Juego al baloncesto.", textHy: "Ես բասկետբոլ եմ խաղում։" },
      { key: "C", textEs: "Corro en el parque.", textHy: "Ես վազում եմ այգում։" },
      { key: "D", textEs: "Nado en la piscina.", textHy: "Ես լողում եմ լողավազանում։" },
      { key: "E", textEs: "Voy al gimnasio.", textHy: "Ես գնում եմ մարզասրահ։" }
    ]
  },
  {
    id: 18,
    type: 1,
    questionEs: "¿Qué haces con el ordenador?",
    questionHy: "Ի՞նչ ես անում համակարգչով։",
    options: [
      { key: "A", textEs: "Estudio español.", textHy: "Ես իսպաներեն եմ սովորում։" },
      { key: "B", textEs: "Busco información.", textHy: "Ես տեղեկություն եմ փնտրում։" },
      { key: "C", textEs: "Escribo mensajes.", textHy: "Ես հաղորդագրություններ եմ գրում։" },
      { key: "D", textEs: "Veo vídeos.", textHy: "Ես տեսանյութեր եմ դիտում։" },
      { key: "E", textEs: "Trabajo.", textHy: "Ես աշխատում եմ։" }
    ]
  },
  {
    id: 20,
    type: 1,
    questionEs: "¿Qué haces antes de viajar?",
    questionHy: "Ի՞նչ ես անում ճանապարհորդելուց առաջ։",
    options: [
      { key: "A", textEs: "Preparo la maleta.", textHy: "Ես պատրաստում եմ ճամպրուկը։" },
      { key: "B", textEs: "Busco el pasaporte.", textHy: "Ես փնտրում եմ անձնագիրը։" },
      { key: "C", textEs: "Reservo un hotel.", textHy: "Ես հյուրանոց եմ ամրագրում։" },
      { key: "D", textEs: "Compro un billete.", textHy: "Ես տոմս եմ գնում։" },
      { key: "E", textEs: "Facturo el equipaje.", textHy: "Ես հանձնում եմ ուղեբեռը։" }
    ]
  },

  // ==================== TYPE 2: VOCABULARY, SYNONYMS, ANTONYMS ====================
  // (Option A is always the correct one among A,B,C,D,E)
  {
    id: 102,
    type: 2,
    questionEs: "¿Cuál es el antónimo de caro?",
    questionHy: "Ո՞րն է caro բառի հականիշը։",
    extraContextEs: "caro — թանկ",
    extraContextHy: "caro — թանկ",
    options: [
      { key: "A", textEs: "barato", textHy: "էժան" },
      { key: "B", textEs: "grande", textHy: "մեծ" },
      { key: "C", textEs: "difícil", textHy: "դժվար" },
      { key: "D", textEs: "rápido", textHy: "արագ" },
      { key: "E", textEs: "oscuro", textHy: "մուգ" }
    ]
  },
  {
    id: 103,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra pasaporte?",
    questionHy: "Pasaporte բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "pasaporte — անձնագիր",
    extraContextHy: "pasaporte — անձնագիր",
    options: [
      { key: "A", textEs: "Viaje", textHy: "ճանապարհորդություն" },
      { key: "B", textEs: "Comida", textHy: "ուտելիք" },
      { key: "C", textEs: "Familia", textHy: "ընտանիք" },
      { key: "D", textEs: "Ropa", textHy: "հագուստ" },
      { key: "E", textEs: "Casa", textHy: "տուն" }
    ]
  },
  {
    id: 104,
    type: 2,
    questionEs: "¿Cuál es el antónimo de alto?",
    questionHy: "Ո՞րն է alto բառի հականիշը։",
    extraContextEs: "alto — բարձրահասակ",
    extraContextHy: "alto — բարձրահասակ",
    options: [
      { key: "A", textEs: "bajo", textHy: "ցածրահասակ" },
      { key: "B", textEs: "joven", textHy: "երիտասարդ" },
      { key: "C", textEs: "alegre", textHy: "ուրախ" },
      { key: "D", textEs: "fuerte", textHy: "ուժեղ" },
      { key: "E", textEs: "nuevo", textHy: "նոր" }
    ]
  },
  {
    id: 105,
    type: 2,
    questionEs: "¿Cuál es el sinónimo de habitación?",
    questionHy: "Ո՞րն է habitación բառի հոմանիշը։",
    extraContextEs: "habitación — սենյակ",
    extraContextHy: "habitación — սենյակ",
    options: [
      { key: "A", textEs: "cuarto", textHy: "սենյակ" },
      { key: "B", textEs: "calle", textHy: "փողոց" },
      { key: "C", textEs: "coche", textHy: "մեքենա" },
      { key: "D", textEs: "plato", textHy: "ափսե / ուտեստ" },
      { key: "E", textEs: "tienda", textHy: "խանութ" }
    ]
  },
  {
    id: 106,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra camiseta?",
    questionHy: "Camiseta բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "camiseta — շապիկ",
    extraContextHy: "camiseta — շապիկ",
    options: [
      { key: "A", textEs: "Ropa", textHy: "հագուստ" },
      { key: "B", textEs: "Transporte", textHy: "տրանսպորտ" },
      { key: "C", textEs: "Tiempo", textHy: "եղանակ / ժամանակ" },
      { key: "D", textEs: "Estudios", textHy: "ուսում" },
      { key: "E", textEs: "Familia", textHy: "ընտանիք" }
    ]
  },
  {
    id: 107,
    type: 2,
    questionEs: "¿Cuál es el antónimo de triste?",
    questionHy: "Ո՞րն է triste բառի հականիշը։",
    extraContextEs: "triste — տխուր",
    extraContextHy: "triste — տխուր",
    options: [
      { key: "A", textEs: "alegre", textHy: "ուրախ" },
      { key: "B", textEs: "cansado", textHy: "հոգնած" },
      { key: "C", textEs: "tímido", textHy: "ամաչկոտ" },
      { key: "D", textEs: "pobre", textHy: "աղքատ" },
      { key: "E", textEs: "débil", textHy: "թույլ" }
    ]
  },
  {
    id: 108,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra zanahoria?",
    questionHy: "Zanahoria բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "zanahoria — գազար",
    extraContextHy: "zanahoria — գազար",
    options: [
      { key: "A", textEs: "Verdura", textHy: "բանջարեղեն" },
      { key: "B", textEs: "Ropa", textHy: "հագուստ" },
      { key: "C", textEs: "Profesión", textHy: "մասնագիտություն" },
      { key: "D", textEs: "Ciudad", textHy: "քաղաք" },
      { key: "E", textEs: "Deporte", textHy: "սպորտ" }
    ]
  },
  {
    id: 109,
    type: 2,
    questionEs: "¿Cuál es el antónimo de nuevo?",
    questionHy: "Ո՞րն է nuevo բառի հականիշը։",
    extraContextEs: "nuevo — նոր",
    extraContextHy: "nuevo — նոր",
    options: [
      { key: "A", textEs: "viejo", textHy: "հին / ծեր" },
      { key: "B", textEs: "fácil", textHy: "հեշտ" },
      { key: "C", textEs: "blanco", textHy: "սպիտակ" },
      { key: "D", textEs: "rápido", textHy: "արագ" },
      { key: "E", textEs: "abierto", textHy: "բաց" }
    ]
  },
  {
    id: 110,
    type: 2,
    questionEs: "¿Cuál es el sinónimo de contento?",
    questionHy: "Ո՞րն է contento բառի հոմանիշը։",
    extraContextEs: "contento — ուրախ / գոհ",
    extraContextHy: "contento — ուրախ / գոհ",
    options: [
      { key: "A", textEs: "alegre", textHy: "ուրախ" },
      { key: "B", textEs: "triste", textHy: "տխուր" },
      { key: "C", textEs: "caro", textHy: "թանկ" },
      { key: "D", textEs: "feo", textHy: "տգեղ" },
      { key: "E", textEs: "vacío", textHy: "դատարկ" }
    ]
  },
  {
    id: 111,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra autobús?",
    questionHy: "Autobús բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "autobús — ավտոբուս",
    extraContextHy: "autobús — ավտոբուս",
    options: [
      { key: "A", textEs: "Transporte", textHy: "տրանսպորտ" },
      { key: "B", textEs: "Comida", textHy: "ուտելիք" },
      { key: "C", textEs: "Familia", textHy: "ընտանիք" },
      { key: "D", textEs: "Casa", textHy: "տուն" },
      { key: "E", textEs: "Color", textHy: "գույն" }
    ]
  },
  {
    id: 112,
    type: 2,
    questionEs: "¿Cuál es el antónimo de dentro de?",
    questionHy: "Ո՞րն է dentro de արտահայտության հականիշը։",
    extraContextEs: "dentro de — ներսում",
    extraContextHy: "dentro de — ներսում",
    options: [
      { key: "A", textEs: "fuera de", textHy: "դուրս / դրսում" },
      { key: "B", textEs: "al lado", textHy: "կողքին" },
      { key: "C", textEs: "encima de", textHy: "վրա / վերևում" },
      { key: "D", textEs: "detrás de", textHy: "հետևում" },
      { key: "E", textEs: "delante de", textHy: "առջևում" }
    ]
  },
  {
    id: 115,
    type: 2,
    questionEs: "¿Cuál es el sinónimo de móvil?",
    questionHy: "Ո՞րն է móvil բառի հոմանիշը։",
    extraContextEs: "móvil — բջջային հեռախոս",
    extraContextHy: "móvil — բջջային հեռախոս",
    options: [
      { key: "A", textEs: "teléfono", textHy: "հեռախոս" },
      { key: "B", textEs: "ordenador", textHy: "համակարգիչ" },
      { key: "C", textEs: "pantalla", textHy: "էկրան" },
      { key: "D", textEs: "cámara", textHy: "լուսանկարչական ապարատ" },
      { key: "E", textEs: "tecla", textHy: "ստեղն" }
    ]
  },
  {
    id: 116,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra fútbol?",
    questionHy: "Fútbol բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "fútbol — ֆուտբոլ",
    extraContextHy: "fútbol — ֆուտբոլ",
    options: [
      { key: "A", textEs: "Deporte", textHy: "սպորտ" },
      { key: "B", textEs: "Casa", textHy: "տուն" },
      { key: "C", textEs: "Profesión", textHy: "մասնագիտություն" },
      { key: "D", textEs: "Tiempo", textHy: "եղանակ" },
      { key: "E", textEs: "Comida", textHy: "ուտելիք" }
    ]
  },
  {
    id: 117,
    type: 2,
    questionEs: "¿Cuál es el antónimo de rápido?",
    questionHy: "Ո՞րն է rápido բառի հականիշը։",
    extraContextEs: "rápido — արագ",
    extraContextHy: "rápido — արագ",
    options: [
      { key: "A", textEs: "despacio", textHy: "դանդաղ" },
      { key: "B", textEs: "pronto", textHy: "շուտով / արագ" },
      { key: "C", textEs: "tarde", textHy: "ուշ" },
      { key: "D", textEs: "fuerte", textHy: "ուժեղ" },
      { key: "E", textEs: "grande", textHy: "մեծ" }
    ]
  },
  {
    id: 118,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra examen?",
    questionHy: "Examen բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "examen — քննություն",
    extraContextHy: "examen — քննություն",
    options: [
      { key: "A", textEs: "Estudios", textHy: "ուսում" },
      { key: "B", textEs: "Viaje", textHy: "ճանապարհորդություն" },
      { key: "C", textEs: "Comida", textHy: "ուտելիք" },
      { key: "D", textEs: "Familia", textHy: "ընտանիք" },
      { key: "E", textEs: "Animales", textHy: "կենդանիներ" }
    ]
  },
  {
    id: 119,
    type: 2,
    questionEs: "¿Cuál es el antónimo de fácil?",
    questionHy: "Ո՞րն է fácil բառի հականիշը։",
    extraContextEs: "fácil — հեշտ",
    extraContextHy: "fácil — հեշտ",
    options: [
      { key: "A", textEs: "difícil", textHy: "դժվար" },
      { key: "B", textEs: "feliz", textHy: "երջանիկ" },
      { key: "C", textEs: "claro", textHy: "պարզ / բաց գույնի" },
      { key: "D", textEs: "útil", textHy: "օգտակար" },
      { key: "E", textEs: "frecuente", textHy: "հաճախակի" }
    ]
  },
  {
    id: 120,
    type: 2,
    questionEs: "¿A qué tema pertenece la palabra perro?",
    questionHy: "Perro բառը ո՞ր թեմային է պատկանում։",
    extraContextEs: "perro — շուն",
    extraContextHy: "perro — շուն",
    options: [
      { key: "A", textEs: "Animales", textHy: "կենդանիներ" },
      { key: "B", textEs: "Colores", textHy: "գույներ" },
      { key: "C", textEs: "Ropa", textHy: "հագուստ" },
      { key: "D", textEs: "Ciudad", textHy: "քաղաք" },
      { key: "E", textEs: "Profesiones", textHy: "մասնագիտություններ" }
    ]
  }
];

// We can slice these to create 5 distinct, well-rounded exam tickets.
// Each ticket has 3 conversational questions (Type 1) and 3 vocabulary questions (Type 2).
// Total 6 questions per ticket, creating a highly professional 5-ticket exam structure.

export interface Ticket {
  id: number;
  nameHy: string;
  nameEs: string;
  questions: Question[];
}

export const examTickets: Ticket[] = [
  {
    id: 1,
    nameHy: "Տոմս 1",
    nameEs: "Billete 1",
    questions: [
      questionsData[0], // Q1
      questionsData[1], // Q2
      questionsData[2], // Q3
      questionsData[16], // Q102
      questionsData[17], // Q103
      questionsData[18], // Q104
    ]
  },
  {
    id: 2,
    nameHy: "Տոմս 2",
    nameEs: "Billete 2",
    questions: [
      questionsData[3], // Q4
      questionsData[4], // Q6
      questionsData[5], // Q7
      questionsData[19], // Q105
      questionsData[20], // Q106
      questionsData[21], // Q107
    ]
  },
  {
    id: 3,
    nameHy: "Տոմս 3",
    nameEs: "Billete 3",
    questions: [
      questionsData[6], // Q8
      questionsData[7], // Q9
      questionsData[8], // Q10
      questionsData[22], // Q108
      questionsData[23], // Q109
      questionsData[24], // Q110
    ]
  },
  {
    id: 4,
    nameHy: "Տոմս 4",
    nameEs: "Billete 4",
    questions: [
      questionsData[9], // Q11
      questionsData[10], // Q13
      questionsData[11], // Q14
      questionsData[25], // Q111
      questionsData[26], // Q112
      questionsData[27], // Q115
    ]
  },
  {
    id: 5,
    nameHy: "Տոմս 5",
    nameEs: "Billete 5",
    questions: [
      questionsData[12], // Q15
      questionsData[13], // Q16
      questionsData[14], // Q18
      questionsData[28], // Q116
      questionsData[29], // Q117
      questionsData[30], // Q118
    ]
  },
  {
    id: 6,
    nameHy: "Տոմս 6",
    nameEs: "Billete 6",
    questions: [
      questionsData[15], // Q20
      questionsData[0],  // Q1 repeat or fallback so tickets are fully sized
      questionsData[1],  // Q2 repeat or fallback
      questionsData[31], // Q119
      questionsData[32], // Q120
      questionsData[16], // Q102 repeat
    ]
  }
];
