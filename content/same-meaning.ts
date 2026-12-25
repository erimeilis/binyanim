import type { Lang } from '@/src/shared/lang';

/**
 * Why two or more verbs of one root have the same meaning: what separates them, or that nothing does.
 * Shown under the title of each verb of the group that shares a meaning with another in the page's language. `verbs` are
 * `<slug>:<active|passive>`, as in content/meanings/verbs; a verb is in one group only. A language has a comment only where
 * the meanings overlap in it: a meaning that is split in English can be one word in Ukrainian or Romanian, and the other
 * way round. The sync lists every pair without one.
 */
export interface SameMeaning extends Readonly<Partial<Record<Lang, string>>> {
  readonly verbs: readonly string[];
}

export const SAME_MEANING: readonly SameMeaning[] = [
  // אבד
  {
    verbs: ["58-leabed:passive", "6074-lehaavid:passive", "56-leevod:active", "57-leheaved:active"],
    en: "לֶאֱבֹד and לְהֵאָבֵד mean getting lost or perishing with no one named as the cause; לֶאֱבֹד also covers straying. אֻבַּד and הָאֳבַד are passives, where someone or something causes it: אֻבַּד goes with Pi'el, הָאֳבַד with Hif'il.",
    uk: "לֶאֱבֹד і לְהֵאָבֵד означають, що хтось або щось губиться чи гине саме; לֶאֱבֹד ще й «блукати». אֻבַּד і הָאֳבַד є пасивами, тобто це спричинив хтось або щось: אֻבַּד належить до Піʼель, הָאֳבַד до Гіфʼіль.",
    ro: "לֶאֱבֹד și לְהֵאָבֵד arată că cineva sau ceva se pierde ori piere de la sine; לֶאֱבֹד înseamnă și a se rătăci. אֻבַּד și הָאֳבַד sunt pasive, deci cineva sau ceva provoacă pierderea: אֻבַּד ține de Pi'el, הָאֳבַד de Hif'il.",
  },
  {
    verbs: ["58-leabed:active", "6074-lehaavid:active"],
    en: "לְאַבֵּד most often means to lose something, and only sometimes to destroy it. לְהַאֲבִיד has only the harsher sense: to destroy, to bring total loss.",
    uk: "לְאַבֵּד найчастіше означає «втрачати» і лише інколи «знищувати». לְהַאֲבִיד має тільки суворіше значення: знищувати, завдавати цілковитої втрати.",
    ro: "לְאַבֵּד înseamnă cel mai des „a pierde” și doar uneori „a distruge”. לְהַאֲבִיד are numai sensul mai dur: a distruge, a provoca o pierdere totală.",
  },
  // אבל
  {
    verbs: ["3967-leevol:active", "62-lehitabel:active"],
    en: "The two mean the same. לְהִתְאַבֵּל is the usual verb; לֶאֱבֹל is literary.",
    uk: "Значення однакове. לְהִתְאַבֵּל є звичайним дієсловом, а לֶאֱבֹל літературне.",
    ro: "Cele două înseamnă același lucru. לְהִתְאַבֵּל este verbul obișnuit, iar לֶאֱבֹל este literar.",
  },
  // אבק
  {
    verbs: ["64-leheavek:active", "3681-lehitabek:active"],
    en: "The meanings overlap. לְהֵאָבֵק is the usual verb for any struggle, including a struggle for a goal; לְהִתְאַבֵּק is mostly physical wrestling, as in the sport.",
    uk: "Значення перетинаються. לְהֵאָבֵק уживають про будь-яку боротьбу, зокрема й за якусь мету; לְהִתְאַבֵּק здебільшого означає фізичну боротьбу, як у спорті.",
    ro: "Sensurile se suprapun. לְהֵאָבֵק se folosește pentru orice luptă, inclusiv pentru un scop; לְהִתְאַבֵּק înseamnă mai ales lupta corp la corp, ca în sport.",
  },
  // אגד
  {
    verbs: ["4173-leaged:passive", "4172-leegod:active", "4173-leaged:active", "4174-leheaged:active", "4175-lehitaged:active"],
    en: "לְאַגֵּד is to unite people or things; לֶאֱגֹד is its literary counterpart, also used for tying things up. אֻגַּד means someone united them. לְהִתְאַגֵּד is said of people who unite by their own choice, for example in a union; לְהֵאָגֵד is simply to be or become bound together.",
    uk: "לְאַגֵּד означає обʼєднувати когось чи щось; לֶאֱגֹד є книжним відповідником, також про вʼязання докупи. אֻגַּד означає, що їх хтось обʼєднав. לְהִתְאַגֵּד кажуть про людей, які обʼєднуються з власної волі, наприклад у спілку; לְהֵאָגֵד означає просто звʼязуватися в одне ціле.",
    ro: "לְאַגֵּד înseamnă a uni oameni sau lucruri; לֶאֱגֹד este perechea lui livrescă, folosită și pentru a lega ceva strâns. אֻגַּד arată că cineva i-a unit. לְהִתְאַגֵּד se spune despre oameni care se unesc din proprie voință, de exemplu într-un sindicat; לְהֵאָגֵד înseamnă doar a fi legat laolaltă.",
  },
  // אגף
  {
    verbs: ["3889-leegof:active", "3890-leagef:active"],
    en: "The two mean the same and both take an object, the force being outflanked; לְאַגֵּף is the usual verb today, לֶאֱגֹף is much less common.",
    uk: "Значення однакове, і обидва мають додаток: того, кого обходять. Сьогодні звичайне дієслово — לְאַגֵּף, а לֶאֱגֹף трапляється значно рідше.",
    ro: "Cele două înseamnă același lucru și ambele au un obiect: forța care este flancată. Verbul obișnuit azi este לְאַגֵּף, iar לֶאֱגֹף este mult mai puțin folosit.",
  },
  // אדה
  {
    verbs: ["5467-leadot:active", "2571-lehitadot:active"],
    en: "לְאַדּוֹת is to turn a liquid into vapour, or to cook something gently; לְהִתְאַדּוֹת is what the liquid does by itself, and also to vanish.",
  },
  // אורר
  {
    verbs: ["73-leavrer:passive", "74-lehitavrer:active"],
    en: "אֻוְרַר is the passive: someone airs the room or the clothes. לְהִתְאַוְרֵר is to air out without naming who does it, and it is also what a person does when going out for fresh air.",
  },
  // אזן
  {
    verbs: ["79-leazen:passive", "79-leazen:active", "80-lehitazen:active"],
    en: "לְאַזֵּן is to balance something, and אֻזַּן is its passive: someone or something balanced it. לְהִתְאַזֵּן has no object: a thing or a person comes into balance.",
    uk: "לְאַזֵּן означає врівноважувати щось, а אֻזַּן є його пасивом: це хтось або щось урівноважило. לְהִתְאַזֵּן не має додатка: хтось чи щось саме приходить у рівновагу.",
    ro: "לְאַזֵּן înseamnă a echilibra ceva, iar אֻזַּן este pasivul lui: cineva sau ceva l-a echilibrat. לְהִתְאַזֵּן nu are complement: cineva sau ceva își găsește singur echilibrul.",
  },
  // אחד
  {
    verbs: ["83-leached:passive", "4193-lehaachid:passive", "83-leached:active", "84-lehitached:active"],
    en: "לְאַחֵד is to unite others, and אֻחַד is its passive: someone unites them. לְהִתְאַחֵד is to unite by themselves, with one another. הָאֳחַד is the passive of לְהַאֲחִיד: things are made uniform, not just joined together.",
    uk: "לְאַחֵד означає обʼєднувати інших, а אֻחַד є пасивом до нього: їх хтось обʼєднує. לְהִתְאַחֵד означає обʼєднуватися самим, одне з одним. הָאֳחַד є пасивом до לְהַאֲחִיד: щось роблять однаковим, а не просто поєднують.",
    ro: "לְאַחֵד înseamnă a-i uni pe alții, iar אֻחַד este pasivul lui: cineva îi unește. לְהִתְאַחֵד înseamnă a se uni ei înșiși, unul cu altul. הָאֳחַד este pasivul lui לְהַאֲחִיד: lucrurile sunt făcute uniforme, nu doar reunite.",
  },
  // אחר
  {
    verbs: ["88-leacher:active", "20-lehitacher:active"],
    en: "The meanings overlap. לְאַחֵר is the everyday verb for being late; לְהִתְאַחֵר is less common and leans towards getting delayed.",
    uk: "Значення перетинаються. לְאַחֵר є звичайним дієсловом для запізнення; לְהִתְאַחֵר трапляється рідше і ближче до «затримуватися».",
    ro: "Sensurile se suprapun. לְאַחֵר este verbul obișnuit pentru a întârzia; לְהִתְאַחֵר este mai rar și se apropie de ideea de a fi reținut, a zăbovi.",
  },
  // אכזב
  {
    verbs: ["94-leachzev:passive", "95-lehitachzev:active"],
    en: "אֻכְזַב is a pure passive: someone or something let the person down. לְהִתְאַכְזֵב describes the person's own reaction, becoming disappointed.",
    ro: "אֻכְזַב este un pasiv pur: cineva sau ceva a dezamăgit persoana. לְהִתְאַכְזֵב descrie reacția persoanei înseși, faptul că ajunge dezamăgită.",
  },
  // אכסן
  {
    verbs: ["101-leachsen:active", "102-lehitachsen:active"],
    en: "לְאַכְסֵן is to give someone a place to stay; לְהִתְאַכְסֵן is to stay somewhere as a guest.",
  },
  // אלץ
  {
    verbs: ["109-lealetz:passive", "108-lehealetz:active"],
    uk: "אֻלַּץ — це пасив: хтось змушує людину. לְהֵאָלֵץ означає, що людина мусить щось зробити, часто просто через обставини.",
  },
  // אמן
  {
    verbs: ["6036-leamen:active", "115-lehitamen:active"],
    en: "לְאַמֵּן is to train someone else, as a coach does; לְהִתְאַמֵּן is to train yourself, to practise.",
  },
  // אמת
  {
    verbs: ["120-leamet:passive", "121-lehitamet:active"],
    en: "אֻמַּת is the passive of לְאַמֵּת: someone checks a thing and confirms it. לְהִתְאַמֵּת is said of something that proves true, like a fear or a rumour.",
  },
  // אסף
  {
    verbs: ["129-leheasef:active", "130-lehitasef:active"],
    uk: "לְהִתְאַסֵּף кажуть про людей, які самі сходяться разом. לְהֵאָסֵף ближче до пасиву: когось або щось збирають докупи.",
  },
  // אפס
  {
    verbs: ["140-leapes:passive", "3942-lehitapes:active"],
    en: "אֻפַּס is a pure passive: someone reset or nullified the thing. לְהִתְאַפֵּס can also happen by itself, as when a device goes back to zero, and in slang it means pulling oneself together.",
    ro: "אֻפַּס este un pasiv pur: cineva a resetat sau a anulat ceva. לְהִתְאַפֵּס se poate petrece și de la sine, de exemplu la un aparat, iar în argou înseamnă a-și veni în fire.",
  },
  // ארך
  {
    verbs: ["157-lehaarich:passive", "156-leeroch:active", "158-lehitarech:active"],
    en: "לֶאֱרֹךְ simply says how long something lasts. לְהִתְאָרֵךְ is to grow longer or drag on by itself, while הָאֳרַךְ is the passive: someone extended it.",
    uk: "לֶאֱרֹךְ просто каже, скільки щось триває. לְהִתְאָרֵךְ означає ставати довшим, затягуватися само собою, а הָאֳרַךְ є пасивом: хтось це продовжив.",
    ro: "לֶאֱרֹךְ spune doar cât durează ceva. לְהִתְאָרֵךְ înseamnă a deveni mai lung, a se prelungi de la sine, iar הָאֳרַךְ este pasivul: cineva a prelungit acel lucru.",
  },
  // ארע
  {
    verbs: ["159-learea:passive", "159-learea:active"],
    en: "The two mean the same: something happens. לְאָרֵעַ is the usual verb; אֹרַע is a passive form used in the same sense.",
    uk: "Обидва дієслова означають те саме: щось трапляється. לְאָרֵעַ — звичайне дієслово, а אֹרַע — пасивна форма з тим самим значенням.",
    ro: "Cele două înseamnă același lucru: ceva se întâmplă. לְאָרֵעַ este verbul obișnuit, iar אֹרַע este o formă pasivă folosită cu același sens.",
  },
  // ארר
  {
    verbs: ["2732-laor:active", "2731-learer:active"],
    en: "Both take an object and mean the same; neither is everyday Hebrew. לָאֹר is the biblical Pa'al verb, לְאָרֵר is an archaic Pi'el one.",
    uk: "Обидва мають додаток і означають те саме, але в щоденній мові не вживаються. לָאֹר є біблійним дієсловом породи Пааль, לְאָרֵר архаїчним дієсловом породи Піʼель.",
    ro: "Ambele au complement și înseamnă același lucru; niciunul nu ține de limba de zi cu zi. לָאֹר este verbul biblic din Pa'al, לְאָרֵר este unul arhaic din Pi'el.",
  },
  // אשׁם
  {
    verbs: ["162-lehaashim:passive", "161-leheashem:active"],
    en: "הָאֳשַׁם is the plain passive of לְהַאֲשִׁים: someone accuses a person. לְהֵאָשֵׁם is Nif'al with nearly the same meaning, and it also covers being held liable for something.",
    uk: "הָאֳשַׁם є прямим пасивом до לְהַאֲשִׁים: хтось когось звинувачує. לְהֵאָשֵׁם є Ніфʼалем із майже тим самим значенням, але охоплює і притягнення до відповідальності.",
    ro: "הָאֳשַׁם este pasivul propriu-zis al lui לְהַאֲשִׁים: cineva acuză o persoană. לְהֵאָשֵׁם este Nif'al cu aproape același sens, dar cuprinde și tragerea la răspundere.",
  },
  // באר
  {
    verbs: ["169-levaer:passive", "5335-lehitbaer:active"],
    en: "בֹּאַר means that someone explained the matter. With לְהִתְבָּאֵר the matter becomes clear, and nobody has to be named as explaining it.",
  },
  // בדד
  {
    verbs: ["2724-levaded:passive", "171-levoded:passive"],
    en: "Both are Pu'al passives, but of different verbs: בֻּדַּד belongs to לְבַדֵּד and is about electrical insulation, while בּוֹדַד belongs to לְבוֹדֵד and is about keeping someone or something apart.",
    uk: "Обидва — пасиви Пуʼаль, але від різних дієслів: בֻּדַּד — від לְבַדֵּד, про електричну ізоляцію, а בּוֹדַד — від לְבוֹדֵד, про відокремлення когось або чогось від решти.",
    ro: "Ambele sunt pasive Pu'al, dar ale unor verbe diferite: בֻּדַּד ține de לְבַדֵּד și privește izolarea electrică, iar בּוֹדַד ține de לְבוֹדֵד și privește separarea cuiva sau a ceva de rest.",
  },
  {
    verbs: ["2724-levaded:active", "171-levoded:active"],
    en: "Both are Pi'el verbs with an object. לְבַדֵּד is the technical one, for insulating against electricity; לְבוֹדֵד is to set someone or something apart from the rest.",
    uk: "Обидва дієслова належать до Піʼель і мають додаток. לְבַדֵּד є технічним: ізолювати від електрики; לְבוֹדֵד означає відокремити когось або щось від решти.",
    ro: "Ambele sunt verbe Pi'el cu complement direct. לְבַדֵּד este cel tehnic, pentru izolarea electrică; לְבוֹדֵד înseamnă a separa pe cineva sau ceva de rest.",
  },
  // בדה
  {
    verbs: ["173-livdot:active", "2733-levadot:active"],
    en: "The two mean the same. לִבְדּוֹת (Pa'al) is the usual verb; לְבַדּוֹת (Pi'el) is rare.",
    uk: "Значення в них однакове. לִבְדּוֹת (Пааль) — звичайне дієслово, а לְבַדּוֹת (Піʼель) трапляється рідко.",
    ro: "Cele două înseamnă același lucru. לִבְדּוֹת (Pa'al) este verbul obișnuit, iar לְבַדּוֹת (Pi'el) este rar.",
  },
  // בדל
  {
    verbs: ["2585-levadel:passive", "176-lehavdil:passive", "175-lehibadel:active", "5404-lehitbadel:active"],
    en: "Two are pure passives: בֻּדַּל belongs to לְבַדֵּל (to isolate), הֻבְדַּל to לְהַבְדִּיל (to separate, to distinguish). The other two need no doer: לְהִבָּדֵל is to separate or be different, and לְהִתְבַּדֵּל is also to keep oneself apart from others.",
    uk: "Два дієслова є чистими пасивами: בֻּדַּל від לְבַדֵּל (ізолювати), הֻבְדַּל від לְהַבְדִּיל (відділяти, відрізняти). Два інші не потребують виконавця: לְהִבָּדֵל означає відокремлюватися або відрізнятися, а לְהִתְבַּדֵּל ще й триматися осторонь від інших.",
    ro: "Două sunt pasive pure: בֻּדַּל ține de לְבַדֵּל (a izola), הֻבְדַּל de לְהַבְדִּיל (a separa, a deosebi). Celelalte două nu cer un autor: לְהִבָּדֵל înseamnă a se separa sau a fi diferit, iar לְהִתְבַּדֵּל și a se ține deoparte de ceilalți.",
  },
  {
    verbs: ["2585-levadel:active", "176-lehavdil:active"],
    en: "Both take an object. לְבַדֵּל is to set something apart from the rest, to isolate it; לְהַבְדִּיל is to separate things and also to tell them apart.",
    ro: "Ambele cer un obiect. לְבַדֵּל înseamnă a izola ceva de rest; לְהַבְדִּיל înseamnă a separa lucruri, dar și a le deosebi unul de altul.",
  },
  // בהל
  {
    verbs: ["7065-livhol:active", "182-lehibahel:active"],
    en: "The meaning is much the same. לְהִבָּהֵל is the everyday verb for taking fright; לִבְהֹל is literary.",
    uk: "Значення майже те саме. לְהִבָּהֵל є звичайним дієсловом для раптового переляку; לִבְהֹל належить до книжної мови.",
    ro: "Sensul este aproape același. לְהִבָּהֵל este verbul obișnuit pentru a se speria; לִבְהֹל este livresc.",
  },
  // בהק
  {
    verbs: ["184-livhok:active", "185-lehavhik:active"],
    en: "Both can describe a thing that shines by itself. Only לְהַבְהִיק can also take an object: to make something shine by polishing it.",
    ro: "Ambele pot descrie ceva care strălucește de la sine. Numai לְהַבְהִיק poate avea și un obiect: a face ceva să strălucească, lustruindu-l.",
  },
  // בוך
  {
    verbs: ["189-lehavich:passive", "3963-lehiboch:active"],
    en: "הוּבַךְ is the passive of לְהָבִיךְ: someone or something embarrassed the person. לְהִבּוֹךְ describes the person's own confusion, without pointing to who caused it.",
    ro: "הוּבַךְ este pasivul lui לְהָבִיךְ: cineva sau ceva a stânjenit persoana. לְהִבּוֹךְ descrie starea persoanei, fără să arate cine a provocat-o.",
  },
  // בושׁ
  {
    verbs: ["193-levoshesh:passive", "193-levoshesh:active"],
    en: "לְבוֹשֵׁשׁ is the verb to use: someone is late. בּוֹשַׁשׁ is its passive form, but being late is not done to anyone, so it is rarely used.",
    uk: "Уживають לְבוֹשֵׁשׁ: хтось запізнюється. בּוֹשַׁשׁ — його пасивна форма, але запізнення ні на кого не спрямоване, тож вона рідковживана.",
    ro: "Verbul folosit este לְבוֹשֵׁשׁ: cineva întârzie. בּוֹשַׁשׁ este forma lui pasivă, dar întârzierea nu are un obiect, așa că forma este rar folosită.",
  },
  // בזבז
  {
    verbs: ["196-levazbez:passive", "197-lehitbazbez:active"],
    en: "בֻּזְבַּז is the passive of לְבַזְבֵּז: someone wasted it. לְהִתְבַּזְבֵּז is to go to waste, without saying who is to blame.",
  },
  // בטח
  {
    verbs: ["212-levateach:passive", "213-lehavtiach:passive"],
    ro: "בֻּטַּח este pasivul lui לְבַטֵּחַ și se referă la o poliță de asigurare. הֻבְטַח este pasivul lui לְהַבְטִיחַ: ceva este promis sau garantat de cineva.",
  },
  {
    verbs: ["212-levateach:active", "213-lehavtiach:active"],
    ro: "לְבַטֵּחַ ține de asigurări: a asigura pe cineva sau ceva printr-o poliță. לְהַבְטִיחַ înseamnă a garanta că ceva se va întâmpla sau a promite.",
  },
  // בטל
  {
    verbs: ["214-levatel:passive", "215-lehitbatel:active", "5723-lehitbatel:active"],
    en: "בֻּטַּל is a pure passive: someone cancelled the thing. לְהִתְבַּטֵּל can mean that something becomes void, but of a person it means to idle or to belittle oneself; it is one verb, listed twice with different senses.",
    uk: "בֻּטַּל — чистий пасив: хтось щось скасував. לְהִתְבַּטֵּל може означати, що щось втрачає чинність, а про людину — байдикувати або применшувати себе; це одне дієслово, подане двічі з різними значеннями.",
    ro: "בֻּטַּל este un pasiv pur: cineva a anulat ceva. לְהִתְבַּטֵּל poate însemna că ceva își pierde valabilitatea, iar despre o persoană, a lenevi sau a se subaprecia; este un singur verb, trecut de două ori cu sensuri diferite.",
  },
  // בלה
  {
    verbs: ["222-levalot:passive", "222-levalot:active", "2736-livlot:active", "223-lehitbalot:active"],
    en: "לְבַלּוֹת takes an object: to wear something out, or to spend time; בֻּלָּה is its passive. לִבְלוֹת and לְהִתְבַּלּוֹת have no object: the thing itself wears out, and לִבְלוֹת also covers decay.",
    uk: "לְבַלּוֹת має додаток: зношувати щось або проводити час; בֻּלָּה є його пасивом. לִבְלוֹת і לְהִתְבַּלּוֹת не мають додатка: річ зношується сама, а לִבְלוֹת означає ще й занепадати.",
    ro: "לְבַלּוֹת cere complement: a uza ceva sau a petrece timpul; בֻּלָּה este pasivul lui. לִבְלוֹת și לְהִתְבַּלּוֹת nu au complement: lucrul se uzează singur, iar לִבְלוֹת înseamnă și a se degrada.",
  },
  // בלח
  {
    verbs: ["224-lehavliach:passive", "224-lehavliach:active"],
    en: "לְהַבְלִיחַ is the verb to use: a light flickers. הֻבְלַח is its passive form, but flickering has no object, so it is rarely used.",
    uk: "Уживають לְהַבְלִיחַ: світло мерехтить. הֻבְלַח — його пасивна форма, але це дієслово не має додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְהַבְלִיחַ: o lumină pâlpâie. הֻבְלַח este forma lui pasivă, dar verbul nu are obiect, așa că forma este rar folosită.",
  },
  // בלע
  {
    verbs: ["8787-lehavlia:passive", "232-lehibalea:active"],
    uk: "לְהִבָּלֵעַ означає бути проковтнутим у прямому сенсі. הֻבְלַע є пасивом до לְהַבְלִיעַ і стосується мовлення: слово чи звук проковтнули або щось згадали лише натяком.",
    ro: "לְהִבָּלֵעַ înseamnă a fi înghițit în sens propriu. הֻבְלַע este pasivul lui לְהַבְלִיעַ și ține de vorbire: un cuvânt sau un sunet a fost înghițit ori ceva a fost spus doar aluziv.",
  },
  {
    verbs: ["231-livloa:active", "8787-lehavlia:active"],
    uk: "לִבְלֹעַ означає ковтати насправді, наприклад їжу чи пігулку. לְהַבְלִיעַ означає «ковтати» лише в переносному сенсі: нечітко вимовляти слово чи звук або приховувати щось.",
    ro: "לִבְלֹעַ înseamnă a înghiți propriu-zis, de exemplu mâncare sau o pastilă. לְהַבְלִיעַ înseamnă „a înghiți” doar figurat: a nu rosti clar un cuvânt sau un sunet ori a ascunde ceva.",
  },
  // בסס
  {
    verbs: ["236-levases:passive", "237-lehitbases:active"],
    en: "בֻּסַּס is the passive: someone established the thing or based it on something. לְהִתְבַּסֵּס has no doer in view: a thing rests on something, or becomes established by itself.",
    uk: "בֻּסַּס є пасивом: хтось щось заснував або обґрунтував. לְהִתְבַּסֵּס не вказує на виконавця: щось спирається на певну основу або саме утверджується.",
  },
  // בעבע
  {
    verbs: ["238-levaabea:passive", "238-levaabea:active"],
    en: "לְבַעְבֵּעַ is the verb you will meet: the liquid itself bubbles. בֻּעְבַּע is its formal passive, and since bubbling is not normally done to something, it is hardly ever used.",
    uk: "Уживане дієслово — לְבַעְבֵּעַ: рідина булькає сама. בֻּעְבַּע — його формальний пасив; булькання зазвичай ні на кого не спрямоване, тож ця форма майже не трапляється.",
    ro: "Verbul folosit este לְבַעְבֵּעַ: lichidul bolborosește singur. בֻּעְבַּע este pasivul lui formal și, cum acțiunea nu se face de obicei asupra a ceva, aproape că nu apare.",
  },
  // בער
  {
    verbs: ["242-livor:active", "243-lehavir:active"],
    en: "לִבְעֹר is what the fire or the burning thing does, with no object; לְהַבְעִיר is to set fire to something.",
    ro: "לִבְעֹר spune ce face focul sau lucrul care arde, fără complement; לְהַבְעִיר înseamnă a da foc la ceva.",
  },
  // בעת
  {
    verbs: ["7508-lehavit:passive", "5155-lehibaet:active"],
    en: "הֻבְעַת is the passive: someone or something frightens the person. לְהִבָּעֵת is literary and describes the person's own reaction: to become terrified.",
    ro: "הֻבְעַת este pasivul: cineva sau ceva sperie persoana. לְהִבָּעֵת este literar și descrie reacția persoanei: a se îngrozi.",
  },
  // בצע
  {
    verbs: ["244-levatzea:passive", "245-lehitbatzea:active"],
    en: "בֻּצַּע is the passive of לְבַצֵּעַ: someone carried it out. לְהִתְבַּצֵּעַ looks at the process itself: the thing gets done, and the doer stays in the background.",
    ro: "בֻּצַּע este pasivul lui לְבַצֵּעַ: cineva a îndeplinit lucrul respectiv. לְהִתְבַּצֵּעַ privește procesul în sine: lucrul se realizează, iar autorul rămâne în plan secund.",
  },
  // בצר
  {
    verbs: ["247-levatzer:passive", "248-lehitbatzer:active"],
    en: "בֻּצַּר is the passive of לְבַצֵּר: someone fortifies a place. לְהִתְבַּצֵּר is to fortify oneself, to dig in and hold a position.",
  },
  // בקע
  {
    verbs: ["249-livkoa:active", "250-levakea:active", "251-lehibakea:active", "252-lehitbakea:active"],
    en: "לְבַקֵּעַ is done to something: you split it. לְהִבָּקֵעַ and לְהִתְבַּקֵּעַ are what happens to the thing itself: it cracks or splits. לִבְקֹעַ is about breaking through or out, as a chick does from its egg.",
    uk: "לְבַקֵּעַ виконують над чимось: хтось це розколює. לְהִבָּקֵעַ і לְהִתְבַּקֵּעַ означають, що річ сама тріскається чи розколюється. לִבְקֹעַ означає пробиватися назовні, як пташеня з яйця.",
  },
  // ברא
  {
    verbs: ["259-lehavri:passive", "259-lehavri:active"],
    en: "לְהַבְרִיא is the verb in use: a sick person gets well. הֻבְרָא is its formal passive, and since recovering normally has no object, it is hardly ever used.",
    uk: "Уживане дієслово — לְהַבְרִיא: хворий одужує. הֻבְרָא — його формальний пасив; одужування зазвичай не має додатка, тож ця форма майже не трапляється.",
    ro: "Verbul folosit este לְהַבְרִיא: bolnavul se face bine. הֻבְרָא este pasivul lui formal și, cum însănătoșirea nu are de obicei un obiect, aproape că nu apare.",
  },
  // ברבר
  {
    verbs: ["260-levarber:passive", "260-levarber:active"],
    en: "לְבַרְבֵּר is the verb you will actually meet. בֻּרְבַּר is its passive, and it is rarely used because chatting normally has no object.",
    uk: "На практиці вживають לְבַרְבֵּר. בֻּרְבַּר є його пасивом і трапляється рідко, бо «базікати» зазвичай не має додатка.",
    ro: "Verbul folosit în practică este לְבַרְבֵּר. בֻּרְבַּר este pasivul lui și apare rar, fiindcă „a pălăvrăgi” nu are de obicei complement.",
  },
  // ברך
  {
    verbs: ["265-levarech:passive", "266-lehitbarech:active"],
    en: "בֹּרַךְ is the passive: someone blesses, greets or congratulates the person. לְהִתְבָּרֵךְ is only about being blessed, often with something good such as children or a talent.",
    uk: "בֹּרַךְ — це пасив: хтось благословляє або вітає людину. לְהִתְבָּרֵךְ стосується лише благословення, часто чимось добрим, як-от дітьми чи талантом.",
    ro: "בֹּרַךְ este pasivul: cineva binecuvântează, salută sau felicită persoana. לְהִתְבָּרֵךְ se referă doar la binecuvântare, adesea cu ceva bun, precum copii sau un talent.",
  },
  // ברק
  {
    verbs: ["3042-livrok:active", "267-lehavrik:active"],
    uk: "לִבְרֹק є біблійним дієсловом: спалахувати, блищати. לְהַבְרִיק сучасне й має ще одне значення: полірувати щось до блиску.",
  },
  // ברר
  {
    verbs: ["269-levarer:passive", "5518-muvrar:active"],
    en: "בֹּרַר is the passive of לְבָרֵר: someone looks into a matter and finds out the facts. הֻבְרַר is Huf'al, said of a matter that has been made clear; the meanings largely overlap.",
    uk: "בֹּרַר є пасивом до לְבָרֵר: хтось розбирається у справі й установлює факти. הֻבְרַר є Гуфʼалем і вказує, що справа стала зрозумілою; значення здебільшого збігаються.",
    ro: "בֹּרַר este pasivul lui לְבָרֵר: cineva cercetează o chestiune și află faptele. הֻבְרַר este Huf'al și se spune despre o chestiune care a fost lămurită; sensurile se suprapun în mare parte.",
  },
  // בשׁל
  {
    verbs: ["273-levashel:passive", "275-lehitbashel:active"],
    en: "בֻּשַּׁל means that someone cooked the food. לְהִתְבַּשֵּׁל looks at the food itself as it cooks, and is also used figuratively of a plan or event that is brewing.",
  },
  {
    verbs: ["272-livshol:active", "274-lehavshil:active"],
    en: "Both say that something ripens by itself, even though לְהַבְשִׁיל is Hif'il. לְהַבְשִׁיל is also used figuratively, of ideas or conditions that mature.",
    uk: "Обидва означають, що щось достигає саме, хоча לְהַבְשִׁיל належить до Гіфʼіль. לְהַבְשִׁיל уживають і переносно: про ідеї чи умови, що дозрівають.",
    ro: "Ambele spun că ceva se coace de la sine, deși לְהַבְשִׁיל este Hif'il. לְהַבְשִׁיל se folosește și figurat, despre idei sau condiții care se maturizează.",
  },
  // בשׂר
  {
    verbs: ["278-levaser:passive", "279-lehitbaser:active"],
    uk: "בֻּשַּׂר є чистим пасивом: хтось сповістив новину. לְהִתְבַּשֵּׂר каже про людину, яка цю звістку отримує.",
  },
  // גבה
  {
    verbs: ["2444-lehagbiah:passive", "286-ligboah:active"],
    ro: "הֻגְבַּהּ este pasivul: cineva ridică ceva mai sus. לִגְבֹּהַּ descrie o stare: a fi înalt sau măreț, fără ca cineva să fi făcut ceva.",
  },
  // גבר
  {
    verbs: ["292-ligbor:active", "294-lehitgaber:active"],
    uk: "Обидва вживаються з עַל. לִגְבֹּר означає переважати когось або ставати сильнішим, а לְהִתְגַּבֵּר означає долати щось складне, наприклад перешкоду чи страх.",
  },
  // גבשׁ
  {
    verbs: ["295-legabesh:active", "296-lehitgabesh:active"],
    en: "לְגַבֵּשׁ takes an object: someone gives a plan, an opinion or a group its firm shape. לְהִתְגַּבֵּשׁ has no object: the thing takes shape by itself.",
  },
  // גדל
  {
    verbs: ["298-ligdol:active", "299-legadel:active", "300-lehagdil:active"],
    en: "לִגְדֹּל has no object: a child, a plant or a number grows. לְגַדֵּל is to grow plants or raise children and animals. לְהַגְדִּיל is to make something bigger.",
    ro: "לִגְדֹּל nu are obiect: cineva sau ceva crește singur. לְגַדֵּל înseamnă a crește pe cineva sau a cultiva plante. לְהַגְדִּיל înseamnă a face ceva mai mare.",
  },
  // גדר
  {
    verbs: ["305-legader:active", "2739-ligdor:active"],
    en: "The two mean the same, to put a fence around something; לְגַדֵּר is the usual verb and לִגְדֹּר is rare.",
    uk: "Значення те саме — обнести щось огорожею; звичайне дієслово — לְגַדֵּר, а לִגְדֹּר рідкісне.",
    ro: "Cele două înseamnă același lucru, a pune un gard în jurul a ceva; verbul obișnuit este לְגַדֵּר, iar לִגְדֹּר este rar.",
  },
  // גדשׁ
  {
    verbs: ["308-lehagdish:passive", "7403-lehagdish:passive"],
    en: "This is one and the same form, הֻגְדַּשׁ, listed twice as the passive of לְהַגְדִּישׁ. The meanings match; one entry is marked literary, the other also covers overcrowding.",
    uk: "Це та сама форма הֻגְדַּשׁ, подана двічі як пасив до לְהַגְדִּישׁ. Значення збігаються, але одну статтю позначено як книжну.",
  },
  {
    verbs: ["308-lehagdish:active", "7403-lehagdish:active"],
    uk: "Це два записи дієслова з однаковою формою לְהַגְדִּישׁ (Гіфʼіль) і практично однаковим значенням. Один із них позначено як літературний.",
  },
  // גהק
  {
    verbs: ["310-legahek:passive", "310-legahek:active"],
    en: "גֹּהַק is the formal passive of לְגַהֵק. It is rarely used, because burping is normally not done to anything; use לְגַהֵק.",
    ro: "גֹּהַק este pasivul formal al lui לְגַהֵק. Este rar folosit, fiindcă acțiunea nu are de obicei un complement; se folosește לְגַהֵק.",
  },
  // גור
  {
    verbs: ["4-lagur:active", "2595-lehitgorer:active"],
    en: "The two mean the same. לָגוּר is the everyday verb; לְהִתְגּוֹרֵר is more formal, common in news and official language.",
    uk: "Обидва дієслова означають те саме. לָגוּר є повсякденним, а לְהִתְגּוֹרֵר є більш офіційним, звичним у новинах і документах.",
    ro: "Cele două înseamnă același lucru. לָגוּר este verbul de zi cu zi; לְהִתְגּוֹרֵר este mai formal, obișnuit în știri și în limbajul oficial.",
  },
  // גחך
  {
    verbs: ["3149-ligchoch:active", "3150-legachech:active"],
    en: "The two mean the same. לִגְחֹךְ is the more literary form; לְגַחֵךְ is not marked in this way.",
    uk: "Обидва дієслова означають те саме. לִגְחֹךְ має книжне забарвлення, а לְגַחֵךְ його не має.",
    ro: "Cele două înseamnă același lucru. לִגְחֹךְ are o nuanță livrescă, iar לְגַחֵךְ nu o are.",
  },
  // גיח
  {
    verbs: ["323-lehagiach:passive", "6818-lagiach:active", "323-lehagiach:active"],
    en: "לָגִיחַ and לְהָגִיחַ both mean to burst out of somewhere; לָגִיחַ is literary. הוּגַח is the formal passive of לְהָגִיחַ and is hardly ever used, since bursting out normally has no object.",
    uk: "לָגִיחַ і לְהָגִיחַ означають раптово вискочити звідкись; לָגִיחַ — книжне. הוּגַח — формальний пасив до לְהָגִיחַ, який майже не вживають, бо ця дія зазвичай не має додатка.",
    ro: "לָגִיחַ și לְהָגִיחַ înseamnă ambele a ieși brusc de undeva; לָגִיחַ este livresc. הוּגַח este pasivul formal al lui לְהָגִיחַ și aproape că nu apare, fiindcă acțiunea nu are de obicei un obiect.",
  },
  // גיר
  {
    verbs: ["327-legayer:active", "328-lehitgayer:active"],
    en: "לְגַיֵּר is to convert another person to Judaism; לְהִתְגַּיֵּר is to become Jewish oneself.",
  },
  // גלגל
  {
    verbs: ["329-legalgel:active", "330-lehitgalgel:active"],
    en: "לְגַלְגֵּל has an object: someone rolls or turns something. With לְהִתְגַּלְגֵּל the thing rolls or turns by itself.",
  },
  // גלה
  {
    verbs: ["331-legalot:passive", "332-lehitgalot:active"],
    en: "גֻּלָּה is the passive of לְגַלּוֹת: someone discovered it. לְהִתְגַּלּוֹת is to come to light or to show itself, with or without a discoverer.",
    ro: "גֻּלָּה este pasivul lui לְגַלּוֹת: cineva a descoperit lucrul respectiv. לְהִתְגַּלּוֹת înseamnă a ieși la iveală sau a se arăta, cu sau fără un descoperitor.",
  },
  {
    verbs: ["335-lehaglot:passive", "333-liglot:active"],
    en: "הֻגְלָה is the passive of לְהַגְלוֹת: someone sends a person into exile. לִגְלוֹת is Pa'al: the person goes into exile, and the one who forces it is not in focus.",
    uk: "הֻגְלָה є пасивом до לְהַגְלוֹת: хтось відправляє людину у вигнання. לִגְלוֹת є Паалем: людина сама йде у вигнання, а того, хто її змусив, не підкреслюють.",
    ro: "הֻגְלָה este pasivul lui לְהַגְלוֹת: cineva trimite o persoană în exil. לִגְלוֹת este Pa'al: persoana pleacă în exil, fără a scoate în evidență cine a silit-o.",
  },
  // גלח
  {
    verbs: ["336-legaleach:active", "337-lehitgaleach:active"],
    en: "לְגַלֵּחַ is to shave someone or something, and it takes an object. לְהִתְגַּלֵּחַ is to shave oneself.",
  },
  // גלל
  {
    verbs: ["339-legolel:passive", "5478-lehigol:active", "340-lehitgolel:active"],
    en: "גּוֹלַל is the passive of לְגוֹלֵל: someone unrolls a thing or tells a story in detail. לְהִגּוֹל is literary, for rolling or coming unrolled; לְהִתְגּוֹלֵל is to roll about by oneself.",
    uk: "גּוֹלַל — пасив до לְגוֹלֵל: хтось щось розгортає або докладно розповідає. לְהִגּוֹל — книжне: котитися або розгортатися. לְהִתְגּוֹלֵל — качатися чи перекочуватися самому.",
    ro: "גּוֹלַל este pasivul lui לְגוֹלֵל: cineva desfășoară ceva sau relatează în detaliu. לְהִגּוֹל este livresc: a se rostogoli sau a se desfășura. לְהִתְגּוֹלֵל înseamnă a se rostogoli singur, a se tăvăli.",
  },
  // גלם
  {
    verbs: ["341-legalem:passive", "6778-lehitgalem:active"],
    en: "גֻּלַּם is the passive of לְגַלֵּם: someone or something embodies the idea or role. With לְהִתְגַּלֵּם, the idea takes shape by itself; it is also the word for an insect pupating.",
  },
  // גלשׁ
  {
    verbs: ["344-liglosh:active", "4960-lehitgalesh:active"],
    en: "לִגְלֹשׁ is the general verb: to slide or glide, and also to ski or surf. לְהִתְגַּלֵּשׁ is narrower: to go down a slide for fun, as children do on a playground.",
  },
  // גמד
  {
    verbs: ["347-legamed:passive", "348-lehitgamed:active"],
    en: "גֻּמַּד is the passive of לְגַמֵּד: someone or something made it small or belittled it. לְהִתְגַּמֵּד is to become small, or to look small next to something bigger.",
  },
  // גמר
  {
    verbs: ["351-ligmor:active", "8921-legamer:active"],
    en: "לִגְמֹר is to bring something to its end, like work or a meal. לְגַמֵּר is a craft term: to give a surface or a product its final finish.",
  },
  // גנדר
  {
    verbs: ["357-legander:active", "358-lehitgander:active"],
    en: "לְגַנְדֵּר is to decorate someone or something else. לְהִתְגַּנְדֵּר is to dress up and adorn oneself.",
  },
  // גנן
  {
    verbs: ["363-legonen:passive", "365-lehagen:passive"],
    en: "Both are passives with the same meaning, but of different verbs: גּוֹנַן belongs to the Pi'el verb לְגוֹנֵן and הוּגַן to the Hif'il verb לְהָגֵן.",
    uk: "Обидва — пасиви з тим самим значенням, але від різних дієслів: גּוֹנַן — від לְגוֹנֵן (Піʼель), а הוּגַן — від לְהָגֵן (Гіфʼіль).",
    ro: "Ambele sunt pasive cu același sens, dar ale unor verbe diferite: גּוֹנַן ține de verbul Pi'el לְגוֹנֵן, iar הוּגַן de verbul Hif'il לְהָגֵן.",
  },
  {
    verbs: ["363-legonen:active", "2698-lagon:active", "365-lehagen:active"],
    en: "All three mean to protect. לְהָגֵן is the everyday verb, used with על; לָגֹן is biblical; לְגוֹנֵן is a Pi'el verb with nearly the same meaning.",
    uk: "Усі три означають захист. לְהָגֵן є повсякденним дієсловом і вживається з על; לָגֹן біблійне; לְגוֹנֵן належить до Піʼель і має майже те саме значення.",
    ro: "Toate trei exprimă apărarea. לְהָגֵן este verbul obișnuit, folosit cu על; לָגֹן este biblic; לְגוֹנֵן este un verb Pi'el cu aproape același sens.",
  },
  // געל
  {
    verbs: ["368-lehagil:passive", "5152-ligol:active"],
    en: "הֻגְעַל is the passive: something disgusts the person. לִגְעֹל is a biblical active verb: the person loathes or despises something.",
    ro: "הֻגְעַל este pasivul: ceva dezgustă persoana. לִגְעֹל este un verb activ, biblic: persoana disprețuiește ceva sau simte silă față de ceva.",
  },
  // גרה
  {
    verbs: ["373-legarot:active", "374-lehitgarot:active"],
    uk: "לְגָרוֹת означає збуджувати або стимулювати когось чи щось, наприклад апетит. לְהִתְגָּרוֹת (ב-) означає навмисно дражнити когось, щоб викликати реакцію.",
    ro: "לְגָרוֹת înseamnă a stimula sau a excita pe cineva ori ceva, de exemplu pofta de mâncare. לְהִתְגָּרוֹת (ב-) înseamnă a tachina pe cineva intenționat, ca să reacționeze.",
  },
  // גרף
  {
    verbs: ["382-ligrof:active", "7619-legaref:active"],
    en: "The meanings overlap in raking. לִגְרֹף also covers scooping things up and gathering them in; לְגָרֵף is more about sweeping a place clear.",
    ro: "Sensurile se suprapun la greblat. לִגְרֹף înseamnă și a aduna, a strânge grămadă; לְגָרֵף se referă mai mult la curățarea unui loc.",
  },
  // גשׁם
  {
    verbs: ["388-lehagshim:passive", "389-lehitgashem:active"],
    en: "הֻגְשַׁם is the passive: someone carried out the plan or fulfilled the dream. With לְהִתְגַּשֵּׁם the dream comes true, and no doer is in view.",
  },
  // דאב
  {
    verbs: ["8699-lehadiv:passive", "393-lidov:active"],
    ro: "לִדְאֹב spune că cineva simte durere sau jale. הֻדְאַב este un pasiv livresc, al lui לְהַדְאִיב: cineva sau ceva i-a provocat tristețea.",
  },
  // דאג
  {
    verbs: ["394-lidog:active", "395-lehadig:active"],
    en: "לִדְאֹג is to feel worried yourself; לְהַדְאִיג is to make someone else worry.",
  },
  // דבק
  {
    verbs: ["397-lidbok:active", "2605-lehadbik:active", "398-lehidavek:active"],
    en: "לְהַדְבִּיק has an object: someone glues one thing to another. לִדְבֹּק and לְהִדָּבֵק have none: the thing itself sticks. לִדְבֹּק can also mean holding on to an idea, and לְהִדָּבֵק also means catching an illness.",
    uk: "לְהַדְבִּיק має додаток: хтось приклеює одне до одного. לִדְבֹּק і לְהִדָּבֵק його не мають: річ прилипає сама. לִדְבֹּק означає ще й триматися чогось, а לְהִדָּבֵק — заразитися.",
    ro: "לְהַדְבִּיק are obiect: cineva lipește un lucru de altul. לִדְבֹּק și לְהִדָּבֵק nu au: lucrul se lipește singur. לִדְבֹּק înseamnă și a adera la ceva, iar לְהִדָּבֵק și a se molipsi.",
  },
  // דהה
  {
    verbs: ["405-lidhot:active", "2443-lidhot:active"],
    en: "There is no difference: לִדְהוֹת is one verb that is listed twice here, with the same meaning and the same forms.",
    uk: "Різниці немає: לִדְהוֹת є одним дієсловом, яке записане тут двічі, з тим самим значенням і тими самими формами.",
    ro: "Nu există nicio diferență: לִדְהוֹת este un singur verb, trecut aici de două ori, cu același sens și aceleași forme.",
  },
  // דהם
  {
    verbs: ["407-lehadhim:passive", "406-lehidahem:active"],
    en: "לְהִדָּהֵם is the usual verb: it says how the person feels. הֻדְהַם is the pure passive of לְהַדְהִים and stresses that someone or something caused the amazement.",
    uk: "לְהִדָּהֵם є звичним дієсловом: воно каже, що людина відчуває. הֻדְהַם є чистим пасивом до לְהַדְהִים і підкреслює, що хтось або щось викликало це враження.",
    ro: "לְהִדָּהֵם este verbul obișnuit: spune ce simte persoana. הֻדְהַם este pasivul propriu-zis al lui לְהַדְהִים și subliniază că cineva sau ceva a provocat uimirea.",
  },
  // דושׁ
  {
    verbs: ["414-ladush:active", "3974-ledavesh:active"],
    en: "In the sense of pedalling the two mean the same; לְדַוֵּשׁ is the usual verb for riding a bicycle.",
    uk: "У значенні «крутити педалі» дієслова збігаються; про їзду на велосипеді зазвичай кажуть לְדַוֵּשׁ.",
    ro: "Când e vorba de pedalat, cele două înseamnă același lucru; pentru mersul pe bicicletă se spune de obicei לְדַוֵּשׁ.",
  },
  // דלג
  {
    verbs: ["2509-lidlog:active", "2510-ledaleg:active"],
    en: "The two mean the same and both use על; לְדַלֵּג is the everyday verb, while לִדְלֹג is literary or biblical.",
    uk: "Значення однакове, і обидва вживаються з על; לְדַלֵּג — повсякденне дієслово, а לִדְלֹג — книжне або біблійне.",
    ro: "Cele două înseamnă același lucru și ambele se folosesc cu על; לְדַלֵּג este verbul de zi cu zi, iar לִדְלֹג este livresc sau biblic.",
  },
  // דלדל
  {
    verbs: ["5526-ledaldel:active", "5527-lehidaldel:active"],
    en: "לְדַלְדֵּל is to use something up or make it smaller; לְהִדַּלְדֵּל is to shrink or weaken by itself.",
  },
  // דלף
  {
    verbs: ["421-lehadlif:passive", "3882-lidlof:active", "421-lehadlif:active"],
    en: "לִדְלֹף is about liquid that leaks out by itself. לְהַדְלִיף is what a person does: to leak a secret. הֻדְלַף is its passive: the secret is leaked by someone.",
    ro: "לִדְלֹף se spune despre un lichid care se scurge singur. לְהַדְלִיף este ceea ce face o persoană: divulgă un secret. הֻדְלַף este pasivul lui: secretul este divulgat de cineva.",
  },
  // דלק
  {
    verbs: ["423-lehadlik:passive", "422-lehidalek:active"],
    en: "הֻדְלַק is the passive of לְהַדְלִיק: someone lit it or switched it on. לְהִדָּלֵק is to catch fire or light up, with no doer named.",
  },
  // דמה
  {
    verbs: ["424-lidmot:active", "425-lehidamot:active"],
    en: "לִדְמוֹת describes a state: one thing is like another. לְהִדָּמוֹת can say the same, but it can also mean to become like someone or to make oneself similar.",
    uk: "לִדְמוֹת описує стан: одне схоже на інше. לְהִדָּמוֹת може означати те саме, але також і ставати схожим, уподібнюватися комусь.",
    ro: "לִדְמוֹת descrie o stare: un lucru seamănă cu altul. לְהִדָּמוֹת poate spune același lucru, dar și că cineva devine sau se face asemănător cu altcineva.",
  },
  // דמם
  {
    verbs: ["873-ladom:active", "2610-lehidom:active"],
    en: "לָדֹם is to keep silent or stand still. לְהִדֹּם is literary and can also mean falling silent or being silenced.",
    uk: "לָדֹם означає мовчати або стояти нерухомо. לְהִדֹּם є книжним і може також означати, що хтось замовк або його змусили замовкнути.",
    ro: "לָדֹם înseamnă a păstra tăcerea sau a sta nemișcat. לְהִדֹּם este livresc și poate însemna și a amuți sau a fi redus la tăcere.",
  },
  // דפס
  {
    verbs: ["431-lehadpis:passive", "6612-lehidafes:active"],
    en: "הֻדְפַּס is the pure passive of לְהַדְפִּיס: someone printed the text. לְהִדָּפֵס looks at the text itself getting printed, and can also mean to be published.",
    ro: "הֻדְפַּס este pasivul pur al lui לְהַדְפִּיס: cineva a tipărit textul. לְהִדָּפֵס privește textul însuși, care iese de sub tipar, și poate însemna și a fi publicat.",
  },
  // דפק
  {
    verbs: ["432-lidpok:active", "5457-lehidapek:active"],
    en: "לִדְפֹּק is the general verb for knocking, and it also has a slang sexual sense. לְהִדַּפֵּק is limited to knocking on a door.",
    uk: "לִדְפֹּק є загальним дієсловом для стукання, а в сленгу має ще й сексуальне значення. לְהִדַּפֵּק стосується лише стукання у двері.",
    ro: "לִדְפֹּק este verbul general pentru a bate, a ciocăni, iar în argou are și un sens sexual. לְהִדַּפֵּק se referă doar la bătutul la ușă.",
  },
  // הדהד
  {
    verbs: ["450-lehadhed:passive", "450-lehadhed:active"],
    uk: "לְהַדְהֵד — активне дієслово: звук або місце саме відлунює. הֻדְהַד — його пасив: звук відбивається від чогось і повторюється луною.",
  },
  // הדק
  {
    verbs: ["451-lehadek:passive", "5803-lehithadek:active"],
    en: "הֻדַּק is the passive of לְהַדֵּק: someone fastened or stapled it. לְהִתְהַדֵּק is to become tight or tighter, with no doer named.",
  },
  // הלך
  {
    verbs: ["455-lehalech:active", "457-lehithalech:active", "7-lalechet:active"],
    en: "לָלֶכֶת is the basic verb for going, usually to some place. לְהַלֵּךְ and לְהִתְהַלֵּךְ are about walking around without a fixed goal; they are close in meaning, and לְהַלֵּךְ is more literary.",
    uk: "לָלֶכֶת є основним дієсловом руху, зазвичай кудись. לְהַלֵּךְ і לְהִתְהַלֵּךְ означають ходити без певної мети; вони близькі за значенням, але לְהַלֵּךְ більш книжне.",
    ro: "לָלֶכֶת este verbul de bază pentru mers, de obicei undeva anume. לְהַלֵּךְ și לְהִתְהַלֵּךְ înseamnă a umbla fără o țintă precisă; sunt apropiate ca sens, dar לְהַלֵּךְ este mai literar.",
  },
  // הלל
  {
    verbs: ["458-lehalel:passive", "459-lehithalel:active"],
    en: "הֻלַּל is the plain passive: someone praised him. לְהִתְהַלֵּל can also mean being praised, but in the Bible it often means to boast, that is, to praise oneself.",
    uk: "הֻלַּל є звичайним пасивом: його хтось вихваляв. לְהִתְהַלֵּל теж може означати «бути вихваленим», але в Біблії часто означає хвалитися, тобто вихваляти себе.",
    ro: "הֻלַּל este pasivul simplu: cineva l-a lăudat. לְהִתְהַלֵּל poate însemna și a fi lăudat, dar în Biblie înseamnă adesea a se făli, adică a se lăuda pe sine.",
  },
  // המה
  {
    verbs: ["462-lahamot:active", "3899-lehamot:active"],
    en: "The two mean the same, a low hum or a roar, and neither needs an object; לְהַמּוֹת is the literary one.",
    uk: "Значення однакове — глухе гудіння або ревіння, і жодне не потребує додатка; לְהַמּוֹת — книжне.",
    ro: "Cele două înseamnă același lucru, un zumzet sau un vuiet, și niciunul nu cere un obiect; לְהַמּוֹת este cel livresc.",
  },
  // המם
  {
    verbs: ["463-lahom:active", "4438-lehamem:active"],
    en: "Both take an object, and their meanings overlap in stunning someone. לָהֹם (Pa'al) leans towards overwhelming, לְהַמֵּם (Pi'el) towards astonishing.",
    uk: "Обидва мають додаток і збігаються у значенні «приголомшити когось». לְהַמֵּם (Піʼель) означає ще й «вражати», а לָהֹם (Пааль) ближче до «ошелешувати».",
    ro: "Ambele cer complement direct și se suprapun în sensul de a ului pe cineva. לָהֹם (Pa'al) înseamnă și a copleși, iar לְהַמֵּם (Pi'el) și a uimi.",
  },
  // הנהן
  {
    verbs: ["466-lehanhen:passive", "466-lehanhen:active"],
    en: "לְהַנְהֵן is the verb to use: someone nods. הֻנְהַן is its passive form, but nodding is not done to anyone, so it is rarely used.",
    uk: "Уживають לְהַנְהֵן: хтось киває. הֻנְהַן — його пасивна форма, але кивання не має прямого додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְהַנְהֵן: cineva dă din cap. הֻנְהַן este forma lui pasivă, dar verbul nu are obiect direct, așa că forma este rar folosită.",
  },
  // הסס
  {
    verbs: ["467-lehases:passive", "467-lehases:active"],
    en: "הֻסַּס is the formal passive of לְהַסֵּס. It is rarely used, because hesitating has no direct object; use לְהַסֵּס.",
    uk: "הֻסַּס є формальним пасивом до לְהַסֵּס. Він рідковживаний, бо вагання не має прямого додатка; вживайте לְהַסֵּס.",
    ro: "הֻסַּס este pasivul formal al lui לְהַסֵּס. Este rar folosit, fiindcă ezitarea nu are complement direct; se folosește לְהַסֵּס.",
  },
  // הפך
  {
    verbs: ["469-lehehafech:active", "468-lahafoch:active", "470-lehithapech:active"],
    en: "לַהֲפֹךְ usually takes an object: someone turns a thing over or turns it into something else. לְהֵהָפֵךְ has no object and mostly means to become something; לְהִתְהַפֵּךְ is to turn oneself over, for example in bed.",
    uk: "לַהֲפֹךְ зазвичай має додаток: хтось перевертає щось або перетворює на інше. לְהֵהָפֵךְ не має додатка й переважно означає ставати чимось; לְהִתְהַפֵּךְ означає перевертатися самому, наприклад у ліжку.",
    ro: "לַהֲפֹךְ cere de obicei un obiect: cineva întoarce ceva sau îl transformă în altceva. לְהֵהָפֵךְ nu are obiect și înseamnă mai ales a deveni ceva; לְהִתְהַפֵּךְ înseamnă a se întoarce singur, de exemplu în pat.",
  },
  // זהר
  {
    verbs: ["9195-lehizdaher:active", "486-lizhor:active"],
    en: "Both are said of something that gives off light, and the meanings overlap. לְהִזְדַּהֵר is the literary one.",
    uk: "Обидва кажуть про те, що випромінює світло, і їхні значення перетинаються. לְהִזְדַּהֵר є книжним.",
    ro: "Ambele se spun despre ceva care răspândește lumină, iar sensurile se suprapun. לְהִזְדַּהֵר este cel livresc.",
  },
  // זוז
  {
    verbs: ["494-lehaziz:active", "493-lazuz:active"],
    en: "לְהָזִיז has an object: you move a thing. לָזוּז has none: a person or thing moves by itself.",
  },
  // זון
  {
    verbs: ["496-lehazin:passive", "2410-lehizon:active"],
    en: "הוּזַן is the passive of לְהָזִין: someone feeds the person, or enters the data. לְהִזּוֹן is to get one's nourishment, with no feeder in view.",
    uk: "הוּזַן є пасивом до לְהָזִין: хтось годує або вводить дані. לְהִזּוֹן означає живитися самому, без згадки про того, хто годує.",
  },
  {
    verbs: ["496-lehazin:active", "5225-lazun:active"],
    en: "Both mean to feed or nourish, but לָזוּן is literary. לְהָזִין is the ordinary verb, and it also means to enter data into a computer.",
    uk: "Обидва означають «живити, годувати», але לָזוּן — літературне. לְהָזִין — звичайне дієслово; воно означає ще й уводити дані в компʼютер.",
    ro: "Ambele înseamnă a hrăni, dar לָזוּן este literar. לְהָזִין este verbul obișnuit și înseamnă și a introduce date în calculator.",
  },
  // זוע
  {
    verbs: ["497-lehazia:passive", "497-lehazia:active"],
    en: "הוּזַע is the formal passive of לְהָזִיעַ. It is rarely used, because sweating normally has no object; use לְהָזִיעַ.",
    ro: "הוּזַע este pasivul formal al lui לְהָזִיעַ. Este rar folosit, fiindcă verbul nu are de obicei complement; se folosește לְהָזִיעַ.",
  },
  // זחל
  {
    verbs: ["5765-lehizdachel:active", "498-lizchol:active"],
    en: "לִזְחֹל is the basic verb for crawling, and also for cringing before someone. לְהִזְדַּחֵל is to creep along slowly or stealthily.",
    ro: "לִזְחֹל este verbul de bază pentru târâre, folosit și pentru umilirea în fața cuiva. לְהִזְדַּחֵל înseamnă a se târî încet sau pe furiș.",
  },
  // זין
  {
    verbs: ["500-lehizdayen:active", "499-lezayen:active"],
    en: "לְזַיֵּן is done to someone else and takes an object. לְהִזְדַּיֵּן is to arm oneself or, in the vulgar sense, to have sex, with no object.",
  },
  // זכה
  {
    verbs: ["502-lizkot:active", "503-lezakot:active"],
    en: "לִזְכּוֹת is to win or gain something yourself. לְזַכּוֹת usually looks at the other side: crediting someone or letting them gain something.",
  },
  // זכר
  {
    verbs: ["504-lehizacher:active", "34-lizkor:active"],
    ro: "לִזְכֹּר înseamnă a avea ceva în memorie, a ține minte; לְהִזָּכֵר este momentul în care îți revine ceva în minte și se folosește cu ב-.",
  },
  // זמן
  {
    verbs: ["509-lehazmin:passive", "508-lezamen:passive"],
    uk: "הֻזְמַן (пасив до לְהַזְמִין) — це бути запрошеним, наприклад у гості, або замовленим. זֻמַּן (пасив до לְזַמֵּן) — це бути викликаним, часто офіційно.",
  },
  // זנה
  {
    verbs: ["2747-liznot:active", "2748-lezanot:active"],
    en: "The two mean the same. The Pi'el verb לְזַנּוֹת is literary; לִזְנוֹת is the plain Pa'al verb.",
    uk: "Значення однакове. לְזַנּוֹת (Піʼель) є літературним, а לִזְנוֹת (Пааль) стилістично нейтральніше.",
    ro: "Cele două înseamnă același lucru. לְזַנּוֹת (Pi'el) este literar, iar לִזְנוֹת (Pa'al) este mai neutru ca stil.",
  },
  // זנח
  {
    verbs: ["514-lehazniach:active", "513-liznoach:active"],
    en: "לְהַזְנִיחַ is to fail to take care of something or someone, even while keeping them. לִזְנֹחַ is to leave them altogether, to give up on them.",
    uk: "לְהַזְנִיחַ означає не дбати про щось чи когось, навіть не залишаючи їх. לִזְנֹחַ означає залишити зовсім, відмовитися від них.",
    ro: "לְהַזְנִיחַ înseamnă a nu avea grijă de ceva sau de cineva, chiar fără a-l părăsi. לִזְנֹחַ înseamnă a-l lăsa cu totul, a renunța la el.",
  },
  // זנק
  {
    verbs: ["5535-lehaznik:passive", "2608-lezanek:passive"],
    en: "Both are passives, of different active verbs: הֻזְנַק belongs to the Hif'il לְהַזְנִיק, זֻנַּק to the Pi'el לְזַנֵּק. The meanings overlap; הֻזְנַק is also used of a project that is started.",
    ro: "Ambele sunt pasive, dar ale unor verbe active diferite: הֻזְנַק ține de Hif'il, לְהַזְנִיק, iar זֻנַּק de Pi'el, לְזַנֵּק. Sensurile se suprapun; הֻזְנַק se spune și despre un proiect demarat.",
  },
  // זעזע
  {
    verbs: ["515-lezaazea:passive", "516-lehizdaazea:active"],
    en: "זֻעְזַע is the passive of לְזַעְזֵעַ: something shook or shocked the person or thing. לְהִזְדַּעְזֵעַ is the reaction itself, being filled with shock or horror.",
    uk: "זֻעְזַע — пасив до לְזַעְזֵעַ: щось струсонуло або приголомшило когось чи щось. לְהִזְדַּעְזֵעַ — сама реакція: людина жахається.",
    ro: "זֻעְזַע este pasivul lui לְזַעְזֵעַ: ceva a zguduit sau a șocat pe cineva ori ceva. לְהִזְדַּעְזֵעַ este reacția însăși: persoana se îngrozește.",
  },
  // זעף
  {
    verbs: ["2688-lehazif:active", "519-lizof:active"],
    uk: "לִזְעֹף означає самé почуття: лютувати, бути сердитим. לְהַזְעִיף вживається у вислові להזעיף פנים і показує гнів на обличчі: хмуритися.",
  },
  // זעק
  {
    verbs: ["2637-lehazik:passive", "8892-lehizaek:active"],
    en: "הֻזְעַק is the passive: someone calls the person in for urgent help. לְהִזָּעֵק can mean that too, but it mainly describes the person's own act of rushing to the scene.",
    uk: "הֻזְעַק — це пасив: хтось терміново викликає людину на допомогу. לְהִזָּעֵק теж може це означати, але передусім описує дію самої людини: вона поспішає на сигнал тривоги.",
    ro: "הֻזְעַק este pasivul: cineva cheamă persoana de urgență în ajutor. לְהִזָּעֵק poate însemna și asta, dar descrie mai ales acțiunea persoanei: ea sosește în grabă la alarmă.",
  },
  {
    verbs: ["2598-lehizdaek:active", "2460-lizok:active"],
    uk: "לִזְעֹק означає голосно кричати, з будь-якої причини. לְהִזְדַּעֵק літературне й означає здійняти голос на знак обурення чи протесту.",
    ro: "לִזְעֹק înseamnă a striga tare, din orice motiv. לְהִזְדַּעֵק este literar și înseamnă a-și ridica glasul, a protesta.",
  },
  // זקן
  {
    verbs: ["6852-zaken:active", "521-lehizdaken:active", "5450-lehazkin:active"],
    en: "All three can mean to grow old. לְהִזְדַּקֵּן is the everyday verb for it, and זָקַן is more literary. Only לְהַזְקִין can also take an object: to make someone old or older-looking.",
    uk: "Усі три можуть означати «старіти». לְהִזְדַּקֵּן є повсякденним, а זָקַן більш книжним. Лише לְהַזְקִין може мати й додаток: старити когось.",
    ro: "Toate trei pot însemna a deveni bătrân. לְהִזְדַּקֵּן este verbul de zi cu zi, iar זָקַן este mai literar. Numai לְהַזְקִין poate avea și obiect: a face pe cineva să îmbătrânească sau să pară bătrân.",
  },
  // זקף
  {
    verbs: ["524-lehizdakef:active", "522-lizkof:active"],
    en: "לִזְקֹף takes an object: you straighten or raise something, such as your back or head. לְהִזְדַּקֵּף is to straighten up yourself.",
  },
  // זקק
  {
    verbs: ["5452-lehazkik:passive", "527-lehizdakek:active", "5452-lehazkik:active", "526-lehizakek:active"],
    en: "לְהִזָּקֵק and לְהִזְדַּקֵּק mean the same, to need something, with ל-. לְהַזְקִיק is the cause: a situation requires something or makes someone need it. הֻזְקַק is its passive: someone was made to need something or to resort to it.",
    uk: "לְהִזָּקֵק і לְהִזְדַּקֵּק означають те саме: потребувати чогось, із ל-. לְהַזְקִיק — це причина: ситуація вимагає чогось або змушує когось це потребувати. הֻזְקַק — його пасив: когось змусили потребувати чогось чи вдатися до нього.",
    ro: "לְהִזָּקֵק și לְהִזְדַּקֵּק înseamnă același lucru: a avea nevoie de ceva, cu ל-. לְהַזְקִיק este cauza: o situație cere ceva sau face pe cineva să aibă nevoie. הֻזְקַק este pasivul lui: cineva a fost pus în situația de a avea nevoie de ceva.",
  },
  // חבא
  {
    verbs: ["541-lehachbi:passive", "540-lehechave:active", "542-lehitchabe:active"],
    en: "לְהִתְחַבֵּא is the everyday verb for hiding oneself, and לְהֵחָבֵא is close to it in meaning. הָחְבָּא is the passive of לְהַחְבִּיא: someone else hid the person or thing.",
    uk: "לְהִתְחַבֵּא є повсякденним дієсловом для «ховатися самому», לְהֵחָבֵא близьке до нього за значенням. הָחְבָּא є пасивом до לְהַחְבִּיא: сховав хтось інший.",
    ro: "לְהִתְחַבֵּא este verbul obișnuit pentru a se ascunde, iar לְהֵחָבֵא are un sens apropiat. הָחְבָּא este pasivul lui לְהַחְבִּיא: altcineva a ascuns persoana sau lucrul.",
  },
  // חבב
  {
    verbs: ["543-lechabev:active", "2749-lachbov:active"],
    uk: "לְחַבֵּב — сучасне дієслово: добре ставитися до когось, симпатизувати. לַחְבֹּב — біблійне слово про любов і ніжність.",
  },
  // חבל
  {
    verbs: ["546-lechabel:active", "2420-lachbol:active"],
    en: "לַחְבֹּל is to hit or injure, usually the body. לְחַבֵּל (ב-) is to harm something on purpose, to sabotage it, for example a plan or equipment.",
  },
  // חבק
  {
    verbs: ["550-lehitchabek:active", "548-lachbok:active", "549-lechabek:active"],
    en: "לְחַבֵּק is the everyday verb: one person hugs another. לַחְבֹּק is more literary and also means to clasp. לְהִתְחַבֵּק is mutual: people hug each other or cuddle up.",
    uk: "לְחַבֵּק є повсякденним дієсловом: хтось обіймає когось. לַחְבֹּק більш книжне й означає також обхоплювати. לְהִתְחַבֵּק є взаємним: люди обіймаються одне з одним або пригортаються.",
    ro: "לְחַבֵּק este verbul de zi cu zi: cineva îmbrățișează pe altcineva. לַחְבֹּק este mai literar și înseamnă și a cuprinde. לְהִתְחַבֵּק este reciproc: oamenii se îmbrățișează unul cu altul sau se cuibăresc.",
  },
  // חבר
  {
    verbs: ["2453-lehachbir:passive", "551-lechaber:passive"],
    en: "Both are passives with the same meaning. חֻבַּר belongs to לְחַבֵּר, the everyday verb for connecting; הָחְבַּר belongs to the Hif'il לְהַחְבִּיר and is literary.",
    uk: "Обидва є пасивами з однаковим значенням. חֻבַּר походить від לְחַבֵּר, звичайного дієслова «зʼєднувати»; הָחְבַּר походить від לְהַחְבִּיר (Гіфʼіль) і є книжним.",
    ro: "Ambele sunt pasive cu același sens. חֻבַּר ține de לְחַבֵּר, verbul obișnuit pentru a conecta; הָחְבַּר ține de לְהַחְבִּיר (Hif'il) și este livresc.",
  },
  {
    verbs: ["2453-lehachbir:active", "552-lehitchaber:active", "551-lechaber:active", "2537-lachavor:active"],
    en: "לְחַבֵּר is the everyday verb for connecting things, and לְהַחְבִּיר is a literary one with the same meaning. לְהִתְחַבֵּר and לַחֲבֹר have no object: people or things join by themselves; לַחֲבֹר is about joining forces with someone.",
    uk: "לְחַבֵּר — повсякденне дієслово: зʼєднувати щось; לְהַחְבִּיר — книжне з тим самим значенням. לְהִתְחַבֵּר і לַחֲבֹר не мають додатка: люди чи речі єднаються самі; לַחֲבֹר — про обʼєднання сил із кимось.",
    ro: "לְחַבֵּר este verbul de zi cu zi pentru a conecta ceva, iar לְהַחְבִּיר este unul livresc cu același sens. לְהִתְחַבֵּר și לַחֲבֹר nu au obiect: oameni sau lucruri se unesc singuri; לַחֲבֹר înseamnă a-și uni forțele cu cineva.",
  },
  // חדשׁ
  {
    verbs: ["561-lechadesh:passive", "562-lehitchadesh:active"],
    en: "חֻדַּשׁ is the passive of לְחַדֵּשׁ: someone renewed, resumed or renovated the thing. לְהִתְחַדֵּשׁ is to renew itself or start afresh, with no one named as doing it.",
  },
  // חול
  {
    verbs: ["568-lehitcholel:active", "566-lachul:active"],
    en: "לְהִתְחוֹלֵל is about events that take place, often dramatic ones such as a storm. לָחוּל is about dates and rules: a holiday falls on a certain day, a law is in force.",
  },
  // חזק
  {
    verbs: ["578-lehitchazek:active", "577-lechazek:active", "2415-lachazok:active"],
    en: "לְחַזֵּק is to make someone or something stronger. לְהִתְחַזֵּק is to become stronger oneself. לַחֲזֹק is mainly to be strong; its sense of becoming stronger is archaic.",
    uk: "לְחַזֵּק означає робити когось чи щось сильнішим. לְהִתְחַזֵּק означає самому ставати сильнішим. לַחֲזֹק означає передусім бути сильним, а його значення «ставати сильнішим» архаїчне.",
    ro: "לְחַזֵּק înseamnă a face pe cineva sau ceva mai puternic. לְהִתְחַזֵּק înseamnă a deveni mai puternic. לַחֲזֹק înseamnă mai ales a fi puternic; sensul „a deveni mai puternic” este arhaic.",
  },
  // חזר
  {
    verbs: ["581-lehachazir:active", "48-lachazor:active"],
    en: "לְהַחֲזִיר takes an object: you return a thing to someone or to its place. לַחֲזֹר has no such object: you yourself come or go back.",
  },
  // חטא
  {
    verbs: ["2579-lechate:passive", "2542-lehitchate:active"],
    en: "חֻטָּא is the passive: someone disinfected or purified the thing. לְהִתְחַטֵּא in the Bible is to purify oneself of sin; in literary use it also means to ingratiate oneself.",
  },
  // חיה
  {
    verbs: ["796-lehachayot:active", "8118-lechayeah:active"],
    uk: "לְהַחֲיוֹת — повертати до життя, зокрема реанімувати. לְחַיֵּהַּ — книжне: додавати життєвих сил або залишати когось живим.",
  },
  // חכם
  {
    verbs: ["5607-lehachkim:active", "3719-lachkom:active"],
    en: "The two overlap in growing wiser, with no object. Only לְהַחְכִּים can also mean making others wiser.",
    uk: "Обидва можуть означати «ставати мудрішим», без додатка. Лише לְהַחְכִּים означає ще й «робити мудрішим когось», а לַחְכֹּם такого значення не має.",
    ro: "Ambele pot însemna a deveni mai înțelept, fără complement. Numai לְהַחְכִּים înseamnă și a-i face pe alții mai înțelepți; לַחְכֹּם nu are acest sens.",
  },
  // חכר
  {
    verbs: ["598-lehachkir:active", "596-lachkor:active"],
    en: "The two are opposite sides of one deal. לְהַחְכִּיר is what the owner does: to lease property out. לַחְכֹּר is what the tenant does: to take it on lease.",
  },
  // חלם
  {
    verbs: ["606-lehachlim:passive", "606-lehachlim:active"],
    en: "הָחְלַם is the formal passive of לְהַחְלִים. It is rarely used, because recovering has no object: a person simply gets well. Use לְהַחְלִים.",
    uk: "הָחְלַם є формальним пасивом до לְהַחְלִים. Він рідковживаний, бо одужання не має додатка: людина просто одужує. Вживайте לְהַחְלִים.",
    ro: "הָחְלַם este pasivul formal al lui לְהַחְלִים. Este rar folosit, fiindcă verbul nu are complement: omul pur și simplu se face bine. Se folosește לְהַחְלִים.",
  },
  // חלף
  {
    verbs: ["608-lehachalif:active", "609-lehitchalef:active"],
    en: "לְהַחֲלִיף takes an object: someone changes one thing for another. לְהִתְחַלֵּף has no direct object: people or things change places with each other, or are replaced.",
  },
  // חלץ
  {
    verbs: ["610-lechaletz:passive", "611-lehechaletz:active"],
    en: "חֻלַּץ is the pure passive: someone rescued the person. לְהֵחָלֵץ can also mean getting out of trouble by oneself.",
    uk: "חֻלַּץ є чистим пасивом: людину хтось урятував. לְהֵחָלֵץ може також означати, що людина вибралася з біди сама.",
    ro: "חֻלַּץ este pasivul pur: cineva a salvat persoana. לְהֵחָלֵץ poate însemna și că persoana a scăpat singură din necaz.",
  },
  // חלק
  {
    verbs: ["613-lechalek:passive", "615-lehachalik:active", "5468-lehechalek:active", "614-lehitchalek:active", "612-lachalok:active", "613-lechalek:active"],
    en: "לַחֲלֹק and לְחַלֵּק take an object: לְחַלֵּק is to split or hand out, לַחֲלֹק is to share something with others, or to disagree. חֻלַּק is the passive of לְחַלֵּק. לְהֵחָלֵק and לְהִתְחַלֵּק say that something divides; לְהִתְחַלֵּק is also to slip, like לְהַחֲלִיק.",
    uk: "לְחַלֵּק — ділити або роздавати щось, לַחֲלֹק — ділити щось з іншими або не погоджуватися. חֻלַּק — пасив до לְחַלֵּק. לְהֵחָלֵק і לְהִתְחַלֵּק — щось ділиться; לְהִתְחַלֵּק ще й послизатися, близько до לְהַחֲלִיק.",
    ro: "לְחַלֵּק înseamnă a împărți sau a distribui ceva, iar לַחֲלֹק, a împărți ceva cu alții sau a nu fi de acord. חֻלַּק este pasivul lui לְחַלֵּק. לְהֵחָלֵק și לְהִתְחַלֵּק: ceva se împarte; לְהִתְחַלֵּק înseamnă și a aluneca, la fel ca לְהַחֲלִיק.",
  },
  // חלשׁ
  {
    verbs: ["617-lehachalish:active", "2504-lehechalesh:active", "2503-lehitchalesh:active", "616-lachalosh:active"],
    en: "לְהַחֲלִישׁ is to make something weaker. The other three mean becoming weaker: לְהֵחָלֵשׁ is the everyday verb, לַחֲלֹשׁ means the same, and לְהִתְחַלֵּשׁ is literary.",
    uk: "לְהַחֲלִישׁ означає робити слабшим когось або щось. Решта три означають слабшати самому: לְהֵחָלֵשׁ повсякденне, לַחֲלֹשׁ має те саме значення, לְהִתְחַלֵּשׁ книжне.",
    ro: "לְהַחֲלִישׁ înseamnă a face mai slab pe cineva sau ceva. Celelalte trei înseamnă a deveni mai slab: לְהֵחָלֵשׁ este cel obișnuit, לַחֲלֹשׁ are același sens, iar לְהִתְחַלֵּשׁ este literar.",
  },
  // חמם
  {
    verbs: ["622-lehitchamem:active", "621-lechamem:active"],
    en: "לְחַמֵּם has an object: someone heats something or someone. לְהִתְחַמֵּם has none: a person or a thing becomes warm.",
  },
  // חמץ
  {
    verbs: ["623-lehachamitz:active", "2479-lehitchametz:active", "2478-lachmotz:active"],
    en: "All three can describe turning sour. לַחְמֹץ is also to ferment or rise, of dough; לְהִתְחַמֵּץ is a Talmudic verb for dough; לְהַחֲמִיץ is also to miss an opportunity.",
    uk: "Усі три можуть означати скисання. לַחְמֹץ означає також бродити, сходити (про тісто); לְהִתְחַמֵּץ є талмудичним словом про тісто; לְהַחֲמִיץ означає ще й пропустити нагоду.",
    ro: "Toate trei descriu acrirea sau dospirea. לַחְמֹץ înseamnă a fermenta, a dospi sau a se acri; לְהִתְחַמֵּץ este un verb talmudic despre aluat; לְהַחֲמִיץ înseamnă a se acri, dar și a rata o ocazie.",
  },
  // חמק
  {
    verbs: ["627-lehitchamek:active", "626-lachmok:active"],
    en: "לְהִתְחַמֵּק is to get out of something on purpose, like a duty or a question. לַחְמֹק is first of all to slip away quietly and unnoticed; in the sense of avoiding the two overlap.",
    uk: "לְהִתְחַמֵּק означає навмисно ухилятися, наприклад від обовʼязку чи запитання. לַחְמֹק насамперед означає непомітно вислизати; у значенні «уникати» вони збігаються.",
    ro: "לְהִתְחַמֵּק înseamnă a scăpa intenționat de ceva, de exemplu de o obligație sau de o întrebare. לַחְמֹק înseamnă întâi de toate a se strecura neobservat; în sensul de a evita, cele două se suprapun.",
  },
  // חמשׁ
  {
    verbs: ["8875-lechamesh:passive", "629-lehitchamesh:active"],
    en: "חֻמַּשׁ means that someone else supplied the weapons. לְהִתְחַמֵּשׁ is to arm or equip oneself.",
  },
  // חנה
  {
    verbs: ["631-lehachanot:active", "630-lachanot:active"],
    en: "לְהַחֲנוֹת takes the vehicle as its object: you park the car. לַחֲנוֹת has no object: the driver or the car is parked somewhere; it can also mean to camp.",
    ro: "לְהַחֲנוֹת are ca obiect vehiculul: parchezi mașina. לַחֲנוֹת nu are obiect: șoferul sau mașina parchează undeva; poate însemna și a-și așeza tabăra.",
  },
  // חנך
  {
    verbs: ["636-lechanech:passive", "3844-lehitchanech:active"],
    en: "חֻנַּךְ is the passive of לְחַנֵּךְ: parents or teachers educated the person. לְהִתְחַנֵּךְ is to get one's education or upbringing, seen from the learner's side.",
    ro: "חֻנַּךְ este pasivul lui לְחַנֵּךְ: părinții sau profesorii au educat persoana. לְהִתְחַנֵּךְ înseamnă a primi educație, privit din partea celui care învață.",
  },
  // חנן
  {
    verbs: ["2514-mechunan:active", "6597-lehechen:active"],
    en: "The two mean the same: to have been given a talent or quality. They differ in form: חֻנַּן is Pu'al, לְהֵחֵן is Nif'al. A gifted child is called מְחֻנָּן, from the first of these forms.",
    uk: "Значення в них однакове: мати дарований талант чи якість. Різниться форма: חֻנַּן — Пуʼаль, לְהֵחֵן — Ніфʼаль. Від Пуʼаля походить і слово מְחֻנָּן, «обдарований».",
    ro: "Cele două înseamnă același lucru: a avea un talent sau o calitate dăruită. Diferă forma: חֻנַּן este Pu'al, לְהֵחֵן este Nif'al. Din Pu'al vine și מְחֻנָּן, „supradotat”.",
  },
  // חנק
  {
    verbs: ["4998-lehachnik:active", "642-lehechanek:active", "641-lachanok:active"],
    en: "לַחֲנֹק and לְהַחְנִיק are done to someone: to choke them or cut off their air. לְהֵחָנֵק is what happens to the one who cannot breathe: to choke, to be strangled.",
    uk: "לַחֲנֹק і לְהַחְנִיק спрямовані на когось: душити, перекривати дихання. לְהֵחָנֵק стосується того, кому бракує повітря: задихатися або бути задушеним.",
    ro: "לַחֲנֹק și לְהַחְנִיק se fac asupra cuiva: a-l sufoca, a-i tăia respirația. לְהֵחָנֵק este ce pățește cel care nu poate respira: a se sufoca sau a fi sugrumat.",
  },
  // חסל
  {
    verbs: ["647-lechasel:passive", "648-lehitchasel:active"],
    en: "חֻסַּל is the passive of לְחַסֵּל: someone eliminates a person or a thing. לְהִתְחַסֵּל is Hitpa'el: the thing comes to its end, and no doer is in view.",
    ro: "חֻסַּל este pasivul lui לְחַסֵּל: cineva elimină o persoană sau un lucru. לְהִתְחַסֵּל este Hitpa'el: lucrul ajunge la sfârșit, fără a arăta cine a făcut-o.",
  },
  // חסן
  {
    verbs: ["651-lechasen:passive", "652-lehitchasen:active", "4893-lehitchasen:active"],
    en: "חֻסַּן is the passive: someone strengthened or vaccinated the person. לְהִתְחַסֵּן is to grow stronger or get immunised oneself; its two entries are spelled the same, and one covers only immunisation.",
    ro: "חֻסַּן este pasivul: cineva a întărit sau a vaccinat persoana. לְהִתְחַסֵּן înseamnă a se întări sau a se imuniza; cele două intrări se scriu la fel, iar una se referă doar la imunizare.",
  },
  // חסר
  {
    verbs: ["2533-lehachsir:passive", "654-lechaser:passive"],
    en: "Both are passives, of different verbs: הָחְסַר belongs to לְהַחְסִיר and can also mean to be left out; חֻסַּר belongs to לְחַסֵּר and can also mean to be reduced.",
    uk: "Обидва — пасиви, але від різних дієслів: הָחְסַר — від לְהַחְסִיר, може означати й «бути пропущеним»; חֻסַּר — від לְחַסֵּר, може означати й «бути зменшеним».",
    ro: "Ambele sunt pasive, ale unor verbe diferite: הָחְסַר ține de לְהַחְסִיר și poate însemna și „a fi omis”; חֻסַּר ține de לְחַסֵּר și poate însemna și „a fi redus”.",
  },
  {
    verbs: ["2533-lehachsir:active", "653-lachsor:active", "654-lechaser:active"],
    en: "לַחְסֹר has no object: something is lacking or running low. לְהַחְסִיר and לְחַסֵּר both mean subtracting; לְהַחְסִיר is also to miss a class, לְחַסֵּר also to reduce.",
    uk: "לַחְסֹר не має додатка: чогось бракує або меншає. לְהַחְסִיר і לְחַסֵּר обидва означають «віднімати»; לְהַחְסִיר ще й «пропускати» урок, а לְחַסֵּר «зменшувати».",
    ro: "לַחְסֹר spune că ceva lipsește sau se împuținează. לְהַחְסִיר și לְחַסֵּר înseamnă ambele a scădea; לְהַחְסִיר este și a lipsi de la o oră, iar לְחַסֵּר și a reduce.",
  },
  // חפף
  {
    verbs: ["658-lechofef:passive", "658-lechofef:active", "657-lachof:active", "4974-lachpof:active"],
    en: "לְחוֹפֵף is to overlap with something, and חוֹפַף is its rare passive. לָחֹף is close to it: to coincide or overlap. לַחְפֹּף is rather to match or correspond, and in literary Hebrew also to cover and protect.",
    uk: "לְחוֹפֵף означає частково збігатися з чимось або перекривати щось, а חוֹפַף — його рідкісний пасив. לָחֹף близьке за змістом: збігатися, накладатися. לַחְפֹּף — радше відповідати чомусь, а в літературній мові ще й прикривати, захищати.",
    ro: "לְחוֹפֵף înseamnă a se suprapune cu ceva, iar חוֹפַף este pasivul lui, rar. לָחֹף este apropiat: a coincide sau a se suprapune. לַחְפֹּף înseamnă mai degrabă a corespunde, iar în limba literară și a acoperi, a proteja.",
  },
  // חקק
  {
    verbs: ["671-lechokek:passive", "3084-lehechakek:active"],
    en: "חוֹקַק is the passive of לְחוֹקֵק and is only about laws: lawmakers passed it. לְהֵחָקֵק can also be said of a law, but it means to be engraved as well.",
    uk: "חוֹקַק є пасивом до לְחוֹקֵק і стосується лише законів: законодавці ухвалили закон. לְהֵחָקֵק теж кажуть про закон, але воно означає ще й бути вигравіюваним.",
  },
  // חרב
  {
    verbs: ["676-lehachariv:passive", "675-lehecharev:active", "674-lacharov:active"],
    en: "הָחֳרַב is the passive of לְהַחֲרִיב: someone destroys the place. לְהֵחָרֵב says that it was destroyed, with less attention to who did it. לַחֲרֹב is to fall into ruin, to become desolate.",
    uk: "הָחֳרַב є пасивом до לְהַחֲרִיב: хтось руйнує місце. לְהֵחָרֵב каже, що його зруйновано, і менше зважає на те, хто це зробив. לַחֲרֹב означає занепадати, ставати пусткою.",
    ro: "הָחֳרַב este pasivul lui לְהַחֲרִיב: cineva distruge locul. לְהֵחָרֵב spune că locul a fost distrus, cu mai puțină atenție la autor. לַחֲרֹב înseamnă a ajunge în ruină, a rămâne pustiu.",
  },
  // חרז
  {
    verbs: ["685-lehecharez:active", "4212-lehitcharez:active", "684-lacharoz:active"],
    en: "לַחֲרֹז is what a person does: to make rhymes. לְהִתְחָרֵז is said of the words, which rhyme with each other. לְהֵחָרֵז is to be put into rhyme, or to be strung, like beads.",
    ro: "לַחֲרֹז este ceea ce face omul: compune rime. לְהִתְחָרֵז se spune despre cuvintele care rimează între ele. לְהֵחָרֵז înseamnă a fi pus în rimă sau a fi înșirat, ca mărgelele.",
  },
  // חשׁך
  {
    verbs: ["708-lehachshich:active", "707-lachshoch:active"],
    en: "לַחְשֹׁךְ is only to become dark, with no object. לְהַחְשִׁיךְ can mean that too, but it can also take an object: to make something dark.",
    uk: "לַחְשֹׁךְ — лише темніти, без додатка. לְהַחְשִׁיךְ теж може означати «темніти», але може мати й додаток: робити щось темним.",
    ro: "לַחְשֹׁךְ înseamnă numai a se întuneca, fără obiect. לְהַחְשִׁיךְ poate însemna și el asta, dar poate avea și un obiect: a face ceva întunecat.",
  },
  // חשׁל
  {
    verbs: ["709-lechashel:passive", "5091-lehitchashel:active"],
    en: "חֻשַּׁל is the passive of לְחַשֵּׁל: someone forged the metal or toughened the person. לְהִתְחַשֵּׁל is to become forged or toughened, without naming who does it.",
    ro: "חֻשַּׁל este pasivul lui לְחַשֵּׁל: cineva a forjat metalul sau a călit persoana. לְהִתְחַשֵּׁל înseamnă a se căli, fără să se spună cine o face.",
  },
  // חשׁמל
  {
    verbs: ["710-lechashmel:passive", "711-lehitchashmel:active"],
    en: "לְהִתְחַשְׁמֵל is about a person or animal that gets an electric shock. חֻשְׁמַל is the passive of an active verb: it can mean this too, but also to be electrified, like a railway line or a fence.",
  },
  // חשׁק
  {
    verbs: ["716-lehitchashek:active", "714-lachshok:active"],
    en: "לְהִתְחַשֵּׁק is to feel like something, a passing wish, usually said as מִתְחַשֵּׁק לִי (I feel like). לַחְשֹׁק (ב-) is a stronger desire, to covet someone or something.",
    uk: "לְהִתְחַשֵּׁק передає мимовільну охоту, зазвичай у звороті מִתְחַשֵּׁק לִי (мені хочеться). לַחְשֹׁק (ב-) означає сильніше бажання: жадати когось або чогось.",
    ro: "לְהִתְחַשֵּׁק exprimă o poftă de moment, de obicei în construcția מִתְחַשֵּׁק לִי (am chef). לַחְשֹׁק (ב-) este o dorință mai puternică: a râvni la cineva sau la ceva.",
  },
  // חתך
  {
    verbs: ["718-lachtoch:active", "5618-lechatech:active"],
    en: "לַחְתֹּךְ is the everyday verb for cutting anything. לְחַתֵּךְ is to carve or shape material such as wood or metal; its plain sense of cutting is Talmudic.",
    uk: "לַחְתֹּךְ є повсякденним дієсловом для будь-якого різання. לְחַתֵּךְ означає вирізати з дерева, металу тощо; просте значення «різати» в нього талмудичне.",
    ro: "לַחְתֹּךְ este verbul de zi cu zi pentru orice fel de tăiere. לְחַתֵּךְ înseamnă a ciopli un material precum lemnul sau metalul; sensul simplu de a tăia este talmudic.",
  },
  // חתם
  {
    verbs: ["723-lehachtim:passive", "722-lehechatem:active"],
    uk: "לְהֵחָתֵם кажуть про документ: його підписали або скріпили печаткою. הָחְתַּם кажуть про людину: її змусили щось підписати або на щось підписали.",
  },
  // טבל
  {
    verbs: ["4109-lehatbil:passive", "731-lehitavel:active"],
    en: "הֻטְבַּל is the passive of the Hif'il verb לְהַטְבִּיל and also covers being baptized. לְהִטָּבֵל is the Nif'al partner of לִטְבֹּל, to dip.",
    uk: "הֻטְבַּל — пасив до לְהַטְבִּיל (Гіфʼіль), означає також «бути охрещеним». לְהִטָּבֵל — пара Ніфʼаль до לִטְבֹּל, «вмочати».",
    ro: "הֻטְבַּל este pasivul verbului Hif'il לְהַטְבִּיל și înseamnă și „a fi botezat”. לְהִטָּבֵל este perechea Nif'al a lui לִטְבֹּל, „a înmuia”.",
  },
  {
    verbs: ["4109-lehatbil:active", "730-litbol:active"],
    en: "The two mean the same when you dip something in a liquid. Only לְהַטְבִּיל also means to baptize someone.",
    uk: "Коли йдеться про занурення чогось у рідину, לִטְבֹּל і לְהַטְבִּיל означають те саме. Лише לְהַטְבִּיל має ще й значення «хрестити».",
    ro: "Când e vorba de a înmuia ceva într-un lichid, לִטְבֹּל și לְהַטְבִּיל înseamnă același lucru. Numai לְהַטְבִּיל înseamnă și a boteza.",
  },
  // טבע
  {
    verbs: ["734-lehatbia:passive", "733-lehitavea:active"],
    en: "Both can be said of coins and mean the same there. הֻטְבַּע covers more: it is also used of a mark that is stamped and of a new term that is coined.",
    uk: "Про монети можна сказати обома, і значення те саме. הֻטְבַּע ширше: так кажуть і про відтиснутий знак, і про новостворений термін.",
    ro: "Despre monede se pot folosi ambele, cu același sens. הֻטְבַּע acoperă mai mult: se spune și despre un semn imprimat sau despre un termen nou creat.",
  },
  {
    verbs: ["734-lehatbia:active", "5179-lehatbia:active", "732-litboa:active"],
    en: "In water, לִטְבֹּעַ is to go under oneself, while לְהַטְבִּיעַ is to make someone or something go under. For coins, both mean to mint; לְהַטְבִּיעַ is also to impress a mark.",
    uk: "Про воду: לִטְבֹּעַ означає тонути самому, а לְהַטְבִּיעַ означає топити когось чи щось. Про монети обидва означають карбувати; לְהַטְבִּיעַ означає ще й відтискати знак.",
    ro: "În apă, לִטְבֹּעַ înseamnă a se îneca sau a se scufunda, iar לְהַטְבִּיעַ a îneca ori a scufunda pe cineva sau ceva. Despre monede, ambele înseamnă a bate; לְהַטְבִּיעַ înseamnă și a imprima un semn.",
  },
  // טגן
  {
    verbs: ["735-letagen:passive", "7246-lehitagen:active"],
    en: "טֻגַּן is the passive of לְטַגֵּן: someone fried the food. לְהִטַּגֵּן describes the food as it fries in the pan, without mentioning the cook.",
  },
  // טהר
  {
    verbs: ["736-letaher:passive", "4931-lehitaher:active", "4934-lehitaher:active", "2753-lithor:active"],
    en: "טֹהַר is the passive: someone purified the person or thing, or cleared them of suspicion. לְהִטַּהֵר is mostly to purify oneself. לְהִטָּהֵר is a literary verb for becoming pure, and לִטְהֹר is biblical and also means being pure.",
    uk: "טֹהַר є пасивом: когось або щось очистили, зокрема від підозри. לְהִטַּהֵר здебільшого означає очищати себе. לְהִטָּהֵר є книжним дієсловом «ставати чистим», а לִטְהֹר є біблійним і означає також «бути чистим».",
    ro: "טֹהַר este pasivul: cineva a purificat persoana sau lucrul ori a înlăturat bănuiala. לְהִטַּהֵר înseamnă mai ales a se purifica pe sine. לְהִטָּהֵר este un verb livresc pentru a deveni pur, iar לִטְהֹר este biblic și înseamnă și a fi pur.",
  },
  // טוס
  {
    verbs: ["741-lehatis:active", "740-latus:active"],
    en: "לָטוּס is to travel by air or, of the plane, to be in flight. לְהָטִיס has an object: to pilot an aircraft or to fly someone somewhere.",
  },
  // טלא
  {
    verbs: ["7793-lehatli:passive", "7435-letale:passive"],
    en: "Two passives with the same meaning: הֻטְלָא belongs to the Hif'il לְהַטְלִיא, טֻלָּא to the Pi'el לְטַלֵּא. טֻלָּא is literary and rare.",
    uk: "Два пасиви з однаковим значенням: הֻטְלָא належить до לְהַטְלִיא (Гіфʼіль), טֻלָּא до לְטַלֵּא (Піʼель). טֻלָּא книжне й рідкісне.",
    ro: "Două pasive cu același sens: הֻטְלָא ține de לְהַטְלִיא (Hif'il), iar טֻלָּא de לְטַלֵּא (Pi'el). טֻלָּא este literar și rar.",
  },
  {
    verbs: ["7793-lehatli:active", "7435-letale:active"],
    en: "The two mean the same: to put a patch on something. לְהַטְלִיא is the usual verb; לְטַלֵּא is literary and rare.",
    uk: "Значення в них однакове: ставити латку. לְהַטְלִיא — звичайне дієслово, а לְטַלֵּא — літературне й рідкісне.",
    ro: "Cele două înseamnă același lucru: a pune un petic. לְהַטְלִיא este verbul obișnuit, iar לְטַלֵּא este literar și rar.",
  },
  // טמא
  {
    verbs: ["747-letame:passive", "748-lehitame:active"],
    en: "טֻמָּא is the passive of לְטַמֵּא: someone or something defiled it. לְהִטָּמֵא is to become impure, whether or not anyone caused it.",
  },
  // טמן
  {
    verbs: ["751-lehatmin:passive", "750-lehitamen:active"],
    en: "הֻטְמַן is the passive of לְהַטְמִין: someone hides or plants a thing in a secret place, or buries it. לְהִטָּמֵן is only about being buried, for example of a dead person.",
    uk: "הֻטְמַן є пасивом до לְהַטְמִין: хтось ховає, таємно закладає або закопує щось. לְהִטָּמֵן стосується лише поховання чи закопування, наприклад про померлого.",
    ro: "הֻטְמַן este pasivul lui לְהַטְמִין: cineva ascunde, plasează pe furiș sau îngroapă ceva. לְהִטָּמֵן se referă numai la îngropare, de exemplu despre un mort.",
  },
  {
    verbs: ["751-lehatmin:active", "749-litmon:active"],
    en: "Both take an object, and in the sense of hiding they overlap. לִטְמֹן is closer to burying something; לְהַטְמִין is also used for planting something secretly.",
    uk: "Обидва потребують додатка і збігаються у значенні «ховати». לִטְמֹן ближче до «закопувати»; לְהַטְמִין кажуть і тоді, коли щось таємно закладають.",
    ro: "Ambele cer un obiect și se suprapun în sensul de a ascunde. לִטְמֹן este mai aproape de a îngropa; לְהַטְמִין se spune și când ceva este plasat pe ascuns.",
  },
  // טמע
  {
    verbs: ["4071-lehatmia:passive", "4362-lehitamea:active"],
    en: "הֻטְמַע is a pure passive: someone absorbed the thing or built it into something. לְהִטָּמֵעַ is said of people or things that blend in by themselves.",
  },
  // טען
  {
    verbs: ["2459-lehatin:passive", "5666-lehitaen:active"],
    en: "הֻטְעַן is the passive of לְהַטְעִין: someone loaded the cargo or charged the battery. לְהִטָּעֵן can describe the loading or charging without anyone behind it, and also means to be claimed.",
    ro: "הֻטְעַן este pasivul lui לְהַטְעִין: cineva a încărcat marfa sau bateria. לְהִטָּעֵן poate descrie încărcarea fără să se gândească la autor și înseamnă și a fi susținut, despre o afirmație.",
  },
  {
    verbs: ["2459-lehatin:active", "757-liton:active"],
    en: "Both can mean to load cargo or to charge a battery, and there they overlap. Only לִטְעֹן also means to claim or argue.",
    uk: "Обидва можуть означати «вантажити» і «заряджати», і тут вони збігаються. Лише לִטְעֹן означає ще й «стверджувати, доводити».",
    ro: "Ambele pot însemna a încărca o marfă sau o baterie, iar aici se suprapun. Numai לִטְעֹן înseamnă și a susține, a argumenta.",
  },
  // טרק
  {
    verbs: ["773-lehitarek:active", "772-litrok:active"],
    uk: "לִטְרֹק означає грюкати дверима: це робить людина. לְהִטָּרֵק кажуть про самі двері, які зачиняються з грюкотом.",
  },
  // טשׁטשׁ
  {
    verbs: ["774-letashtesh:passive", "6632-lehitashtesh:active", "775-lehittashtesh:active"],
    en: "לְהִטַּשְׁטֵשׁ and לְהִתְטַשְׁטֵשׁ are two forms of the same Hitpa'el verb: something becomes blurred by itself. טֻשְׁטַשׁ is the passive of לְטַשְׁטֵשׁ: someone blurs it or covers it up.",
    ro: "לְהִטַּשְׁטֵשׁ și לְהִתְטַשְׁטֵשׁ sunt două forme ale aceluiași verb Hitpa'el: ceva devine neclar de la sine. טֻשְׁטַשׁ este pasivul lui לְטַשְׁטֵשׁ: cineva estompează sau acoperă ceva.",
  },
  // יאשׁ
  {
    verbs: ["778-lehivaesh:active", "779-lehityaesh:active"],
    en: "The two mean the same. לְהִתְיָאֵשׁ is the everyday verb; לְהִוָּאֵשׁ is more formal.",
    uk: "Обидва дієслова означають те саме. לְהִתְיָאֵשׁ є повсякденним, לְהִוָּאֵשׁ звучить офіційніше.",
    ro: "Cele două înseamnă același lucru. לְהִתְיָאֵשׁ este verbul de zi cu zi; לְהִוָּאֵשׁ este mai formal.",
  },
  // יבב
  {
    verbs: ["781-leyabev:passive", "781-leyabev:active"],
    en: "לְיַבֵּב is the verb in use: someone wails or sobs. יֻבַּב is its formal passive, and since wailing normally has no object, it is hardly ever used.",
    uk: "Уживане дієслово — לְיַבֵּב: хтось голосить або ридає. יֻבַּב — його формальний пасив; ця дія зазвичай не має додатка, тож форма майже не трапляється.",
    ro: "Verbul folosit este לְיַבֵּב: cineva se tânguiește sau suspină. יֻבַּב este pasivul lui formal și, cum acțiunea nu are de obicei un obiect, aproape că nu apare.",
  },
  // יבשׁ
  {
    verbs: ["784-lehityabesh:active", "783-leyabesh:active", "2489-livosh:active"],
    en: "לְיַבֵּשׁ is to dry something. לְהִתְיַבֵּשׁ and לִיבֹשׁ have no object: the thing dries by itself, and here the two mean practically the same.",
    uk: "לְיַבֵּשׁ означає сушити щось. לְהִתְיַבֵּשׁ і לִיבֹשׁ не мають додатка: річ сохне сама, і тут вони означають практично те саме.",
    ro: "לְיַבֵּשׁ înseamnă a usca ceva. לְהִתְיַבֵּשׁ și לִיבֹשׁ nu au complement: lucrul se usucă singur, iar aici cele două înseamnă practic același lucru.",
  },
  // יגע
  {
    verbs: ["786-lehityagea:active", "785-leyagea:active"],
    ro: "לְיַגֵּעַ are obiect: cineva sau ceva obosește pe altcineva. לְהִתְיַגֵּעַ nu are: persoana însăși obosește sau trudește.",
  },
  // ידה
  {
    verbs: ["790-leyadot:active", "2802-lidot:active"],
    en: "The two mean the same. לִידוֹת is biblical; the later verb is לְיַדּוֹת, said especially of throwing stones.",
    uk: "Значення однакове. לִידוֹת біблійне, а поза біблійною мовою вживають לְיַדּוֹת, особливо про каміння.",
    ro: "Cele două înseamnă același lucru. לִידוֹת este biblic; în afara limbii biblice se folosește לְיַדּוֹת, mai ales despre pietre.",
  },
  // ידע
  {
    verbs: ["793-lehodia:active", "2602-leyadea:active"],
    en: "To inform is לְהוֹדִיעַ with ל־ before the person, but לְיַדֵּעַ with a direct object (את). לְיַדֵּעַ is also a grammar term: to make a noun definite.",
    ro: "Pentru a informa pe cineva, לְהוֹדִיעַ cere ל־ înaintea persoanei, iar לְיַדֵּעַ cere obiect direct (את). לְיַדֵּעַ este și termen gramatical: a articula hotărât un substantiv.",
  },
  // יכח
  {
    verbs: ["807-lehochiach:passive", "799-lehivacheach:active"],
    en: "הוּכַח is said of a fact or claim that someone proved. לְהִוָּכֵחַ can mean this too, but it is also said of a person who sees that something is true, with ב־.",
    uk: "הוּכַח кажуть про факт або твердження, яке хтось довів. לְהִוָּכֵחַ теж може це означати, але його кажуть і про людину, яка в чомусь переконалася, з ב־.",
    ro: "הוּכַח se spune despre un fapt sau o afirmație dovedită de cineva. לְהִוָּכֵחַ poate avea și el acest sens, dar se spune și despre omul care se convinge de ceva, cu ב־.",
  },
  // ילד
  {
    verbs: ["54-leholid:passive", "809-leholid:passive", "53-lehivaled:active", "800-lehivaled:active"],
    en: "לְהִוָּלֵד is the normal verb for being born. הוּלַד is the passive of לְהוֹלִיד, to beget: it points to whoever or whatever produced the result, and also fits things. Each of the two verbs is listed twice here.",
    uk: "לְהִוָּלֵד — звичайне дієслово для «народжуватися». הוּלַד — пасив до לְהוֹלִיד, «породжувати»: воно вказує на того, хто або що породило, і підходить також для речей. Кожне з двох дієслів подано тут двічі.",
    ro: "לְהִוָּלֵד este verbul obișnuit pentru „a se naște”. הוּלַד este pasivul lui לְהוֹלִיד, „a zămisli”: trimite la cine sau ce a produs rezultatul și se potrivește și lucrurilor. Fiecare dintre cele două verbe apare aici de două ori.",
  },
  {
    verbs: ["54-leholid:active", "809-leholid:active", "808-laledet:active"],
    en: "לָלֶדֶת is mainly what a mother does: to give birth. לְהוֹלִיד is to father a child, or to bring something about; it is listed twice, with the same meaning.",
    uk: "לָלֶדֶת передусім каже про матір: народжувати. לְהוֹלִיד означає стати батьком дитини або породити щось; його подано двічі з тим самим значенням.",
    ro: "לָלֶדֶת spune mai ales ce face mama: a naște. לְהוֹלִיד înseamnă a deveni tatăl unui copil sau a da naștere unui lucru; apare de două ori, cu același sens.",
  },
  // ינק
  {
    verbs: ["813-lehenik:active", "9081-lehanik:active", "812-linok:active"],
    en: "לְהֵינִיק is what the mother does: to breast-feed. לְהָנִיק is the same verb in a non-standard spelling. לִינֹק is what the baby does: to suck milk.",
    uk: "לְהֵינִיק — це дія матері: годувати груддю. לְהָנִיק — те саме дієслово в нестандартному написанні. לִינֹק — це дія дитини: ссати груди.",
    ro: "לְהֵינִיק este ceea ce face mama: alăptează. לְהָנִיק este același verb, scris nestandard. לִינֹק este ceea ce face copilul: suge.",
  },
  // יסד
  {
    verbs: ["815-leyased:passive", "816-lehivased:active"],
    en: "יֻסַּד is the passive of לְיַסֵּד: someone founded it. לְהִוָּסֵד looks at the event itself, the coming into being of a body or place. In practice the meanings overlap.",
    uk: "יֻסַּד є пасивом до לְיַסֵּד: хтось це заснував. לְהִוָּסֵד передає саму подію, появу організації чи місця. На практиці значення збігаються.",
    ro: "יֻסַּד este pasivul lui לְיַסֵּד: cineva a fondat lucrul respectiv. לְהִוָּסֵד privește evenimentul în sine, apariția unei organizații sau a unui loc. În practică, sensurile se suprapun.",
  },
  {
    verbs: ["814-lisod:active", "815-leyased:active"],
    en: "The two mean the same. לְיַסֵּד is the usual verb today; לִיסֹד is literary.",
    uk: "Обидва дієслова означають те саме. Сьогодні зазвичай уживають לְיַסֵּד, а לִיסֹד є книжним.",
    ro: "Cele două înseamnă același lucru. Astăzi se folosește de obicei לְיַסֵּד; לִיסֹד este literar.",
  },
  // יסף
  {
    verbs: ["818-lehosif:passive", "817-lehivasef:active", "6028-lehitosef:active"],
    en: "הוּסַף is the pure passive: someone added it. לְהִוָּסֵף and לְהִתּוֹסֵף say that something comes on top of what was there, without pointing to a doer; לְהִתּוֹסֵף can also mean to join.",
    uk: "הוּסַף є чистим пасивом: це хтось додав. לְהִוָּסֵף і לְהִתּוֹסֵף означають, що щось додається до наявного, без вказівки на виконавця; לְהִתּוֹסֵף може також означати «приєднуватися».",
    ro: "הוּסַף este pasivul pur: cineva a adăugat lucrul. לְהִוָּסֵף și לְהִתּוֹסֵף spun că ceva vine în plus, fără a indica un autor; לְהִתּוֹסֵף poate însemna și a se alătura.",
  },
  {
    verbs: ["5718-yosef:active", "818-lehosif:active"],
    en: "The two mean the same; לְהוֹסִיף is the verb used today, and יָסַף is archaic.",
    uk: "Значення однакове; сьогодні вживають לְהוֹסִיף, а יָסַף — архаїчне.",
    ro: "Cele două înseamnă același lucru; azi se folosește לְהוֹסִיף, iar יָסַף este arhaic.",
  },
  // יעד
  {
    verbs: ["822-muad:active", "7740-lehoid:passive", "2448-leyaed:passive", "821-lehivaed:active"],
    en: "יֹעַד is the passive of the Pi'el לְיַעֵד, הוּעַד of the Hif'il לְהוֹעִיד: someone sets the purpose or role. The other entry of הוּעַד, with ל-, says what a thing is meant for. לְהִוָּעֵד overlaps with it there, but also means to meet.",
    uk: "יֹעַד є пасивом до לְיַעֵד (Піʼель), הוּעַד до לְהוֹעִיד (Гіфʼіль): хтось визначає мету чи роль. Друга стаття הוּעַד, з ל-, каже, для чого річ призначена. לְהִוָּעֵד тут із нею збігається, але означає ще й зустрічатися.",
    ro: "יֹעַד este pasivul lui לְיַעֵד (Pi'el), iar הוּעַד al lui לְהוֹעִיד (Hif'il): cineva stabilește scopul sau rolul. Cealaltă intrare הוּעַד, cu ל-, arată pentru ce e făcut un lucru. לְהִוָּעֵד se suprapune cu ea, dar înseamnă și a se întâlni.",
  },
  {
    verbs: ["7740-lehoid:active", "2448-leyaed:active", "2757-liod:active"],
    en: "All three mean to set someone or something aside for a role or purpose. לְיַעֵד is the usual modern verb, and לִיעֹד is literary. לְהוֹעִיד is the Hif'il verb with the same meaning.",
    uk: "Усі три означають призначати когось або щось для певної ролі чи мети. לְיַעֵד — звичайне сучасне дієслово, לִיעֹד — літературне, а לְהוֹעִיד — дієслово Гіфʼілю з тим самим значенням.",
    ro: "Toate trei înseamnă a destina pe cineva sau ceva unui rol ori scop. לְיַעֵד este verbul modern obișnuit, לִיעֹד este literar, iar לְהוֹעִיד este verbul Hif'il cu același sens.",
  },
  // יעל
  {
    verbs: ["825-lehoil:passive", "825-lehoil:active"],
    ro: "הוּעַל este pasivul formal al lui לְהוֹעִיל. Este rar folosit, fiindcă verbul nu are complement direct, ci se leagă cu ל-; se folosește לְהוֹעִיל.",
  },
  // יעץ
  {
    verbs: ["827-lehivaetz:active", "828-lehityaetz:active"],
    en: "The two mean nearly the same. לְהִתְיַעֵץ is the everyday verb and takes עם; לְהִוָּעֵץ is more formal and takes ב־.",
    uk: "Значення майже однакові. לְהִתְיַעֵץ є повсякденним і вживається з עם; לְהִוָּעֵץ є більш офіційним і вживається з ב־.",
    ro: "Cele două înseamnă aproape același lucru. לְהִתְיַעֵץ este verbul de zi cu zi și se folosește cu עם; לְהִוָּעֵץ este mai formal și se folosește cu ב־.",
  },
  {
    verbs: ["2430-leyaetz:active", "826-lautz:active"],
    en: "The meaning is the same. לְיַעֵץ is the everyday verb, also for professional counselling; לָעוּץ belongs to literary language.",
    uk: "Значення те саме. לְיַעֵץ є повсякденним дієсловом, також про фахові консультації; לָעוּץ належить до книжної мови.",
    ro: "Sensul este același. לְיַעֵץ este verbul de zi cu zi, folosit și pentru consilierea profesională; לָעוּץ ține de limba literară.",
  },
  // יפע
  {
    verbs: ["831-lehofia:passive", "831-lehofia:active"],
    en: "לְהוֹפִיעַ is the verb in use: someone appears or performs. הוּפַע is its formal passive, and since appearing has no object, it is hardly ever used.",
    uk: "Уживане дієслово — לְהוֹפִיעַ: хтось зʼявляється або виступає. הוּפַע — його формальний пасив; ця дія не має додатка, тож форма майже не трапляється.",
    ro: "Verbul folosit este לְהוֹפִיעַ: cineva apare sau joacă pe scenă. הוּפַע este pasivul lui formal și, cum acțiunea nu are obiect, aproape că nu apare.",
  },
  // יצב
  {
    verbs: ["836-lehityatzev:active", "835-leyatzev:active"],
    en: "לְיַצֵּב is to make something stable; לְהִתְיַצֵּב is to become stable by itself, and also to appear before someone.",
  },
  // יצג
  {
    verbs: ["870-lehatzig:passive", "837-leyatzeg:passive"],
    en: "הֻצַּג is the passive of לְהַצִּיג: something is shown or put on display. יֻצַּג is the passive of לְיַצֵּג: mostly to be represented by someone, for example by a lawyer.",
    uk: "הֻצַּג — пасив до לְהַצִּיג: щось показують або виставляють. יֻצַּג — пасив до לְיַצֵּג: здебільшого це коли когось представляє інша особа, наприклад адвокат.",
    ro: "הֻצַּג este pasivul lui לְהַצִּיג: ceva este arătat sau expus. יֻצַּג este pasivul lui לְיַצֵּג: mai ales a fi reprezentat de cineva, de exemplu de un avocat.",
  },
  {
    verbs: ["870-lehatzig:active", "837-leyatzeg:active"],
    en: "לְהַצִּיג is to show or present something to people. לְיַצֵּג is mainly to represent: to act for someone or to stand for something.",
    uk: "לְהַצִּיג означає показувати щось або знайомити з чимось чи кимось. לְיַצֵּג означає представляти когось: діяти від його імені або бути його символом.",
    ro: "לְהַצִּיג înseamnă a arăta sau a prezenta ceva cuiva. לְיַצֵּג înseamnă mai ales a reprezenta: a acționa în numele cuiva sau a simboliza ceva.",
  },
  // יצק
  {
    verbs: ["839-mutzak:active", "4627-lehivatzek:active"],
    en: "Both say that metal is poured into a mould, one in Huf'al and the other in Nif'al. There is no clear difference in meaning between הוּצַק and לְהִוָּצֵק.",
    uk: "Обидва кажуть, що метал заливають у форму: одне в Гуфʼалі, друге в Ніфʼалі. Чіткої різниці у значенні між הוּצַק і לְהִוָּצֵק немає.",
    ro: "Ambele spun că metalul este turnat într-o formă, unul în Huf'al, celălalt în Nif'al. Între הוּצַק și לְהִוָּצֵק nu există o diferență clară de sens.",
  },
  // יצר
  {
    verbs: ["2433-leyatzer:passive", "841-lehivatzer:active"],
    en: "יֻצַּר means that someone made or manufactured the thing. לְהִוָּצֵר is to come into being, often with no maker: a situation or a problem is created.",
  },
  {
    verbs: ["840-litzor:active", "2433-leyatzer:active"],
    en: "Both take an object. לִיצֹר is to create, to bring something new into being; לְיַצֵּר is mainly to produce or manufacture, for example goods in a factory.",
    uk: "Обидва мають додаток. לִיצֹר — творити, давати початок чомусь новому; לְיַצֵּר — передусім виробляти, наприклад товари на фабриці.",
    ro: "Ambele au un obiect. לִיצֹר înseamnă a crea, a da naștere la ceva nou; לְיַצֵּר înseamnă mai ales a produce, de exemplu mărfuri într-o fabrică.",
  },
  // יקר
  {
    verbs: ["846-lehokir:passive", "2759-likor:active"],
    ro: "הוּקַר este pasivul lui לְהוֹקִיר: cineva respectă și prețuiește persoana sau lucrul. לִיקֹר este literar și descrie starea de a fi drag, prețios.",
  },
  // ירא
  {
    verbs: ["2449-lehityare:active", "847-liro:active"],
    en: "Both mean to be afraid. לִירֹא is the basic verb; לְהִתְיָרֵא is literary and can also express awe.",
    uk: "Обидва означають «боятися». לִירֹא — основне дієслово, а לְהִתְיָרֵא — літературне й може передавати ще й благоговіння.",
    ro: "Ambele înseamnă a se teme. לִירֹא este verbul de bază, iar לְהִתְיָרֵא este literar și poate exprima și venerația.",
  },
  // ירד
  {
    verbs: ["849-lehorid:active", "848-laredet:active"],
    ro: "לָרֶדֶת înseamnă a coborî tu însuți, de exemplu pe scări. לְהוֹרִיד înseamnă a coborî ceva sau pe cineva, a da jos; cere complement.",
  },
  // ישׁב
  {
    verbs: ["2455-lehityashev:active", "2456-leyashev:active", "9-lashevet:active"],
    en: "לָשֶׁבֶת is mainly to be sitting, לְהִתְיַשֵּׁב is to sit down, and both can mean to settle in a place. לְיַשֵּׁב takes an object: to settle a land with people, or to settle a dispute.",
    uk: "לָשֶׁבֶת насамперед означає сидіти, לְהִתְיַשֵּׁב означає сідати, і обидва можуть означати «оселятися». לְיַשֵּׁב має додаток: заселяти край або залагоджувати суперечку.",
    ro: "לָשֶׁבֶת înseamnă mai ales a ședea, לְהִתְיַשֵּׁב înseamnă a se așeza, iar ambele pot însemna a se stabili undeva. לְיַשֵּׁב cere un obiect: a popula un ținut sau a aplana o dispută.",
  },
  // ישׁע
  {
    verbs: ["861-lehoshia:passive", "4407-lehivashea:active"],
    en: "Both are about being saved. הוּשַׁע is the pure passive of the Hif'il לְהוֹשִׁיעַ: someone saved him. לְהִוָּשֵׁעַ is the Nif'al, to be saved or to find rescue.",
    uk: "Обидва означають порятунок. הוּשַׁע є чистим пасивом до לְהוֹשִׁיעַ (Гіфʼіль): його хтось урятував. לְהִוָּשֵׁעַ (Ніфʼаль) означає бути врятованим або знаходити порятунок.",
    ro: "Ambele vorbesc despre salvare. הוּשַׁע este pasivul pur al lui לְהוֹשִׁיעַ (Hif'il): cineva l-a salvat. לְהִוָּשֵׁעַ, la Nif'al, înseamnă a fi salvat sau a-și găsi salvarea.",
  },
  // ישׁר
  {
    verbs: ["863-lehityasher:active", "862-leyasher:active"],
    en: "לְיַשֵּׁר has an object: you straighten something. לְהִתְיַשֵּׁר has none: a person or thing straightens up by itself.",
  },
  // יתם
  {
    verbs: ["866-lehityatem:active", "865-litom:active"],
    en: "No real difference in meaning: both say that someone lost their parents. לְהִתְיַתֵּם is the everyday verb.",
    uk: "Різниці у значенні немає: לִיתֹם і לְהִתְיַתֵּם кажуть, що хтось утратив батьків. Повсякденне дієслово לְהִתְיַתֵּם.",
    ro: "Nu există o diferență reală de sens: לִיתֹם și לְהִתְיַתֵּם spun că cineva și-a pierdut părinții. Verbul obișnuit este לְהִתְיַתֵּם.",
  },
  // יתר
  {
    verbs: ["801-lehotir:passive", "867-lehivater:active"],
    en: "הוּתַר is the passive: someone left it there or left it behind. לְהִוָּתֵר simply says that something or someone remains, without pointing to who left it.",
    ro: "הוּתַר este pasivul: cineva a lăsat lucrul acolo. לְהִוָּתֵר spune doar că cineva sau ceva rămâne, fără a arăta cine l-a lăsat.",
  },
  // כאב
  {
    verbs: ["876-lehachiv:active", "875-lichov:active"],
    en: "לִכְאֹב is to hurt in the sense of aching: a part of the body hurts. לְהַכְאִיב is to hurt someone, to cause them pain.",
  },
  // כבה
  {
    verbs: ["881-lechabot:passive", "882-lehikavot:active", "880-lichbot:active"],
    en: "כֻּבָּה is the passive of לְכַבּוֹת: someone puts out the fire or turns off the light. לִכְבּוֹת is to go out by itself. לְהִכָּבוֹת stands between them: it can mean either to go out or to be put out.",
    uk: "כֻּבָּה є пасивом до לְכַבּוֹת: хтось гасить вогонь або вимикає світло. לִכְבּוֹת означає згасати самому. לְהִכָּבוֹת стоїть між ними: це і гаснути, і бути погашеним.",
    ro: "כֻּבָּה este pasivul lui לְכַבּוֹת: cineva stinge focul sau lumina. לִכְבּוֹת înseamnă a se stinge de la sine. לְהִכָּבוֹת se află între ele: poate însemna și a se stinge, și a fi stins.",
  },
  // כהה
  {
    verbs: ["900-lehitkahot:active", "874-lichhot:active"],
    en: "לִכְהוֹת can describe a state, being dark, as well as the change. לְהִתְכַּהוֹת is only the change: something gradually becomes darker or duller.",
    uk: "לִכְהוֹת може означати і стан «бути темним», і саму зміну. לְהִתְכַּהוֹת означає лише зміну: щось поступово темнішає чи тьмяніє.",
    ro: "לִכְהוֹת poate exprima atât starea de a fi întunecat, cât și schimbarea. לְהִתְכַּהוֹת exprimă doar schimbarea: ceva devine treptat mai închis sau mai șters.",
  },
  // כהן
  {
    verbs: ["889-lechahen:passive", "889-lechahen:active"],
    en: "לְכַהֵן is the verb in use: someone serves in an office. כֹּהַן is its formal passive, and since the verb normally has no direct object, it is hardly ever used.",
    uk: "Уживане дієслово — לְכַהֵן: хтось обіймає посаду. כֹּהַן — його формальний пасив; дієслово зазвичай не має прямого додатка, тож ця форма майже не трапляється.",
    ro: "Verbul folosit este לְכַהֵן: cineva ocupă o funcție. כֹּהַן este pasivul lui formal și, cum verbul nu are de obicei complement direct, aproape că nu apare.",
  },
  // כון
  {
    verbs: ["893-lehachin:passive", "2413-lehikon:active"],
    en: "הוּכַן is the passive of לְהָכִין: someone prepared the thing. לְהִכּוֹן is about being in a state of readiness, and can also mean to be right or true.",
    uk: "הוּכַן є пасивом до לְהָכִין: хтось це підготував. לְהִכּוֹן описує стан готовності, а ще може означати «бути правильним».",
    ro: "הוּכַן este pasivul lui לְהָכִין: cineva a pregătit lucrul. לְהִכּוֹן descrie starea de a fi gata și poate însemna și a fi corect sau adevărat.",
  },
  {
    verbs: ["2762-lehachvin:passive", "894-lechaven:passive"],
    en: "Both are passives with close meanings. כֻּוַּן belongs to לְכַוֵּן, to aim or direct, and is the usual one. הֻכְוַן belongs to לְהַכְוִין, to guide, and is rare.",
    uk: "Обидва — пасиви з близьким значенням. כֻּוַּן належить до לְכַוֵּן («націлювати, спрямовувати») і є звичайним. הֻכְוַן належить до לְהַכְוִין («скеровувати») і трапляється рідко.",
  },
  {
    verbs: ["2762-lehachvin:active", "894-lechaven:active"],
    en: "Both are to direct someone or something. לְכַוֵּן is the common verb and also means to aim; לְהַכְוִין is rare and means only to direct or guide.",
  },
  {
    verbs: ["893-lehachin:active", "896-lehitkaven:active", "897-lehitkonen:active"],
    en: "לְהָכִין is to prepare something; לְהִתְכּוֹנֵן is to prepare oneself, to get ready. לְהִתְכּוֹנֵן can also mean to plan to do something, but the usual verb for intending or meaning is לְהִתְכַּוֵּן.",
    uk: "לְהָכִין означає готувати щось, а לְהִתְכּוֹנֵן готуватися самому. לְהִתְכּוֹנֵן може означати й «мати намір», але звичне дієслово для наміру чи думки, яку мають на увазі, це לְהִתְכַּוֵּן.",
    ro: "לְהָכִין înseamnă a pregăti ceva, iar לְהִתְכּוֹנֵן a se pregăti pe sine. לְהִתְכּוֹנֵן poate însemna și a avea de gând, dar verbul obișnuit pentru intenție este לְהִתְכַּוֵּן.",
  },
  // כוץ
  {
    verbs: ["899-lehitkavetz:active", "898-lechavetz:active"],
    en: "לְכַוֵּץ is to make something smaller, and it takes an object. לְהִתְכַּוֵּץ means that the thing itself shrinks, as a muscle or a sweater does.",
  },
  // כחד
  {
    verbs: ["903-lehachchid:passive", "904-lehikached:active"],
    en: "הֻכְחַד is the pure passive of לְהַכְחִיד: someone or something wiped them out. לְהִכָּחֵד can also be said without pointing to a doer, of something that dies out.",
    uk: "הֻכְחַד — чистий пасив до לְהַכְחִיד: хтось або щось знищило їх. לְהִכָּחֵד може й не вказувати на виконавця: щось зникає, вимирає.",
    ro: "הֻכְחַד este pasivul pur al lui לְהַכְחִיד: cineva sau ceva i-a nimicit. לְהִכָּחֵד se poate spune și fără a trimite la un autor, despre ceva care dispare.",
  },
  {
    verbs: ["903-lehachchid:active", "9281-lechached:active"],
    en: "They meet only in the literary sense of concealing. לְכַחֵד has just that sense, while the main meaning of לְהַכְחִיד is to wipe out.",
    uk: "Вони збігаються лише в книжному значенні «приховувати». לְכַחֵד має тільки його, а основне значення לְהַכְחִיד «знищувати, викорінювати».",
    ro: "Se întâlnesc doar în sensul literar de a tăinui. לְכַחֵד are numai acest sens, pe când sensul principal al lui לְהַכְחִיד este a nimici, a eradica.",
  },
  // כחל
  {
    verbs: ["9256-lehachchil:active", "5425-lehachchil:active"],
    en: "The two mean the same: both can be to turn blue or to colour something blue, and both are Hif'il. לְהַכְחִיל is the usual form.",
    uk: "Значення в них однакове: обидва можуть означати і «синіти», і «фарбувати в синій колір», і обидва належать до Гіфʼілю. Звичайна форма — לְהַכְחִיל.",
    ro: "Cele două înseamnă același lucru: ambele pot fi „a se albăstri” sau „a colora în albastru” și ambele sunt Hif'il. Forma obișnuită este לְהַכְחִיל.",
  },
  // כחשׁ
  {
    verbs: ["905-lehachchish:active", "906-lehitkachesh:active", "8100-lechachesh:active"],
    en: "לְהַכְחִישׁ is the usual verb: to deny a claim or a fact. לְהִתְכַּחֵשׁ (ל-) is to disown, to refuse to recognise someone or something as yours. לְכַחֵשׁ is biblical and also means to lie.",
    uk: "לְהַכְחִישׁ є звичайним дієсловом: заперечувати твердження чи факт. לְהִתְכַּחֵשׁ (ל-) означає зрікатися, не визнавати когось чи щось своїм. לְכַחֵשׁ біблійне й означає також брехати.",
    ro: "לְהַכְחִישׁ este verbul obișnuit: a nega o afirmație sau un fapt. לְהִתְכַּחֵשׁ (ל-) înseamnă a se dezice, a nu recunoaște pe cineva sau ceva ca fiind al tău. לְכַחֵשׁ este biblic și înseamnă și a minți.",
  },
  // כלה
  {
    verbs: ["912-lechalot:passive", "4565-lehitkalot:active", "911-lichlot:active"],
    en: "כֻּלָּה is the passive of לְכַלּוֹת: someone finishes or destroys a thing. לִכְלוֹת is to come to an end. לְהִתְכַּלּוֹת is to be used up or to fade away little by little.",
    uk: "כֻּלָּה є пасивом до לְכַלּוֹת: хтось завершує або знищує щось. לִכְלוֹת означає добігати кінця. לְהִתְכַּלּוֹת означає поступово вичерпуватися або згасати.",
    ro: "כֻּלָּה este pasivul lui לְכַלּוֹת: cineva termină sau distruge ceva. לִכְלוֹת înseamnă a ajunge la sfârșit. לְהִתְכַּלּוֹת înseamnă a se consuma sau a se stinge treptat.",
  },
  // כלל
  {
    verbs: ["4911-lehachlil:passive", "916-lehikalel:active"],
    en: "לְהִכָּלֵל is the usual verb for being part of a whole, such as a list or a price. הֻכְלַל is the passive of לְהַכְלִיל: someone included the thing or made a generalisation of it.",
    ro: "לְהִכָּלֵל este verbul obișnuit pentru a face parte dintr-un întreg, de exemplu dintr-o listă sau dintr-un preț. הֻכְלַל este pasivul lui לְהַכְלִיל: cineva a inclus lucrul sau l-a generalizat.",
  },
  {
    verbs: ["4911-lehachlil:active", "915-lichlol:active"],
    en: "The senses overlap, but the main ones differ: לִכְלֹל is mainly to include, to have as a part, while לְהַכְלִיל is mainly to generalise.",
    uk: "Значення перетинаються, але основні різні: לִכְלֹל — передусім включати, містити в собі, а לְהַכְלִיל — передусім узагальнювати.",
    ro: "Sensurile se suprapun, dar cele principale diferă: לִכְלֹל înseamnă mai ales a include, a cuprinde, iar לְהַכְלִיל înseamnă mai ales a generaliza.",
  },
  // כנה
  {
    verbs: ["917-lechanot:passive", "4962-lehitkanot:active"],
    en: "כֻּנָּה is the passive of לְכַנּוֹת: other people gave the name. לְהִתְכַּנּוֹת is to go by a name or nickname, without saying who gave it.",
    ro: "כֻּנָּה este pasivul lui לְכַנּוֹת: alții au dat numele sau porecla. לְהִתְכַּנּוֹת înseamnă a purta un nume sau o poreclă, fără a spune cine le-a dat.",
  },
  // כנס
  {
    verbs: ["921-lehitkanes:active", "920-lechanes:active"],
    en: "לְכַנֵּס has an object: someone calls people together. With לְהִתְכַּנֵּס the people themselves come together.",
  },
  // כפל
  {
    verbs: ["936-lehachpil:active", "935-lichpol:active"],
    en: "Both can mean to double and to multiply. For doubling, use לְהַכְפִּיל, since לִכְפֹּל is archaic in that sense; לִכְפֹּל today belongs to arithmetic.",
    uk: "Обидва можуть означати і подвоювати, і множити. У значенні «подвоювати» вживайте לְהַכְפִּיל, бо לִכְפֹּל тут архаїчне; сьогодні לִכְפֹּל належить до арифметики.",
    ro: "Ambele pot însemna și a dubla, și a înmulți. Pentru a dubla se folosește לְהַכְפִּיל, fiindcă לִכְפֹּל este arhaic în acest sens; astăzi לִכְפֹּל ține de aritmetică.",
  },
  // כפף
  {
    verbs: ["937-lechofef:passive", "7005-lehikafef:active"],
    en: "כּוֹפַף is the passive of לְכוֹפֵף: someone bends a thing. לְהִכָּפֵף is Nif'al: the thing or the body bends or becomes stooped, and no doer is needed.",
  },
  // כרכר
  {
    verbs: ["949-lecharker:passive", "949-lecharker:active"],
    en: "לְכַרְכֵּר is the verb to use: someone dances and leaps. כֻּרְכַּר is only its formal passive and is rarely used, since this verb normally has no object.",
    uk: "Уживають לְכַרְכֵּר: хтось танцює і стрибає. כֻּרְכַּר є лише його формальним пасивом і трапляється рідко, бо це дієслово зазвичай не має додатка.",
    ro: "Verbul folosit este לְכַרְכֵּר: cineva dansează și saltă. כֻּרְכַּר este doar pasivul lui formal și apare rar, fiindcă verbul nu are de obicei obiect.",
  },
  // כשׁל
  {
    verbs: ["954-lehikashel:active", "4984-lichshol:active"],
    en: "The two mean the same, and neither takes an object; Nif'al is not a passive here. לְהִכָּשֵׁל is the everyday verb.",
    uk: "Значення однакове, і жодне не має додатка; Ніфʼаль тут не пасив. Повсякденне дієслово — לְהִכָּשֵׁל.",
    ro: "Cele două înseamnă același lucru și niciunul nu are obiect; Nif'al nu este aici un pasiv. Verbul de zi cu zi este לְהִכָּשֵׁל.",
  },
  // לאה
  {
    verbs: ["2700-lehalot:active", "8662-lehilaot:active", "7394-lilot:active"],
    en: "לְהַלְאוֹת is to make someone tired. לִלְאוֹת and לְהִלָּאוֹת are both literary and mean getting tired oneself; לְהִלָּאוֹת can also mean to despair.",
    uk: "לְהַלְאוֹת означає втомлювати когось. לִלְאוֹת і לְהִלָּאוֹת обидва книжні й означають утомлюватися самому; לְהִלָּאוֹת ще й «впадати у відчай».",
    ro: "לְהַלְאוֹת înseamnă a obosi pe cineva. לִלְאוֹת și לְהִלָּאוֹת sunt ambele literare și înseamnă a obosi tu însuți; לְהִלָּאוֹת poate însemna și a deznădăjdui.",
  },
  // לבלב
  {
    verbs: ["970-lelavlev:passive", "970-lelavlev:active"],
    en: "לְלַבְלֵב is the verb to use: a plant blooms. לֻבְלַב is its passive form, but blooming is not done to anything, so it is rarely used.",
    uk: "Уживають לְלַבְלֵב: рослина цвіте. לֻבְלַב — його пасивна форма, але це дієслово не має додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְלַבְלֵב: o plantă înflorește. לֻבְלַב este forma lui pasivă, dar verbul nu are obiect, așa că forma este rar folosită.",
  },
  // לבשׁ
  {
    verbs: ["975-lehalbish:active", "973-lilbosh:active"],
    ro: "לִלְבֹּשׁ înseamnă a pune o haină pe tine sau a o purta. לְהַלְבִּישׁ înseamnă a îmbrăca pe altcineva, de exemplu un copil.",
  },
  // להב
  {
    verbs: ["978-lehalhiv:passive", "980-lehilahev:active", "979-lehitlahev:active"],
    en: "לְהִתְלַהֵב is the everyday verb: to get excited about something. לְהִלָּהֵב is close to it but describes more the state of being enthusiastic. הֻלְהַב is the passive of לְהַלְהִיב: someone or something fires the person up.",
    uk: "לְהִתְלַהֵב є повсякденним дієсловом: захоплюватися чимось. לְהִלָּהֵב близьке до нього, але більше описує стан захвату. הֻלְהַב є пасивом до לְהַלְהִיב: хтось або щось запалює людину.",
    ro: "לְהִתְלַהֵב este verbul de zi cu zi: a se entuziasma de ceva. לְהִלָּהֵב este apropiat, dar descrie mai mult starea de entuziasm. הֻלְהַב este pasivul lui לְהַלְהִיב: cineva sau ceva însuflețește persoana.",
  },
  // להט
  {
    verbs: ["981-lilhot:active", "8512-lelahet:active"],
    en: "The meanings overlap: both say that something is burning. The Pi'el לְלַהֵט stresses how strong the fire is, while לִלְהֹט is the plain Pa'al verb.",
    uk: "Значення перетинаються: обидва кажуть, що щось горить. לְלַהֵט (Піʼель) підкреслює силу вогню, а לִלְהֹט є простим дієсловом у Паалі.",
  },
  // לוה
  {
    verbs: ["984-lehalvot:active", "983-lilvot:active"],
    uk: "Це дві сторони однієї позики: לְהַלְווֹת — давати в борг комусь, а לִלְווֹת — брати в борг у когось.",
  },
  {
    verbs: ["2774-lehilavot:active", "986-lehitlavot:active", "985-lelavot:active"],
    en: "לְלַוּוֹת takes a direct object: to accompany or escort someone. לְהִתְלַוּוֹת and לְהִלָּווֹת are to attach oneself to someone as a companion, and are close in meaning.",
    uk: "לְלַוּוֹת має прямий додаток: супроводжувати когось. לְהִתְלַוּוֹת і לְהִלָּווֹת означають самому приєднатися до когось як супутник і близькі за значенням.",
    ro: "לְלַוּוֹת are complement direct: a însoți pe cineva. לְהִתְלַוּוֹת și לְהִלָּווֹת înseamnă a te alătura cuiva ca însoțitor și sunt apropiate ca sens.",
  },
  // לון
  {
    verbs: ["3965-lehalin:active", "988-lehitlonen:active"],
    en: "The two mean the same. לְהִתְלוֹנֵן is the everyday verb; לְהַלִּין is literary.",
    uk: "Значення в них однакове. לְהִתְלוֹנֵן — повсякденне дієслово, а לְהַלִּין — літературне.",
    ro: "Cele două înseamnă același lucru. לְהִתְלוֹנֵן este verbul de zi cu zi, iar לְהַלִּין este literar.",
  },
  // לחך
  {
    verbs: ["2574-lilchoch:active", "2575-lelachech:active"],
    en: "The meanings overlap: of animals, to graze; of fire, to consume. לִלְחֹךְ (Pa'al) is literary in the senses of licking and devouring; לְלַחֵךְ is the Pi'el verb.",
    uk: "Значення збігаються: про тварин це скубти траву, про вогонь поглинати. לִלְחֹךְ (Пааль) у значеннях «лизати» і «пожирати» літературне; לְלַחֵךְ належить до породи Піʼель.",
    ro: "Sensurile se suprapun: despre animale, a paște; despre foc, a mistui. לִלְחֹךְ (Pa'al) este literar în sensurile „a linge” și „a devora”; לְלַחֵךְ este verbul din Pi'el.",
  },
  // לחם
  {
    verbs: ["991-lehilachem:active", "990-lilchom:active"],
    en: "The two mean the same. לְהִלָּחֵם is the everyday verb; לִלְחֹם is more formal and literary.",
    uk: "Обидва дієслова означають те саме. לְהִלָּחֵם є повсякденним, а לִלְחֹם більш офіційним і книжним.",
    ro: "Cele două înseamnă același lucru. לְהִלָּחֵם este verbul de zi cu zi; לִלְחֹם este mai formal și mai literar.",
  },
  // לחץ
  {
    verbs: ["2508-lehalchitz:passive", "995-lehilachetz:active"],
    ro: "הֻלְחַץ este pasivul lui לְהַלְחִיץ: cineva a pus persoana sub presiune sau a stresat-o. לְהִלָּחֵץ înseamnă a fi apăsat sau a ajunge sub presiune, fără ca autorul să conteze.",
  },
  // לחשׁ
  {
    verbs: ["997-lehitlachesh:active", "996-lilchosh:active"],
    en: "לִלְחֹשׁ is what one person does: to whisper something. לְהִתְלַחֵשׁ is mutual: people whisper to each other.",
  },
  // לטף
  {
    verbs: ["998-lelatef:active", "2768-liltof:active"],
    en: "The two mean the same; לְלַטֵּף is the everyday verb, לִלְטֹף is literary.",
    uk: "Значення те саме; לְלַטֵּף є повсякденним дієсловом, а לִלְטֹף книжне.",
    ro: "Cele două înseamnă același lucru; לְלַטֵּף este verbul obișnuit, iar לִלְטֹף este literar.",
  },
  // לכד
  {
    verbs: ["1003-lehitlaked:active", "1002-lelaked:active"],
    en: "לְלַכֵּד has an object: someone or something unites a group. With לְהִתְלַכֵּד the group itself becomes united.",
  },
  // למד
  {
    verbs: ["1006-lehilamed:active", "42-lelamed:passive"],
    en: "לְהִלָּמֵד is said of the material: a topic is taught or studied. לֻמַּד is the passive of לְלַמֵּד and is said here of the learner: someone was taught or trained.",
  },
  {
    verbs: ["6040-lehitlamed:active", "41-lilmod:active", "42-lelamed:active"],
    en: "לִלְמֹד is the everyday verb for learning and studying. לְהִתְלַמֵּד is rare and means learning by oneself. לְלַמֵּד is the other side: to teach someone.",
    ro: "לִלְמֹד este verbul de zi cu zi pentru cel care învață. לְהִתְלַמֵּד este rar și înseamnă a învăța singur. לְלַמֵּד este rolul celălalt: a-l învăța pe altul.",
  },
  // לעג
  {
    verbs: ["7148-lehalig:active", "1007-lilog:active"],
    en: "The meaning is the same: to make fun of someone. לְהַלְעִיג is literary and takes על; לִלְעֹג is the usual verb.",
    uk: "Значення те саме: насміхатися з когось. לְהַלְעִיג є книжним і вживається з על; לִלְעֹג є звичайним дієсловом.",
    ro: "Sensul este același: a râde de cineva. לְהַלְעִיג este livresc și se construiește cu על; לִלְעֹג este verbul obișnuit.",
  },
  // לקט
  {
    verbs: ["1017-lehilaket:active", "7462-lehitlaket:active", "1018-lelaket:passive"],
    en: "לֻקַּט is the passive of לְלַקֵּט: someone gathered or compiled the items. לְהִלָּקֵט is the Nif'al partner of לִלְקֹט, also for being gathered. לְהִתְלַקֵּט is said of people or things that come together by themselves.",
    uk: "לֻקַּט — пасив до לְלַקֵּט: хтось щось зібрав або уклав. לְהִלָּקֵט — пара Ніфʼаль до לִלְקֹט, теж про те, що збирають. לְהִתְלַקֵּט — сходитися, збиратися самим.",
    ro: "לֻקַּט este pasivul lui לְלַקֵּט: cineva a adunat sau a compilat ceva. לְהִלָּקֵט este perechea Nif'al a lui לִלְקֹט, tot despre ceva ce este cules. לְהִתְלַקֵּט înseamnă a se aduna de la sine.",
  },
  {
    verbs: ["1016-lilkot:active", "1018-lelaket:active"],
    en: "The two mean the same, picking things up and gathering them; לִלְקֹט is the literary one.",
    uk: "Значення те саме: підбирати й збирати щось; לִלְקֹט є книжним варіантом, לְלַקֵּט нейтральним.",
    ro: "Cele două înseamnă același lucru, a strânge și a aduna; לִלְקֹט este varianta literară, לְלַקֵּט cea neutră.",
  },
  // מוט
  {
    verbs: ["4122-lehimot:active", "1031-lehitmotet:active", "1030-lemotet:active"],
    en: "לְמוֹטֵט has an object: someone or something brings a thing down. לְהִמּוֹט and לְהִתְמוֹטֵט have none: the thing itself collapses. לְהִתְמוֹטֵט is the ordinary verb, and לְהִמּוֹט is literary.",
    ro: "לְמוֹטֵט are obiect: cineva sau ceva dărâmă un lucru. לְהִמּוֹט și לְהִתְמוֹטֵט nu au: lucrul se prăbușește singur. לְהִתְמוֹטֵט este verbul obișnuit, iar לְהִמּוֹט este literar.",
  },
  // מזג
  {
    verbs: ["1036-lehitmazeg:active", "5840-lemazeg:active"],
    en: "לְמַזֵּג is to merge things together, so it has an object. לְהִתְמַזֵּג has none: things or people merge with each other.",
  },
  // מחה
  {
    verbs: ["1040-limchot:active", "2769-lemachot:active"],
    en: "In the sense of protesting the two mean the same, and לְמַחוֹת is formal. Only לִמְחוֹת also means to wipe out or erase.",
    uk: "У значенні «протестувати» обидва означають те саме, причому לְמַחוֹת є офіційним. Лише לִמְחוֹת означає також «стирати».",
    ro: "În sensul de a protesta, cele două înseamnă același lucru, iar לְמַחוֹת este formal. Numai לִמְחוֹת înseamnă și a șterge.",
  },
  // מלא
  {
    verbs: ["8979-lehimale:active", "1054-lehitmale:active", "2701-limlot:active", "1053-lemale:passive"],
    en: "מֻלָּא is the pure passive: someone filled the thing, filled out the form or fulfilled the request. לְהִמָּלֵא and לְהִתְמַלֵּא say that something fills up, with no doer in view; לְהִתְמַלֵּא can also be said of a wish that comes true. לִמְלֹאת also describes the state of being full, or a period that is completed.",
    uk: "מֻלָּא є чистим пасивом: хтось щось наповнив, заповнив або виконав. לְהִמָּלֵא і לְהִתְמַלֵּא означають, що щось наповнюється, без вказівки на виконавця; לְהִתְמַלֵּא кажуть і про бажання, що здійснюється. לִמְלֹאת означає також стан «бути повним» або завершення певного строку.",
    ro: "מֻלָּא este pasivul pur: cineva a umplut, a completat sau a îndeplinit ceva. לְהִמָּלֵא și לְהִתְמַלֵּא spun că ceva se umple, fără a indica un autor; לְהִתְמַלֵּא se spune și despre o dorință care se împlinește. לִמְלֹאת exprimă și starea de a fi plin sau încheierea unei perioade.",
  },
  // מנה
  {
    verbs: ["4069-lehitmanot:active", "2601-lemanot:passive"],
    en: "מֻנָּה is the pure passive of לְמַנּוֹת: someone appointed the person. לְהִתְמַנּוֹת looks at the person who comes into the position; in practice the two are very close.",
    ro: "מֻנָּה este pasivul pur al lui לְמַנּוֹת: cineva a numit persoana. לְהִתְמַנּוֹת privește persoana care ajunge în funcție; în practică, cele două sunt foarte apropiate.",
  },
  // מסס
  {
    verbs: ["1071-lehamis:passive", "1071-lehamis:active", "4027-lehimos:active", "5560-lehitmoses:active", "7754-lemoses:active", "7754-lemoses:passive"],
    en: "לְהָמֵס and לְמוֹסֵס are to melt something; their passives are הוּמַס and מוֹסַס, where someone or something melts it. לְהִמֵּס and לְהִתְמוֹסֵס are to melt or dissolve by itself. Within each pair the meanings largely overlap.",
    uk: "לְהָמֵס і לְמוֹסֵס означають розтоплювати щось; їхні пасиви הוּמַס і מוֹסַס: це зробив хтось або щось. לְהִמֵּס і לְהִתְמוֹסֵס означають танути чи розчинятися самому. У кожній парі значення здебільшого збігаються.",
    ro: "לְהָמֵס și לְמוֹסֵס înseamnă a topi ceva; pasivele lor sunt הוּמַס și מוֹסַס: cineva sau ceva a topit lucrul. לְהִמֵּס și לְהִתְמוֹסֵס înseamnă a se topi sau a se dizolva singur. În fiecare pereche sensurile se suprapun în mare parte.",
  },
  // מעד
  {
    verbs: ["2580-lehamid:active", "1075-limod:active"],
    en: "לִמְעֹד is to trip and stumble yourself. לְהַמְעִיד has an object: to make someone else trip.",
  },
  // מעט
  {
    verbs: ["1076-lehamit:passive", "1076-lehamit:active", "1077-lehitmaet:active", "2469-lemaet:active", "2469-lemaet:passive", "2770-maat:active"],
    en: "With an object: לְהַמְעִיט and לְמַעֵט, to make something less. Their passives are הֻמְעַט and מֹעַט: someone reduced it. With no object: לְהִתְמַעֵט, to become less by itself, and מָעַט, which means the same but is literary.",
    uk: "З додатком: לְהַמְעִיט і לְמַעֵט, робити щось меншим. Їхні пасиви відповідно הֻמְעַט і מֹעַט: хтось це зменшив. Без додатка: לְהִתְמַעֵט, ставати меншим само собою, і מָעַט, яке означає те саме, але літературне.",
    ro: "Cu complement: לְהַמְעִיט și לְמַעֵט, a face ceva mai mic sau mai puțin. Pasivele lor sunt הֻמְעַט și מֹעַט: cineva a redus lucrul respectiv. Fără complement: לְהִתְמַעֵט, a scădea de la sine, și מָעַט, care înseamnă același lucru, dar este literar.",
  },
  // מצה
  {
    verbs: ["1087-lematzot:active", "2771-limtzot:active"],
    en: "לְמַצּוֹת is the verb in use today, mostly figurative: to use something to the full, to the last drop. לִמְצוֹת is biblical and literal: to squeeze the liquid out.",
    uk: "Сьогодні вживають לְמַצּוֹת, здебільшого переносно: використати щось сповна, до останньої краплі. לִמְצוֹת є біблійним і має пряме значення: вичавлювати рідину.",
  },
  // מצמץ
  {
    verbs: ["1088-lematzmetz:active", "1088-lematzmetz:passive"],
    uk: "Уживають לְמַצְמֵץ: хтось кліпає очима. מֻצְמַץ є лише його формальним пасивом і трапляється рідко.",
  },
  // מקד
  {
    verbs: ["1092-lehitmaked:active", "1091-lemaked:active"],
    en: "לְמַקֵּד has an object: you focus a lens, a beam or a discussion. לְהִתְמַקֵּד has none: you yourself focus on something.",
  },
  // מקם
  {
    verbs: ["1095-lehitmakem:active", "1094-lemakem:passive"],
    en: "מֻקַּם is the passive of לְמַקֵּם: someone put the thing in its place. לְהִתְמַקֵּם is to take up a position oneself.",
  },
  // מרד
  {
    verbs: ["1099-lehitmared:active", "1098-limrod:active"],
    en: "The two are very close, and often either one fits. לִמְרֹד is the basic Pa'al verb, used also of an open revolt; לְהִתְמָרֵד is the Hitpa'el verb and can also mean simply to resist.",
    uk: "Вони дуже близькі, і часто підходить будь-яке з двох. לִמְרֹד — основне дієслово Паалю, зокрема й про відкрите повстання; לְהִתְמָרֵד — дієслово Гітпаʼелю, яке може означати й просто «чинити опір».",
    ro: "Sunt foarte apropiate și adesea se potrivește oricare. לִמְרֹד este verbul de bază, Pa'al, folosit și pentru o revoltă deschisă; לְהִתְמָרֵד este Hitpa'el și poate însemna și doar a se opune.",
  },
  // מרח
  {
    verbs: ["1101-lehimareach:active", "8605-lehitmareach:active"],
    en: "Both can say that a cream or paint gets spread on something. Unlike לְהִמָּרֵחַ, לְהִתְמָרֵחַ also means to rub cream or lotion on oneself.",
    uk: "Обидва можуть означати, що щось намазується на поверхню. Лише לְהִתְמָרֵחַ означає ще й намащувати себе кремом чи лосьйоном, на відміну від לְהִמָּרֵחַ.",
    ro: "Ambele pot spune că ceva este întins pe o suprafață. Doar לְהִתְמָרֵחַ înseamnă și a se unge pe sine cu cremă sau loțiune, spre deosebire de לְהִמָּרֵחַ.",
  },
  // משׁך
  {
    verbs: ["1110-lehamshich:active", "1109-lehimashech:active", "1111-lehitmashech:active"],
    en: "לְהַמְשִׁיךְ is what a person does: to go on doing something. לְהִמָּשֵׁךְ is said of something that lasts for a time. לְהִתְמַשֵּׁךְ is to go on longer than expected, to drag on.",
    uk: "לְהַמְשִׁיךְ каже про того, хто продовжує щось робити. לְהִמָּשֵׁךְ каже про те, що триває певний час. לְהִתְמַשֵּׁךְ означає тривати довше, ніж очікували, затягуватися.",
    ro: "לְהַמְשִׁיךְ se spune despre cel care continuă să facă ceva. לְהִמָּשֵׁךְ se spune despre ceva care durează un timp. לְהִתְמַשֵּׁךְ înseamnă a dura mai mult decât era de așteptat, a se lungi.",
  },
  // משׁל
  {
    verbs: ["1113-lehamshil:passive", "2599-lehimashel:active"],
    en: "הֻמְשַׁל is the passive of לְהַמְשִׁיל: someone made the comparison, or, in literary use, made him ruler. לְהִמָּשֵׁל is to be compared or to be like something, without pointing to who compares.",
    ro: "הֻמְשַׁל este pasivul lui לְהַמְשִׁיל: cineva a făcut comparația sau, în limba literară, l-a pus să conducă. לְהִמָּשֵׁל înseamnă a fi comparat sau a se asemăna cu ceva, fără a arăta cine compară.",
  },
  // מתח
  {
    verbs: ["1116-lehimateach:active", "5287-lehitmateach:active", "1115-limtoach:active"],
    en: "לִמְתֹּחַ has an object: you stretch something. לְהִמָּתֵחַ says that the thing gets stretched, and לְהִתְמַתֵּחַ is mainly to stretch one's own body.",
    uk: "לִמְתֹּחַ має додаток: розтягувати щось. לְהִמָּתֵחַ — про річ, яка натягується, а לְהִתְמַתֵּחַ — передусім потягуватися, розтягувати власне тіло.",
  },
  // נאף
  {
    verbs: ["1122-linof:active", "2622-lenaef:active"],
    en: "No real difference: both mean committing adultery. לִנְאֹף is Pa'al, לְנָאֵף is Pi'el.",
    uk: "Суттєвої різниці немає: обидва означають подружню зраду. לִנְאֹף належить до Пааль, לְנָאֵף до Піʼель.",
    ro: "Nu există o diferență reală: ambele se referă la adulter. לִנְאֹף este Pa'al, iar לְנָאֵף este Pi'el.",
  },
  // נבא
  {
    verbs: ["2706-lehinave:active", "1124-lehitnabe:active", "1123-lenabe:active"],
    en: "The meanings overlap. לְנַבֵּא usually has an object: to predict something, such as a result. לְהִנָּבֵא and לְהִתְנַבֵּא rather describe the act of prophesying, speaking as a prophet does.",
    uk: "Значення перетинаються. לְנַבֵּא зазвичай має додаток: передбачати щось, наприклад результат. לְהִנָּבֵא і לְהִתְנַבֵּא радше описують саме пророкування, мову пророка.",
    ro: "Sensurile se suprapun. לְנַבֵּא are de obicei un obiect: a prezice ceva, de exemplu un rezultat. לְהִנָּבֵא și לְהִתְנַבֵּא descriu mai degrabă actul de a proroci, de a vorbi ca un profet.",
  },
  // נבט
  {
    verbs: ["1127-lehanbit:active", "5740-linbot:active"],
    en: "לִנְבֹּט is what the seed does: it sprouts. לְהַנְבִּיט is to make seeds sprout, so it has an object.",
  },
  // נגד
  {
    verbs: ["2434-lehitnaged:active", "1134-lingod:active"],
    en: "לְהִתְנַגֵּד is the everyday verb: a person opposes an idea or resists someone. לִנְגֹּד is said mostly of things that go against each other, like an act that is contrary to the law.",
    ro: "לְהִתְנַגֵּד este verbul de zi cu zi: o persoană se opune unei idei sau cuiva. לִנְגֹּד se spune mai ales despre lucruri care se contrazic, de exemplu o faptă contrară legii.",
  },
  // נגן
  {
    verbs: ["6060-lehitnagen:active", "14-lenagen:active", "14-lenagen:passive"],
    en: "לְנַגֵּן is what the musician does. נֻגַּן is its passive: someone played the piece. לְהִתְנַגֵּן is said of the music itself, which plays or sounds, with no player in view.",
    uk: "לְנַגֵּן кажуть про музиканта, який грає на інструменті. לְהִתְנַגֵּן кажуть про саму музику, яка грає чи лунає. נֻגַּן є пасивом: твір хтось зіграв.",
  },
  // נגע
  {
    verbs: ["1141-lehagia:passive", "6861-lehinaga:active"],
    ro: "לְהִנָּגַע se referă la atingerea propriu-zisă: cineva sau ceva este atins. הֻגַּע este rar și se spune despre o țintă la care s-a ajuns.",
  },
  // נגר
  {
    verbs: ["1142-lehinager:active", "2659-lenager:active"],
    en: "No real difference in meaning: with both, the liquid flows by itself and there is no object. לְהִנָּגֵר is Nif'al, לְנַגֵּר is Pi'el.",
    uk: "Суттєвої різниці у значенні немає: в обох рідина тече сама, додатка немає. לְהִנָּגֵר належить до Ніфʼаль, לְנַגֵּר до Піʼель.",
    ro: "Nu există o diferență reală de sens: la ambele lichidul curge singur, fără complement. לְהִנָּגֵר este Nif'al, iar לְנַגֵּר este Pi'el.",
  },
  // נדב
  {
    verbs: ["1145-lenadev:active", "2708-lindov:active"],
    en: "Both mean to give as a donation. לְנַדֵּב is the usual verb today; לִנְדֹּב can also mean to pledge a gift.",
    uk: "Обидва означають давати щось як пожертву. לְנַדֵּב — звичайне сьогодні дієслово; לִנְדֹּב може означати ще й обіцяти пожертву.",
    ro: "Ambele înseamnă a da ceva ca donație. לְנַדֵּב este verbul obișnuit astăzi; לִנְדֹּב poate însemna și a promite o donație.",
  },
  // נדנד
  {
    verbs: ["1150-lehitnadned:active", "1149-lenadned:active"],
    en: "לְנַדְנֵד is to rock something or someone, for example a cradle; in slang it is also to nag. לְהִתְנַדְנֵד is to rock or sway oneself, with no object.",
  },
  // נדף
  {
    verbs: ["6296-lehadif:active", "7046-lindof:active"],
    ro: "לְהַדִּיף cere un obiect: ceva degajă un miros. לִנְדֹּף nu are obiect: mirosul însuși emană, se răspândește.",
  },
  {
    verbs: ["6269-lehinadef:active", "1151-lehitnadef:active"],
    en: "Both say that something vanishes by itself, and the meanings overlap. לְהִתְנַדֵּף is also the verb for a liquid that evaporates.",
    uk: "Обидва означають, що щось зникає саме собою, і їхні значення перетинаються. לְהִתְנַדֵּף кажуть також про рідину, що випаровується.",
    ro: "Ambele spun că ceva dispare de la sine, iar sensurile se suprapun. לְהִתְנַדֵּף se spune și despre un lichid care se evaporă.",
  },
  // נהג
  {
    verbs: ["1154-lehanhig:active", "1153-linhog:active"],
    ro: "לִנְהֹג înseamnă a conduce un vehicul, cu ב־. לְהַנְהִיג înseamnă a conduce oameni, de exemplu un popor sau o mișcare.",
  },
  // נהל
  {
    verbs: ["1157-lehitnahel:active", "1156-lenahel:passive"],
    en: "נֹהַל is the passive of לְנַהֵל: someone runs or manages the thing. לְהִתְנַהֵל describes how a process goes on, without saying who runs it.",
  },
  // נון
  {
    verbs: ["1167-lehitnaven:active", "3525-lenaven:active", "3525-lenaven:passive"],
    en: "לְנַוֵּן has an object: something causes a muscle or a skill to waste away. נֻוַּן is its passive, the result of that cause. With לְהִתְנַוֵּן the thing wastes away by itself.",
    uk: "לְנַוֵּן має додаток: щось спричиняє атрофію, наприклад мʼяза. נֻוַּן — його пасив, наслідок такого впливу. לְהִתְנַוֵּן означає, що щось атрофується чи вироджується саме.",
    ro: "לְנַוֵּן are obiect: ceva provoacă atrofia, de exemplu a unui mușchi. נֻוַּן este pasivul lui, rezultatul acestei cauze. La לְהִתְנַוֵּן lucrul se atrofiază sau degenerează de la sine.",
  },
  // נוף
  {
    verbs: ["1174-lehitnofef:active", "1173-lenofef:active", "1173-lenofef:passive"],
    en: "לְנוֹפֵף is to wave something, for example a flag; נוֹפַף is its passive: someone waves it. לְהִתְנוֹפֵף is what the flag does by itself in the wind.",
    uk: "לְנוֹפֵף означає махати чимось, наприклад прапором; נוֹפַף є його пасивом: прапором хтось махає. לְהִתְנוֹפֵף означає, що прапор сам майорить на вітрі.",
    ro: "לְנוֹפֵף înseamnă a flutura ceva, de exemplu un steag; נוֹפַף este pasivul lui: cineva flutură steagul. לְהִתְנוֹפֵף este ce face steagul singur, în vânt.",
  },
  // נזה
  {
    verbs: ["2674-lehazot:active", "7416-lehazot:active"],
    en: "These are two entries for one and the same form, לְהַזּוֹת. The sprinkling sense is archaic and the spraying sense is rare; there is no real difference in what is done.",
    uk: "Це дві статті про ту саму форму, לְהַזּוֹת. Значення «кропити» архаїчне, а «розпилювати» рідкісне; сама дія по суті однакова.",
    ro: "Sunt două intrări pentru una și aceeași formă, לְהַזּוֹת. Sensul de a stropi este arhaic, iar cel de a pulveriza este rar; acțiunea este în fond aceeași.",
  },
  // נזק
  {
    verbs: ["1179-lehazik:passive", "1180-lehinazek:active", "8694-lehinazek:active"],
    en: "הֻזַּק is the pure passive of לְהַזִּיק: someone or something did the harm. לְהִנָּזֵק is to suffer damage, whatever the cause; its two entries have the same spelling and meaning.",
    uk: "הֻזַּק є чистим пасивом до לְהַזִּיק: хтось або щось завдало шкоди. לְהִנָּזֵק означає зазнати шкоди з будь-якої причини; два його записи мають однакове написання і значення.",
    ro: "הֻזַּק este pasivul pur al lui לְהַזִּיק: cineva sau ceva a făcut răul. לְהִנָּזֵק înseamnă a suferi o pagubă, oricare ar fi cauza; cele două intrări ale lui au aceeași scriere și același sens.",
  },
  // נזר
  {
    verbs: ["8491-lehinazer:active", "1181-lehitnazer:active"],
    uk: "Обидва означають стримувати себе від чогось. לְהִתְנַזֵּר має ще й вужче значення — стати аскетом, а לְהִנָּזֵר — відмовляти собі в чомусь.",
    ro: "Ambele înseamnă a se reține de la ceva. לְהִתְנַזֵּר are și un sens mai îngust, a deveni ascet, iar לְהִנָּזֵר înseamnă și a se priva de ceva.",
  },
  // נחם
  {
    verbs: ["1187-lehitnachem:active", "1186-lenachem:passive"],
    en: "נֻחַם is the passive of לְנַחֵם: someone else comforted the person. לְהִתְנַחֵם is to find comfort oneself.",
  },
  // נחת
  {
    verbs: ["1191-lehanchit:active", "1190-linchot:active"],
    en: "With לִנְחֹת the plane or its passengers land. לְהַנְחִית has an object: the pilot lands the plane. In colloquial use it is also to drop a task on someone.",
  },
  // נטה
  {
    verbs: ["1193-lehatot:passive", "2716-lehinatot:active", "1192-lintot:active"],
    en: "In grammar all three can say that a word is inflected. הֻטָּה is the passive of לְהַטּוֹת: someone inflects or tilts it. לִנְטוֹת is also to be inclined to do something; לְהִנָּטוֹת is only the grammar term.",
    uk: "У граматиці всі три означають, що слово змінюється за формами. הֻטָּה є пасивом до לְהַטּוֹת: хтось відмінює слово або нахиляє предмет. לִנְטוֹת означає ще й бути схильним до чогось; לְהִנָּטוֹת є лише граматичним терміном.",
    ro: "În gramatică, toate trei spun că un cuvânt se flexionează. הֻטָּה este pasivul lui לְהַטּוֹת: cineva conjugă cuvântul sau înclină un obiect. לִנְטוֹת înseamnă și a fi dispus să faci ceva; לְהִנָּטוֹת este doar termen gramatical.",
  },
  // נטף
  {
    verbs: ["1197-lehatif:active", "1196-lintof:active"],
    en: "לִנְטֹף is the everyday verb for dripping: water or a tap drips. לְהַטִּיף usually means to preach; to let drops fall is only its literary sense.",
    ro: "לִנְטֹף este verbul de zi cu zi pentru picurat: picură apa sau robinetul. לְהַטִּיף înseamnă de obicei a predica; a picura este doar sensul lui literar.",
  },
  // נכר
  {
    verbs: ["44-lehakir:passive", "2446-lehinacher:active"],
    en: "הֻכַּר is the passive of לְהַכִּיר: someone recognised the person or acknowledged the claim. לְהִנָּכֵר is rather to be recognisable or noticeable.",
    ro: "הֻכַּר este pasivul lui לְהַכִּיר: cineva a recunoscut persoana sau a admis pretenția. לְהִנָּכֵר înseamnă mai degrabă a se putea recunoaște, a se observa.",
  },
  {
    verbs: ["1206-lehitnaker:active", "2447-lenaker:active"],
    en: "לְנַכֵּר has an object: to make someone or something feel foreign. לְהִתְנַכֵּר is one's own behaviour: to turn cold and act like a stranger towards someone.",
  },
  // נמנם
  {
    verbs: ["5994-lehitnamnem:active", "1208-lenamnem:active", "1208-lenamnem:passive"],
    en: "לְנַמְנֵם and לְהִתְנַמְנֵם both mean sleeping lightly; לְהִתְנַמְנֵם can also be the moment of dozing off. נֻמְנַם is the passive of לְנַמְנֵם, rarely used because napping has no object.",
    uk: "לְנַמְנֵם і לְהִתְנַמְנֵם обидва означають дрімати; לְהִתְנַמְנֵם може бути й моментом засинання. נֻמְנַם є пасивом до לְנַמְנֵם, рідковживаним, бо «дрімати» не має додатка.",
    ro: "לְנַמְנֵם și לְהִתְנַמְנֵם înseamnă ambele a moțăi; לְהִתְנַמְנֵם poate fi și momentul ațipirii. נֻמְנַם este pasivul lui לְנַמְנֵם, rar folosit, fiindcă „a moțăi” nu are complement.",
  },
  // נסע
  {
    verbs: ["2483-lehasia:active", "1215-linsoa:active"],
    en: "לִנְסֹעַ is to travel by vehicle yourself, as driver or passenger. לְהַסִּיעַ has an object: to drive someone or something to a place.",
  },
  // נסר
  {
    verbs: ["1217-lenaser:active", "2717-linsor:active"],
    en: "The two mean the same. לְנַסֵּר is the usual verb; לִנְסֹר is rare and Talmudic.",
    uk: "Значення однакове. לְנַסֵּר є звичайним дієсловом, а לִנְסֹר рідкісне, талмудичне.",
    ro: "Cele două înseamnă același lucru. לְנַסֵּר este verbul obișnuit, iar לִנְסֹר este rar, talmudic.",
  },
  // נעל
  {
    verbs: ["4286-lehanil:active", "2627-linol:active"],
    uk: "לִנְעֹל означає взувати взуття на себе або носити його. לְהַנְעִיל означає взувати когось іншого або забезпечувати його взуттям.",
    ro: "לִנְעֹל înseamnă a-și pune sau a purta încălțămintea proprie. לְהַנְעִיל înseamnă a încălța pe altcineva sau a-i da încălțăminte.",
  },
  // נענע
  {
    verbs: ["6827-lehitnaanea:active", "1221-lenaanea:active"],
    en: "לְנַעְנֵעַ is to move something else back and forth, and it takes an object. לְהִתְנַעְנֵעַ is to sway oneself.",
  },
  // נער
  {
    verbs: ["1225-lehinaer:active", "1224-lehitnaer:active"],
    en: "Both are done to oneself, with no object, and in this sense they mean the same. לְהִתְנַעֵר is also used figuratively, for shaking off responsibility.",
    uk: "Обидва — про дію над собою, без додатка, і в цьому значенні вони збігаються. לְהִתְנַעֵר уживають і переносно: зрікатися відповідальності.",
    ro: "Ambele arată o acțiune asupra propriei persoane, fără obiect, și în acest sens coincid. לְהִתְנַעֵר se folosește și figurat: a se dezice de o răspundere.",
  },
  // נפל
  {
    verbs: ["1231-lehapil:active", "1230-lipol:active"],
    en: "לִפֹּל is to fall, with no object; לְהַפִּיל is to make something or someone fall, on purpose or by accident.",
  },
  // נצל
  {
    verbs: ["1243-lehatzil:passive", "1242-lehinatzel:active"],
    en: "הֻצַּל is the passive: someone rescued the person. לְהִנָּצֵל says that the person came out safe, with or without a rescuer, so it also means to survive.",
    uk: "הֻצַּל — це пасив: хтось урятував людину. לְהִנָּצֵל означає, що людина вціліла, з чиєюсь допомогою чи без неї, тому це ще й «виживати».",
    ro: "הֻצַּל este pasivul: cineva a salvat persoana. לְהִנָּצֵל spune că persoana a scăpat cu bine, cu sau fără ajutorul cuiva, deci înseamnă și a supraviețui.",
  },
  // נצנץ
  {
    verbs: ["1246-lenatznetz:active", "1246-lenatznetz:passive"],
    en: "נֻצְנַץ is the formal passive of לְנַצְנֵץ. It is rarely used, because sparkling has no object: a light or a star just sparkles. Use לְנַצְנֵץ.",
    uk: "נֻצְנַץ є формальним пасивом до לְנַצְנֵץ. Він рідковживаний, бо дієслово не має додатка: вогник чи зірка просто мерехтить. Вживайте לְנַצְנֵץ.",
    ro: "נֻצְנַץ este pasivul formal al lui לְנַצְנֵץ. Este rar folosit, fiindcă verbul nu are complement: o lumină sau o stea pur și simplu sclipește. Se folosește לְנַצְנֵץ.",
  },
  // נקם
  {
    verbs: ["6912-lehinakem:active", "1257-lehitnakem:active", "1256-linkom:active"],
    en: "The meanings are very close. לִנְקֹם can name what is being avenged (with את), while לְהִתְנַקֵּם is about taking revenge on someone (with ב־). לְהִנָּקֵם is biblical.",
    uk: "Значення дуже близькі. לִנְקֹם може вказувати, за що мстять (з את), а לְהִתְנַקֵּם означає мститися комусь (з ב־). לְהִנָּקֵם є біблійним.",
    ro: "Sensurile sunt foarte apropiate. לִנְקֹם poate arăta ce anume este răzbunat (cu את), iar לְהִתְנַקֵּם înseamnă a se răzbuna pe cineva (cu ב־). לְהִנָּקֵם este biblic.",
  },
  // נקשׁ
  {
    verbs: ["1263-lehakish:active", "1262-linkosh:active"],
    en: "In the sense of knocking or striking the two overlap. לְהַקִּישׁ is also the verb for light repeated taps, as on a drum or a keyboard.",
    uk: "У значенні «стукати» дієслова перетинаються. לְהַקִּישׁ кажуть також про легкі повторювані удари, як-от по барабану чи клавіатурі.",
    ro: "În sensul de a ciocăni sau a lovi, cele două se suprapun. לְהַקִּישׁ se spune și despre bătăi ușoare și repetate, ca pe tobă sau pe tastatură.",
  },
  // נשׁב
  {
    verbs: ["1269-linshov:active", "2487-lenashev:active", "2487-lenashev:passive"],
    en: "לִנְשֹׁב and לְנַשֵּׁב mean the same: the wind blows. לִנְשֹׁב is the usual verb. נֻשַּׁב is the formal passive of לְנַשֵּׁב and is hardly ever used, since the wind's blowing normally has no object.",
    uk: "לִנְשֹׁב і לְנַשֵּׁב означають те саме: вітер віє. Звичайне дієслово — לִנְשֹׁב. נֻשַּׁב — формальний пасив до לְנַשֵּׁב, який майже не вживають, бо ця дія зазвичай не має додатка.",
    ro: "לִנְשֹׁב și לְנַשֵּׁב înseamnă același lucru: vântul bate. Verbul obișnuit este לִנְשֹׁב. נֻשַּׁב este pasivul formal al lui לְנַשֵּׁב și aproape că nu apare, fiindcă acțiunea nu are de obicei un obiect.",
  },
  // נשׁך
  {
    verbs: ["2775-lehinashech:active", "2558-lenashech:passive"],
    en: "Two passives of biting: לְהִנָּשֵׁךְ goes with the Pa'al verb לִנְשֹׁךְ, נֻשַּׁךְ with the Pi'el לְנַשֵּׁךְ. נֻשַּׁךְ can also be used of a sting.",
    ro: "Două pasive ale mușcatului: לְהִנָּשֵׁךְ ține de verbul Pa'al לִנְשֹׁךְ, iar נֻשַּׁךְ de verbul Pi'el לְנַשֵּׁךְ. נֻשַּׁךְ se poate spune și despre o înțepătură.",
  },
  {
    verbs: ["1271-linshoch:active", "2558-lenashech:active"],
    en: "Both mean to bite. לִנְשֹׁךְ is the ordinary verb; לְנַשֵּׁךְ is the Pi'el verb and can also mean to sting.",
    uk: "Обидва означають «кусати». לִנְשֹׁךְ — звичайне дієслово, а לְנַשֵּׁךְ — дієслово Піʼелю, яке може означати ще й «жалити».",
    ro: "Ambele înseamnă a mușca. לִנְשֹׁךְ este verbul obișnuit, iar לְנַשֵּׁךְ este verbul Pi'el și poate însemna și a înțepa.",
  },
  // נשׁל
  {
    verbs: ["5918-lehashil:active", "2723-linshol:active"],
    en: "Both are used of an animal shedding its skin. לְהַשִּׁיל is also to lose weight; לִנְשֹׁל also has an archaic sense, to take off shoes.",
    uk: "Обидва вживаються про тварину, що скидає шкіру. לְהַשִּׁיל означає також скидати вагу, а לִנְשֹׁל має ще архаїчне значення: знімати взуття.",
    ro: "Ambele se spun despre un animal care își leapădă pielea. לְהַשִּׁיל înseamnă și a da jos kilograme, iar לִנְשֹׁל are și un sens arhaic: a scoate încălțămintea.",
  },
  // נשׁף
  {
    verbs: ["1274-linshof:active", "5426-lenashef:active"],
    en: "In the sense of blowing the two mean the same, but לְנַשֵּׁף is rare. לִנְשֹׁף is the usual verb, and it also means to play a wind instrument.",
    uk: "У значенні «дути» обидва означають те саме, але לְנַשֵּׁף рідковживане. לִנְשֹׁף є звичним дієсловом і означає також грати на духовому інструменті.",
    ro: "În sensul de a sufla, cele două înseamnă același lucru, dar לְנַשֵּׁף este rar. לִנְשֹׁף este verbul obișnuit și înseamnă și a cânta la un instrument de suflat.",
  },
  // נשׁק
  {
    verbs: ["1279-lehitnashek:active", "1276-linshok:active", "1277-lenashek:active"],
    en: "לְנַשֵּׁק is the everyday verb for kissing someone. לִנְשֹׁק means the same, takes ל־ and sounds more literary. לְהִתְנַשֵּׁק is mutual: two people kiss each other.",
    uk: "לְנַשֵּׁק є повсякденним дієсловом «цілувати когось». לִנְשֹׁק означає те саме, вживається з ל־ і звучить більш книжно. לְהִתְנַשֵּׁק є взаємним: двоє цілують одне одного.",
    ro: "לְנַשֵּׁק este verbul de zi cu zi pentru a săruta pe cineva. לִנְשֹׁק înseamnă același lucru, se construiește cu ל־ și sună mai literar. לְהִתְנַשֵּׁק este reciproc: doi oameni se sărută.",
  },
  // נשׂא
  {
    verbs: ["1266-lehinase:active", "1268-lehitnase:active", "1265-laset:active"],
    uk: "Про шлюб: לָשֵׂאת має додаток — брати когось за дружину, а לְהִנָּשֵׂא — самому вступати в шлюб. לְהִתְנַשֵּׂא про шлюб не кажуть: це здійматися або бути зарозумілим.",
    ro: "לְהִנָּשֵׂא înseamnă a fi ridicat ori a se înălța, dar și a se căsători. לְהִתְנַשֵּׂא se spune despre ceva înalt, ca un munte, sau despre un om arogant. לָשֵׂאת are un obiect: a purta ceva.",
  },
  // נתז
  {
    verbs: ["1282-lehatiz:passive", "5460-lehinatez:active", "1282-lehatiz:active"],
    en: "לְהַתִּיז is to spray or splash something. הֻתַּז is its passive: someone sprayed it. לְהִנָּתֵז describes the drops or bits flying off, without saying who caused it.",
    uk: "לְהַתִּיז означає розбризкувати щось. הֻתַּז є його пасивом: хтось це розбризкав. לְהִנָּתֵז каже, що краплі чи бризки розлітаються, без згадки про того, хто це спричинив.",
    ro: "לְהַתִּיז înseamnă a împroșca sau a stropi. הֻתַּז este pasivul lui: cineva a făcut-o. לְהִנָּתֵז descrie stropii care sar, fără a spune cine i-a provocat.",
  },
  // נתק
  {
    verbs: ["2711-lehinatek:active", "2645-lehitnatek:active", "1288-lenatek:passive"],
    en: "נֻתַּק is the passive: someone disconnects or cuts it off. לְהִתְנַתֵּק happens by itself or by choice, as when a person cuts ties. לְהִנָּתֵק is to come loose or be cut off, whatever the cause.",
    uk: "נֻתַּק — це пасив: хтось щось відʼєднує або розриває. לְהִתְנַתֵּק стається саме або з власної волі, коли людина від чогось відмежовується. לְהִנָּתֵק — відірватися чи бути відрізаним, байдуже з якої причини.",
    ro: "נֻתַּק este pasivul: cineva deconectează sau taie ceva. לְהִתְנַתֵּק se petrece de la sine sau prin voință proprie, când cineva se desprinde de ceva. לְהִנָּתֵק este a se rupe sau a fi rupt, indiferent de cauză.",
  },
  // סבב
  {
    verbs: ["1298-lehasev:passive", "1296-lesovev:passive"],
    en: "Both are passives. סוֹבַב belongs to לְסוֹבֵב: someone physically turned or spun it. הוּסַב belongs to לְהָסֵב and is also to be converted or redirected to something else.",
    ro: "Ambele sunt pasive. סוֹבַב ține de לְסוֹבֵב: cineva a întors sau a rotit fizic un obiect. הוּסַב ține de לְהָסֵב și înseamnă și a fi convertit sau redirecționat spre altceva.",
  },
  {
    verbs: ["1295-lehisov:active", "2721-lesabev:active"],
    en: "Both can mean to be or go around something. They part in their other senses: לְהִסֹּב is also said of a talk that centres on a topic, and לְסַבֵּב also means to cause something.",
    uk: "Обидва можуть означати «оточувати». Розходяться вони в інших значеннях: לְהִסֹּב кажуть і про розмову, що стосується певної теми, а לְסַבֵּב означає також спричиняти щось.",
    ro: "Ambele pot însemna a înconjura. Se despart în celelalte sensuri: לְהִסֹּב se spune și despre o discuție care se concentrează asupra unei teme, iar לְסַבֵּב înseamnă și a cauza ceva.",
  },
  {
    verbs: ["1298-lehasev:active", "1297-lehistovev:active", "1294-lasov:active", "1296-lesovev:active"],
    en: "לְסוֹבֵב and לְהָסֵב take an object: you turn something. לְסוֹבֵב is the everyday one, and לְהָסֵב can also mean to change something. לָסֹב and לְהִסְתּוֹבֵב have no object: someone or something turns; לְהִסְתּוֹבֵב is also to wander around.",
    uk: "לְסוֹבֵב і לְהָסֵב потребують додатка: хтось повертає щось. לְסוֹבֵב є повсякденним, а לְהָסֵב може також означати «змінювати». לָסֹב і לְהִסְתּוֹבֵב додатка не мають: хтось або щось обертається; לְהִסְתּוֹבֵב означає ще й «тинятися».",
    ro: "לְסוֹבֵב și לְהָסֵב cer un obiect: cineva întoarce ceva. לְסוֹבֵב este cel de zi cu zi, iar לְהָסֵב poate însemna și a schimba ceva. לָסֹב și לְהִסְתּוֹבֵב nu au obiect: cineva sau ceva se întoarce; לְהִסְתּוֹבֵב înseamnă și a hoinări.",
  },
  // סגל
  {
    verbs: ["1309-lehistagel:active", "1308-lesagel:active"],
    en: "לְסַגֵּל has an object: you adapt something. לְהִסְתַּגֵּל has none: you yourself adjust to a new situation.",
  },
  // סגר
  {
    verbs: ["1315-lehisager:active", "1317-lehistager:active"],
    ro: "לְהִסָּגֵר se spune despre ceva care se închide sau este închis, de exemplu o ușă. לְהִסְתַּגֵּר se spune despre o persoană care se închide în casă sau se izolează de ceilalți.",
  },
  // סדק
  {
    verbs: ["1318-lehisadek:active", "1319-lesadek:passive"],
    en: "סֻדַּק is the passive: someone or something cracked it. With לְהִסָּדֵק cracks simply appear, and no one is named as the cause.",
  },
  {
    verbs: ["1319-lesadek:active", "2722-lisdok:active"],
    en: "The two mean the same: to make cracks in something. They differ only in binyan: לִסְדֹּק is Pa'al, לְסַדֵּק is Pi'el.",
    uk: "Значення однакове: робити тріщини в чомусь. Різниться лише порода: לִסְדֹּק належить до Пааль, לְסַדֵּק до Піʼель.",
    ro: "Cele două înseamnă același lucru: a face crăpături în ceva. Diferă doar binyanul: לִסְדֹּק este Pa'al, לְסַדֵּק este Pi'el.",
  },
  // סדר
  {
    verbs: ["1321-lehasdir:passive", "1320-lesader:passive"],
    en: "הֻסְדַּר is the passive of לְהַסְדִּיר: a matter, a payment or a dispute is settled or regulated. סֻדַּר is the passive of לְסַדֵּר: things are put in order or a room is tidied.",
    uk: "הֻסְדַּר є пасивом до לְהַסְדִּיר: справу, оплату чи суперечку залагоджують або врегульовують. סֻדַּר є пасивом до לְסַדֵּר: речі впорядковують, а кімнату прибирають.",
    ro: "הֻסְדַּר este pasivul lui לְהַסְדִּיר: o chestiune, o plată sau o dispută este rezolvată ori reglementată. סֻדַּר este pasivul lui לְסַדֵּר: lucrurile sunt puse în ordine, o cameră este aranjată.",
  },
  {
    verbs: ["1321-lehasdir:active", "1322-lehistader:active", "1320-lesader:active"],
    en: "לְסַדֵּר is the everyday verb for putting things in order. לְהַסְדִּיר is to settle or regulate a matter. לְהִסְתַּדֵּר has no object: to get organised, to manage, or to work out.",
    uk: "לְסַדֵּר є повсякденним дієсловом «давати лад речам». לְהַסְדִּיר означає врегульовувати якусь справу. לְהִסְתַּדֵּר не має додатка: влаштовуватися, давати собі раду.",
    ro: "לְסַדֵּר este verbul de zi cu zi pentru a pune lucrurile în ordine. לְהַסְדִּיר înseamnă a reglementa o chestiune. לְהִסְתַּדֵּר nu are obiect: a se organiza, a se descurca.",
  },
  // סחרר
  {
    verbs: ["1338-lehistachrer:active", "1337-lesachrer:active"],
    ro: "לְסַחְרֵר are un obiect: ceva amețește pe cineva sau îl învârte. לְהִסְתַּחְרֵר nu are obiect: persoana însăși amețește.",
  },
  // סיע
  {
    verbs: ["1346-lehistayea:active", "1345-lesayea:passive"],
    en: "סֻיַּע is the passive of לְסַיֵּעַ: someone helped the person or thing. לְהִסְתַּיֵּעַ is to make use of someone's help, so the one being helped plays a more active part.",
    ro: "סֻיַּע este pasivul lui לְסַיֵּעַ: cineva a ajutat persoana sau lucrul. לְהִסְתַּיֵּעַ înseamnă a se folosi de ajutorul cuiva, deci cel ajutat are un rol mai activ.",
  },
  // סכך
  {
    verbs: ["1350-lesochech:active", "1349-lesakech:active"],
    en: "לְסוֹכֵךְ is to cover in order to shield or protect. לְסַכֵּךְ has a special use: to lay the roof of branches on a sukkah.",
    uk: "לְסוֹכֵךְ — це прикривати, щоб захистити. לְסַכֵּךְ має особливе вживання: накривати суку гілками.",
    ro: "לְסוֹכֵךְ înseamnă a acoperi pentru a proteja. לְסַכֵּךְ are o folosire specială: a pune acoperișul de ramuri pe o suka.",
  },
  // סכם
  {
    verbs: ["1354-lehaskim:passive", "1353-lesakem:passive"],
    en: "הֻסְכַּם is the passive of לְהַסְכִּים, to agree: people agreed on it. סֻכַּם is the passive of לְסַכֵּם, to sum up: it was settled at the end of a discussion, or simply summarized.",
    uk: "הֻסְכַּם є пасивом до לְהַסְכִּים (погоджуватися): сторони дійшли згоди. סֻכַּם є пасивом до לְסַכֵּם (підсумовувати): про щось домовилися за підсумком обговорення або щось просто підсумували.",
    ro: "הֻסְכַּם este pasivul lui לְהַסְכִּים (a fi de acord): oamenii au căzut de acord. סֻכַּם este pasivul lui לְסַכֵּם (a rezuma): ceva a fost stabilit la capătul unei discuții sau pur și simplu rezumat.",
  },
  {
    verbs: ["1353-lesakem:active", "2728-liskom:active"],
    uk: "לְסַכֵּם є звичним дієсловом: підсумувати сказане й зробити висновок. לִסְכֹּם рідковживане й означає радше звести до суми або завершити.",
  },
  // סכן
  {
    verbs: ["1357-lehistaken:active", "1356-lesaken:passive"],
    uk: "לְהִסְתַּכֵּן означає ризикувати самому, з власної волі. סֻכַּן є пасивом: когось або щось наразив на небезпеку хтось інший чи якась обставина.",
  },
  // סמא
  {
    verbs: ["4894-lehistame:active", "1371-lesame:active", "1371-lesame:passive"],
    en: "לְסַמֵּא is to blind someone, and סֻמָּא is its passive: someone or something blinded the person; both are literary. לְהִסְתַּמֵּא is to go blind, and can also mean to be dazed.",
    uk: "לְסַמֵּא — осліплювати когось, а סֻמָּא — його пасив: когось осліпили; обидва книжні. לְהִסְתַּמֵּא — самому сліпнути або бути приголомшеним.",
    ro: "לְסַמֵּא înseamnă a lua cuiva vederea, iar סֻמָּא este pasivul lui: cineva a fost orbit; ambele sunt livrești. לְהִסְתַּמֵּא înseamnă a-și pierde vederea sau a fi năucit.",
  },
  // סמך
  {
    verbs: ["7463-lehisamech:active", "1374-lehistamech:active", "1372-lismoch:active"],
    en: "All three go with על. לִסְמֹךְ is the usual verb for trusting or counting on someone; לְהִסְתַּמֵּךְ is to base oneself on something, such as a source; לְהִסָּמֵךְ is to be based on or supported by it.",
    uk: "Усі три вживаються з על. לִסְמֹךְ звичайне дієслово для «довіряти, розраховувати на когось»; לְהִסְתַּמֵּךְ означає спиратися на щось, наприклад на джерело; לְהִסָּמֵךְ ще й «ґрунтуватися».",
    ro: "Toate trei se folosesc cu על. לִסְמֹךְ este verbul obișnuit pentru a avea încredere în cineva; לְהִסְתַּמֵּךְ este a se baza pe ceva, de pildă pe o sursă; לְהִסָּמֵךְ este a fi întemeiat sau sprijinit pe ceva.",
  },
  // סמק
  {
    verbs: ["1379-lehasmik:passive", "1379-lehasmik:active"],
    uk: "Уживають לְהַסְמִיק: людина червоніє. הֻסְמַק — його пасивна форма, але це дієслово тут не має додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְהַסְמִיק: cineva roșește. הֻסְמַק este forma lui pasivă, dar verbul nu are aici obiect, așa că forma este rar folosită.",
  },
  // סמר
  {
    verbs: ["1380-lismor:active", "3104-lesamer:active"],
    en: "לִסְמֹר is what the hair itself does: it stands on end. לְסַמֵּר is to make hair stand on end, and also to nail something down.",
  },
  // סנור
  {
    verbs: ["4095-lehistanver:active", "5381-lehistanver:active", "5380-lesanver:passive"],
    en: "לְהִסְתַּנְוֵר is Hitpa'el, listed here in two entries with the same meaning: the person's eyes are dazzled. סֻנְוַר is the passive of לְסַנְוֵר and stresses that something or someone blinds the person.",
    uk: "לְהִסְתַּנְוֵר є Гітпаʼелем, поданим у двох статтях з однаковим значенням: людину засліпило. סֻנְוַר є пасивом до לְסַנְוֵר й підкреслює, що її засліплює щось або хтось.",
    ro: "לְהִסְתַּנְוֵר este Hitpa'el, dat aici în două intrări cu același sens: persoana rămâne orbită de lumină. סֻנְוַר este pasivul lui לְסַנְוֵר și subliniază că ceva sau cineva o orbește.",
  },
  // סנכרן
  {
    verbs: ["6006-lehistankren:active", "6005-lesankren:active"],
    en: "לְסַנְכְּרֵן is to synchronise something, and it takes an object. לְהִסְתַּנְכְּרֵן means that devices or people get in sync themselves.",
  },
  // סנן
  {
    verbs: ["1384-lehistanen:active", "1383-lesanen:passive"],
    en: "סֻנַּן is the pure passive of לְסַנֵּן: someone filtered or screened it. לְהִסְתַּנֵּן is to seep through by itself, and of people, to infiltrate.",
  },
  // סנף
  {
    verbs: ["1386-lehistanef:active", "1385-lesanef:passive"],
    en: "סֻנַּף is the passive of לְסַנֵּף: someone attached the group or body to a larger one. לְהִסְתַּנֵּף is to join it as a member or branch oneself.",
  },
  // סער
  {
    verbs: ["1390-lehisaer:active", "1389-lisor:active"],
    en: "לִסְעֹר is first of all what a storm does: it rages. Said of a person it is literary. לְהִסָּעֵר is about getting agitated or angry, not about weather.",
    uk: "לִסְעֹר — це насамперед про бурю, що вирує; про людину так кажуть у літературній мові. לְהִסָּעֵר — не про погоду, а про того, хто розхвилювався чи обурився.",
  },
  // ספד
  {
    verbs: ["1397-lehaspid:passive", "1396-lehisafed:active"],
    en: "Both say that a eulogy was given for someone. הֻסְפַּד is the passive of לְהַסְפִּיד; לְהִסָּפֵד is literary and can also mean to be mourned.",
    uk: "Обидва означають, що над померлим виголосили надгробну промову. הֻסְפַּד є пасивом до לְהַסְפִּיד; לְהִסָּפֵד літературне й означає ще й бути оплаканим.",
    ro: "Ambele spun că pentru cineva s-a rostit un discurs funebru. הֻסְפַּד este pasivul lui לְהַסְפִּיד; לְהִסָּפֵד este literar și înseamnă și a fi jelit.",
  },
  {
    verbs: ["1397-lehaspid:active", "1395-lispod:active"],
    en: "In the sense of giving a eulogy the two mean the same. לְהַסְפִּיד is the usual verb today; לִסְפֹּד is literary.",
    uk: "У значенні «виголошувати надгробну промову» обидва означають те саме. Сьогодні зазвичай уживають לְהַסְפִּיד, а לִסְפֹּד є книжним і означає також оплакувати.",
    ro: "În sensul de a rosti un elogiu funebru, cele două înseamnă același lucru. Astăzi se folosește de obicei לְהַסְפִּיד; לִסְפֹּד este literar și înseamnă și a jeli.",
  },
  // ספח
  {
    verbs: ["1401-lehisafeach:active", "1403-lehistapeach:active", "1400-lesapeach:passive"],
    en: "סֻפַּח is the passive: someone attached the thing or annexed the territory. לְהִסְתַּפֵּחַ is to join others by one's own move. לְהִסָּפֵחַ lies between them: to be added or become attached to something.",
    uk: "סֻפַּח є пасивом: хтось щось долучив або анексував територію. לְהִסְתַּפֵּחַ означає приєднуватися до інших самому. לְהִסָּפֵחַ стоїть між ними: додаватися або долучатися до чогось.",
    ro: "סֻפַּח este pasivul: cineva a atașat lucrul sau a anexat teritoriul. לְהִסְתַּפֵּחַ înseamnă a se alătura altora din proprie inițiativă. לְהִסָּפֵחַ stă între ele: a fi anexat sau a se alătura.",
  },
  {
    verbs: ["1400-lesapeach:active", "1402-lispoach:active"],
    en: "The two overlap in adding one thing to another. לְסַפֵּחַ is also the verb for annexing territory, and לִסְפֹּחַ can also mean to absorb.",
    ro: "Cele două se suprapun în sensul de a alătura un lucru altuia. לְסַפֵּחַ este și verbul pentru anexarea unui teritoriu, iar לִסְפֹּחַ poate însemna și a absorbi.",
  },
  // ספק
  {
    verbs: ["1407-lehistapek:active", "1405-lesapek:passive"],
    en: "לְהִסְתַּפֵּק is to be content with something and not ask for more. סֻפַּק is the passive of לְסַפֵּק: something was supplied, or someone's need or wish was satisfied.",
  },
  // סקרן
  {
    verbs: ["5317-lehistakren:active", "1416-lesakren:passive"],
    en: "סֻקְרַן is the passive: someone or something makes the person curious. לְהִסְתַּקְרֵן is about the person becoming curious, and what they are curious about can follow it.",
    uk: "סֻקְרַן — це пасив: хтось або щось викликає в людини цікавість. לְהִסְתַּקְרֵן описує, як людина сама зацікавлюється, і після нього можна назвати, чим саме.",
    ro: "סֻקְרַן este pasivul: cineva sau ceva îi trezește persoanei curiozitatea. La לְהִסְתַּקְרֵן persoana însăși devine curioasă, iar după verb se poate spune de ce anume.",
  },
  // סרח
  {
    verbs: ["1421-lehasriach:passive", "1421-lehasriach:active"],
    en: "הֻסְרַח is the formal passive of לְהַסְרִיחַ. It is rarely used, because לְהַסְרִיחַ normally has no object: something simply stinks.",
    uk: "הֻסְרַח є формальним пасивом до לְהַסְרִיחַ. Він рідковживаний, бо לְהַסְרִיחַ зазвичай не має додатка: щось просто смердить.",
    ro: "הֻסְרַח este pasivul formal al lui לְהַסְרִיחַ. Este rar folosit, fiindcă לְהַסְרִיחַ nu are de obicei complement: ceva pur și simplu pute.",
  },
  // סרק
  {
    verbs: ["1427-lehisarek:active", "1428-lesarek:passive"],
    en: "סֹרַק is the passive of לְסָרֵק and is said of hair. לְהִסָּרֵק is wider: an area is combed in a search, or a document is scanned.",
    ro: "סֹרַק este pasivul lui לְסָרֵק și se spune despre păr. לְהִסָּרֵק este mai larg: o zonă este cercetată pas cu pas sau un document este scanat.",
  },
  {
    verbs: ["1426-lisrok:active", "1428-lesarek:active"],
    en: "לְסָרֵק is the verb for combing hair. לִסְרֹק is mostly used for combing through an area in a search, or for scanning a document.",
    ro: "לְסָרֵק este verbul pentru a pieptăna părul. לִסְרֹק se folosește mai ales pentru a cerceta amănunțit un loc sau pentru a scana un document.",
  },
  // סתר
  {
    verbs: ["1433-lehastir:passive", "1433-lehastir:active", "2541-lehisater:active", "1434-lehistater:active"],
    en: "לְהַסְתִּיר has an object: you hide something. הֻסְתַּר is its pure passive: someone hid it. לְהִסְתַּתֵּר is to hide oneself. לְהִסָּתֵר can mean either to be hidden or to hide oneself.",
    uk: "לְהַסְתִּיר має додаток: ховати щось. הֻסְתַּר — його чистий пасив: хтось це сховав. לְהִסְתַּתֵּר — ховатися самому. לְהִסָּתֵר може означати і «бути прихованим», і «ховатися».",
    ro: "לְהַסְתִּיר are un obiect: ascunzi ceva. הֻסְתַּר este pasivul lui pur: cineva a ascuns lucrul. לְהִסְתַּתֵּר înseamnă a se ascunde pe sine. לְהִסָּתֵר poate însemna fie a fi ascuns, fie a se ascunde.",
  },
  // עבה
  {
    verbs: ["1440-lehitabot:active", "1439-leabot:active"],
    en: "לְעַבּוֹת is to make something thicker, or to reinforce it; לְהִתְעַבּוֹת is to become thicker by itself.",
  },
  // עברת
  {
    verbs: ["4041-lehitavret:active", "4035-leavret:passive"],
    en: "עֻבְרַת is the passive: someone gives a word or a name a Hebrew form. לְהִתְעַבְרֵת is to become Hebrew in form or character, without pointing to who did it.",
  },
  // עגן
  {
    verbs: ["1449-laagon:active", "2613-leagen:active", "2613-leagen:passive"],
    en: "לַעֲגֹן is what the ship does: it drops anchor or lies at anchor. לְעַגֵּן is to anchor something, and עֻגַּן is its passive; it is also used of rights fixed in law.",
    ro: "לַעֲגֹן este ce face nava: aruncă ancora sau stă la ancoră. לְעַגֵּן înseamnă a ancora ceva, iar עֻגַּן este pasivul lui, folosit și despre drepturi consfințite prin lege.",
  },
  // עוד
  {
    verbs: ["1459-lehitoded:active", "1458-leoded:passive"],
    en: "עוֹדַד is the passive of לְעוֹדֵד: someone encourages the person. לְהִתְעוֹדֵד is what happens inside: the person takes heart and feels better.",
  },
  // עוה
  {
    verbs: ["5124-lehaavot:active", "1460-leavot:active"],
    en: "They differ in what is distorted. לְעַוּוֹת is used of words and their meaning; לְהַעֲווֹת is used of the face, when someone grimaces.",
  },
  // עוף
  {
    verbs: ["1463-lehitofef:active", "1461-lauf:active", "5100-leofef:active"],
    en: "לָעוּף is the general, everyday verb for flying, and also for clearing off. לְעוֹפֵף and לְהִתְעוֹפֵף are close to each other and suggest flying about or fluttering.",
    uk: "לָעוּף — загальне повсякденне дієслово для «літати», а також «забиратися геть». לְעוֹפֵף і לְהִתְעוֹפֵף близькі між собою: це радше літати туди-сюди, пурхати.",
    ro: "לָעוּף este verbul general, de zi cu zi, pentru a zbura, dar și pentru a se căra. לְעוֹפֵף și לְהִתְעוֹפֵף sunt apropiate între ele și sugerează un zbor de colo-colo, o fluturare.",
  },
  // עור
  {
    verbs: ["1466-lehair:passive", "1467-leorer:passive"],
    en: "Two passives of waking: הוּעַר belongs to the Hif'il לְהָעִיר, and also covers a remark being made; עוֹרַר belongs to the Pi'el לְעוֹרֵר, and also covers feelings or interest being stirred.",
    uk: "Два пасиви: הוּעַר належить до לְהָעִיר (Гіфʼіль) і стосується ще й висловленого зауваження; עוֹרַר належить до לְעוֹרֵר (Піʼель) і стосується ще й збуджених почуттів чи інтересу.",
    ro: "Două pasive: הוּעַר ține de לְהָעִיר (Hif'il) și se spune și despre o remarcă făcută; עוֹרַר ține de לְעוֹרֵר (Pi'el) și se spune și despre sentimente sau interes stârnite.",
  },
  {
    verbs: ["1465-leheor:active", "1466-lehair:active", "1468-lehitorer:active", "2777-laur:active", "1467-leorer:active"],
    en: "לְהָעִיר and לְעוֹרֵר have an object: to wake someone. לְהָעִיר is the everyday verb for that and also means to remark; לְעוֹרֵר is more often to arouse a feeling or a question. With לְהֵעוֹר, לְהִתְעוֹרֵר and לָעוּר the person wakes up: לְהִתְעוֹרֵר is the everyday verb, לָעוּר is mostly a command, and לְהֵעוֹר is rare.",
    uk: "לְהָעִיר і לְעוֹרֵר мають додаток: будити когось. לְהָעִיר — повсякденне дієслово, а також «зауважувати»; לְעוֹרֵר частіше означає викликати почуття чи питання. לְהֵעוֹר, לְהִתְעוֹרֵר і לָעוּר — прокидатися самому: לְהִתְעוֹרֵר — повсякденне, לָעוּר вживають переважно в наказовому способі, а לְהֵעוֹר — рідкісне.",
    ro: "לְהָעִיר și לְעוֹרֵר au obiect: a trezi pe cineva. לְהָעִיר este verbul obișnuit și înseamnă și a remarca; לְעוֹרֵר este mai des a stârni un sentiment sau o întrebare. La לְהֵעוֹר, לְהִתְעוֹרֵר și לָעוּר persoana se trezește: לְהִתְעוֹרֵר este verbul obișnuit, לָעוּר apare mai ales la imperativ, iar לְהֵעוֹר este rar.",
  },
  {
    verbs: ["1469-lehitaver:active", "2600-leaver:active"],
    ro: "לְהִתְעַוֵּר înseamnă a-ți pierde tu însuți vederea. לְעַוֵּר înseamnă a lua vederea altcuiva; cere complement.",
  },
  // עות
  {
    verbs: ["3943-lehitavet:active", "2983-leavet:passive"],
    en: "עֻוַּת is the passive of לְעַוֵּת: someone distorts a thing, for example the facts. לְהִתְעַוֵּת is Hitpa'el: the thing becomes twisted, and no doer is named.",
  },
  // עיף
  {
    verbs: ["1485-lehitayef:active", "1484-leayef:active"],
    ro: "לְהִתְעַיֵּף înseamnă a obosi tu însuți. לְעַיֵּף înseamnă a obosi pe altcineva și cere un obiect.",
  },
  {
    verbs: ["1483-ayef:active", "1484-leayef:passive"],
    en: "עָיֵף describes a state: the person is tired. עֻיַּף is the passive of לְעַיֵּף: something tired the person out.",
    uk: "עָיֵף описує стан: людина втомлена. עֻיַּף — пасив до לְעַיֵּף: щось її втомило.",
    ro: "עָיֵף descrie o stare: persoana este obosită. עֻיַּף este pasivul lui לְעַיֵּף: ceva a obosit-o.",
  },
  // עכב
  {
    verbs: ["1487-lehitakev:active", "1486-leakev:active", "1486-leakev:passive"],
    en: "לְעַכֵּב is to delay someone or something. עֻכַּב is its passive: someone held it up. לְהִתְעַכֵּב is to be late or take longer, whatever the reason.",
    ro: "לְעַכֵּב înseamnă a întârzia sau a reține pe cineva ori ceva. עֻכַּב este pasivul lui: cineva l-a reținut. לְהִתְעַכֵּב înseamnă a întârzia tu însuți, oricare ar fi motivul.",
  },
  // עכל
  {
    verbs: ["1490-leheachel:active", "1489-lehitakel:active", "1488-leakel:passive"],
    en: "עֻכַּל is the passive of לְעַכֵּל: the body digests the food. לְהֵעָכֵל and לְהִתְעַכֵּל describe the food going through digestion, and they mean the same.",
    uk: "עֻכַּל — пасив до לְעַכֵּל: організм перетравлює їжу. לְהֵעָכֵל і לְהִתְעַכֵּל описують, як їжа перетравлюється, і означають те саме.",
    ro: "עֻכַּל este pasivul lui לְעַכֵּל: corpul digeră hrana. לְהֵעָכֵל și לְהִתְעַכֵּל descriu hrana care trece prin digestie și înseamnă același lucru.",
  },
  // עכר
  {
    verbs: ["5641-lehaachir:active", "1491-laachor:active"],
    uk: "Обидва мають додаток. לְהַעֲכִיר означає каламутити щось або псувати стосунки чи атмосферу. לַעֲכֹר ширше: ще й засмучувати когось, завдавати йому клопоту чи шкоди.",
    ro: "Ambele au complement. לְהַעֲכִיר înseamnă a tulbura ceva sau a strica relații ori atmosfera. לַעֲכֹר are și sensurile mai largi de a necăji pe cineva și de a dăuna.",
  },
  // עלב
  {
    verbs: ["1494-lehaaliv:passive", "1493-lehealev:active"],
    en: "הָעֳלַב is the passive of לְהַעֲלִיב: someone insults the person. לְהֵעָלֵב is the person's own reaction: to feel hurt, even if nobody meant it.",
    ro: "הָעֳלַב este pasivul lui לְהַעֲלִיב: cineva insultă persoana. לְהֵעָלֵב este reacția persoanei: a se simți jignită, chiar dacă nimeni nu a vrut asta.",
  },
  {
    verbs: ["1494-lehaaliv:active", "5875-laalov:active"],
    en: "The meaning is the same. לְהַעֲלִיב is the everyday verb and takes a direct object; לַעֲלֹב takes ב־ and sounds more formal.",
    uk: "Значення те саме. לְהַעֲלִיב є повсякденним дієсловом із прямим додатком; לַעֲלֹב вживається з ב־ і звучить офіційніше.",
    ro: "Sensul este același. לְהַעֲלִיב este verbul de zi cu zi și are obiect direct; לַעֲלֹב se construiește cu ב־ și sună mai formal.",
  },
  // עלה
  {
    verbs: ["1496-lehitalot:active", "26-laalot:active"],
    ro: "לַעֲלוֹת este verbul de zi cu zi pentru a urca sau a se ridica. לְהִתְעַלּוֹת este livresc și se referă la o înălțare spirituală sau morală.",
  },
  // עמד
  {
    verbs: ["1505-leheamed:active", "8-laamod:active"],
    en: "לַעֲמֹד is the everyday verb: it covers being on one's feet, stopping, and being about to do something. לְהֵעָמֵד is only the change: getting up or coming to a stop.",
    uk: "לַעֲמֹד є повсякденним дієсловом: і «стояти», і «зупинятися», і «збиратися щось зробити». לְהֵעָמֵד передає саму зміну: підвестися або зупинитися.",
    ro: "לַעֲמֹד este verbul obișnuit: a sta în picioare, a se opri, a fi pe punctul de a face ceva. לְהֵעָמֵד exprimă schimbarea: a se ridica sau a se opri.",
  },
  // עמם
  {
    verbs: ["4081-muam:active", "1509-laamom:active"],
    uk: "Значення близькі. הוּעַם — літературне слово про втрату блиску, לַעֲמֹם — рідкісне дієслово Паалю, яке означає ще й «згасати».",
  },
  // עמס
  {
    verbs: ["1510-lehaamis:active", "5707-laamos:active"],
    en: "The two mean the same: to put a load on something or someone. לְהַעֲמִיס is the usual verb; לַעֲמֹס is rare.",
    uk: "Значення однакове: класти вантаж на щось або когось. לְהַעֲמִיס є звичайним дієсловом, а לַעֲמֹס рідкісне.",
    ro: "Cele două înseamnă același lucru: a pune o încărcătură pe ceva sau pe cineva. לְהַעֲמִיס este verbul obișnuit, iar לַעֲמֹס este rar.",
  },
  // עמק
  {
    verbs: ["1512-lehaamik:active", "1513-lehitamek:active"],
    en: "Both can mean to go deeply into a subject. לְהִתְעַמֵּק has only this sense of close study; לְהַעֲמִיק also means to make something deeper or to become deeper.",
    uk: "Обидва можуть означати «заглиблюватися в тему». לְהִתְעַמֵּק має лише це значення ретельного вивчення, а לְהַעֲמִיק означає також робити щось глибшим або глибшати.",
    ro: "Ambele pot însemna a aprofunda un subiect. לְהִתְעַמֵּק are numai acest sens, de studiu atent; לְהַעֲמִיק înseamnă și a face ceva mai adânc sau a deveni mai adânc.",
  },
  // עמת
  {
    verbs: ["2498-lehitamet:active", "3152-leamet:active"],
    en: "לְעַמֵּת is to set two people or things against each other, for example to compare their versions. לְהִתְעַמֵּת is to enter a confrontation oneself.",
  },
  // ענין
  {
    verbs: ["1522-lehitanyen:active", "1521-leanyen:passive"],
    en: "לְהִתְעַנְיֵן is active: you take an interest in something. עֻנְיַן is the passive of לְעַנְיֵן: something or someone made you interested.",
  },
  // ענשׁ
  {
    verbs: ["1525-lehaanish:passive", "1526-leheanesh:active"],
    en: "No real difference in meaning. הָעֳנַשׁ is the pure passive of לְהַעֲנִישׁ; the Nif'al לְהֵעָנֵשׁ says the same and, unlike Huf'al, has an infinitive.",
    uk: "Суттєвої різниці у значенні немає. הָעֳנַשׁ є чистим пасивом до לְהַעֲנִישׁ; לְהֵעָנֵשׁ (Ніфʼаль) каже те саме і, на відміну від Гуфʼаль, має інфінітив.",
    ro: "Nu există o diferență reală de sens. הָעֳנַשׁ este pasivul pur al lui לְהַעֲנִישׁ; לְהֵעָנֵשׁ (Nif'al) spune același lucru și, spre deosebire de Huf'al, are infinitiv.",
  },
  {
    verbs: ["1525-lehaanish:active", "2543-laanosh:active"],
    en: "The two mean the same. לְהַעֲנִישׁ is the everyday verb; לַעֲנֹשׁ is literary and can also mean to fine.",
    uk: "Значення в них однакове. לְהַעֲנִישׁ — повсякденне дієслово, а לַעֲנֹשׁ — літературне й може означати ще й «штрафувати».",
    ro: "Cele două înseamnă același lucru. לְהַעֲנִישׁ este verbul de zi cu zi, iar לַעֲנֹשׁ este literar și poate însemna și a amenda.",
  },
  // עסק
  {
    verbs: ["1530-lehitasek:active", "1528-laasok:active"],
    uk: "Обидва вживаються з ב-. לַעֲסֹק кажуть про роботу, фах або тему, якою хтось займається. לְהִתְעַסֵּק розмовніше: возитися, поратися з чимось або мати з кимось справу.",
    ro: "Ambele se folosesc cu ב-. לַעֲסֹק se spune despre o muncă, o profesie sau o temă de care te ocupi. לְהִתְעַסֵּק este mai colocvial: a meșteri la ceva sau a avea de-a face cu cineva.",
  },
  // עפעף
  {
    verbs: ["1532-leafef:active", "1532-leafef:passive"],
    uk: "לְעַפְעֵף є активним дієсловом: людина кліпає очима. עֻפְעַף є пасивом до нього; ця форма існує в граматиці, але майже не вживається.",
  },
  // עצר
  {
    verbs: ["1543-leheatzer:active", "1542-laatzor:active"],
    en: "לַעֲצֹר is usually done to someone or something: to stop a car, to arrest a suspect. It can also mean to come to a stop. לְהֵעָצֵר is only the other side: to stop, to be held up or to be arrested.",
    uk: "לַעֲצֹר зазвичай виконують над кимось або чимось: зупиняти машину, заарештовувати підозрюваного; іноді це й «зупинятися». לְהֵעָצֵר завжди без додатка: зупинятися, затримуватися або бути заарештованим.",
    ro: "לַעֲצֹר se face de obicei asupra cuiva sau a ceva: a opri o mașină, a aresta un suspect; poate însemna și a se opri. לְהֵעָצֵר nu are niciodată obiect: a se opri, a fi reținut sau a fi arestat.",
  },
  // עקל
  {
    verbs: ["1547-lehitakel:active", "1546-leakel:active"],
    en: "לְעַקֵּל has an object: to bend something, or to confiscate property. לְהִתְעַקֵּל has none: a road or path itself winds and turns.",
  },
  // עקם
  {
    verbs: ["1549-lehitakem:active", "1548-leakem:passive"],
    en: "עֻקַּם is the passive of לְעַקֵּם: someone bent or distorted the thing. לְהִתְעַקֵּם is to become bent, with no one named as doing it.",
  },
  // ערך
  {
    verbs: ["1562-lehearech:active", "1561-laaroch:active"],
    en: "לַעֲרֹךְ has an object: someone prepares, holds or edits something. לְהֵעָרֵךְ is to get ready yourself for something, or to be held or edited by someone.",
  },
  // ערער
  {
    verbs: ["1568-lehitarer:active", "1567-learer:passive"],
    en: "עֻרְעַר is the passive of לְעַרְעֵר: someone or something undermined it, or, in law, someone appealed it. לְהִתְעַרְעֵר is to grow weak or unstable, with no doer named.",
    ro: "עֻרְעַר este pasivul lui לְעַרְעֵר: cineva sau ceva a subminat lucrul respectiv ori, în drept, l-a contestat. לְהִתְעַרְעֵר înseamnă a slăbi, a deveni instabil, fără a numi un autor.",
  },
  // ערץ
  {
    verbs: ["1572-lehaaritz:passive", "6034-lehearetz:active"],
    en: "The meanings are very close. הֻעֲרַץ is the pure passive of לְהַעֲרִיץ: people admire someone. לְהֵעָרֵץ is Nif'al and describes more the state of being a revered person.",
    uk: "Значення дуже близькі. הֻעֲרַץ є чистим пасивом до לְהַעֲרִיץ: кимось захоплюються. לְהֵעָרֵץ є Ніфʼалем і більше описує стан: бути шанованою людиною.",
    ro: "Sensurile sunt foarte apropiate. הֻעֲרַץ este pasivul propriu-zis al lui לְהַעֲרִיץ: oamenii admiră pe cineva. לְהֵעָרֵץ este Nif'al și descrie mai mult starea de a fi o persoană venerată.",
  },
  // עתק
  {
    verbs: ["1582-lehaatik:passive", "4986-leheatek:active"],
    en: "הָעְתַּק is the passive of לְהַעְתִּיק: someone copied the thing or moved it elsewhere. לְהֵעָתֵק has only the sense of moving, not copying, and is known from the phrase נעתקה נשימתו.",
    uk: "הָעְתַּק є пасивом до לְהַעְתִּיק: хтось щось скопіював або переніс. לְהֵעָתֵק стосується лише переміщення, а не копіювання, і відоме з вислову נעתקה נשימתו.",
    ro: "הָעְתַּק este pasivul lui לְהַעְתִּיק: cineva a copiat lucrul sau l-a mutat. לְהֵעָתֵק se referă doar la mutare, nu la copiere, și este cunoscut din expresia נעתקה נשימתו.",
  },
  // פגע
  {
    verbs: ["5479-lehafgia:active", "1590-lifgoa:active"],
    en: "לִפְגֹּעַ is the everyday verb for hitting, harming or insulting, with ב־. לְהַפְגִּיעַ means to strike only in biblical language; its other sense, also literary, is to plead.",
    uk: "לִפְגֹּעַ — повсякденне дієслово: вражати, шкодити або ображати, з ב־. לְהַפְגִּיעַ означає «вражати» лише в біблійній мові; інше його значення, теж книжне, — благати.",
    ro: "לִפְגֹּעַ este verbul de zi cu zi pentru a lovi, a vătăma sau a jigni, cu ב־. לְהַפְגִּיעַ înseamnă a lovi doar în limbajul biblic; celălalt sens al lui, tot livresc, este a implora.",
  },
  // פגר
  {
    verbs: ["2519-lefager:active", "2519-lefager:passive"],
    en: "לְפַגֵּר is the verb you will actually meet. פֻּגַּר is its passive, and it is rarely used because lagging behind has no direct object.",
    uk: "На практиці вживають לְפַגֵּר. פֻּגַּר є його пасивом і трапляється рідко, бо «відставати» не має прямого додатка.",
    ro: "Verbul folosit în practică este לְפַגֵּר. פֻּגַּר este pasivul lui și apare rar, fiindcă „a rămâne în urmă” nu are complement direct.",
  },
  // פגשׁ
  {
    verbs: ["1593-lehipagesh:active", "1592-lifgosh:active"],
    en: "לִפְגֹּשׁ has an object, marked with אֶת: you meet someone. לְהִפָּגֵשׁ is mutual: people meet each other, or one meets with (עִם) another.",
  },
  // פוג
  {
    verbs: ["2658-lehitpogeg:active", "1599-lafug:active"],
    en: "Both are to fade away and have no object. לְהִתְפּוֹגֵג is to dissolve gradually, like fog or a feeling; לָפוּג is also to expire, of a contract or document.",
    uk: "Обидва означають зникати й не мають додатка. לְהִתְפּוֹגֵג передає поступове розсіювання, як у туману чи почуття; לָפוּג означає ще й втрачати чинність (про договір чи документ).",
    ro: "Ambele înseamnă a se risipi și nu au complement. לְהִתְפּוֹגֵג arată o destrămare treptată, ca a ceții sau a unui sentiment; לָפוּג înseamnă și a expira, despre un contract sau un document.",
  },
  // פוץ
  {
    verbs: ["1603-lehafitz:passive", "5463-lehipotz:active", "1603-lehafitz:active", "1602-lehipetz:active", "5464-lafutz:active"],
    en: "לְהָפִיץ takes an object: someone spreads or distributes a thing, and הוּפַץ is its passive. לְהִפּוֹץ and לְהִפֵּץ are two Nif'al forms with the same meaning: news, a smell or a crowd spreads or scatters, with no doer named. לָפוּץ means this too, but it is rare.",
    uk: "לְהָפִיץ має додаток: хтось поширює або розповсюджує щось, а הוּפַץ є пасивом до нього. לְהִפּוֹץ і לְהִפֵּץ є двома формами Ніфʼалю з тим самим значенням: щось поширюється чи розсіюється, а діяча не названо. לָפוּץ означає те саме, але вживається рідко.",
    ro: "לְהָפִיץ cere un obiect: cineva răspândește sau distribuie ceva, iar הוּפַץ este pasivul lui. לְהִפּוֹץ și לְהִפֵּץ sunt două forme de Nif'al cu același sens: ceva se răspândește sau se împrăștie, fără a numi autorul. לָפוּץ înseamnă același lucru, dar este rar.",
  },
  // פזר
  {
    verbs: ["1611-lehitpazer:active", "1610-lefazer:passive"],
    en: "פֻּזַּר is the passive: someone scattered the things or dissolved the parliament. לְהִתְפַּזֵּר happens by itself: a crowd breaks up, fog clears.",
  },
  // פחד
  {
    verbs: ["1614-lehafchid:passive", "1612-lifchod:active", "1613-lefached:active"],
    en: "לְפַחֵד and לִפְחֹד mean the same and share the work: לְפַחֵד is usual in the past and present, לִפְחֹד in the future. הֻפְחַד is the passive of לְהַפְחִיד: someone or something scared the person.",
    uk: "לְפַחֵד і לִפְחֹד означають те саме й доповнюють одне одного: у минулому й теперішньому часі звичне לְפַחֵד, у майбутньому — לִפְחֹד. הֻפְחַד — пасив до לְהַפְחִיד: хтось або щось налякало людину.",
    ro: "לְפַחֵד și לִפְחֹד înseamnă același lucru și se completează: la trecut și prezent se folosește de obicei לְפַחֵד, la viitor לִפְחֹד. הֻפְחַד este pasivul lui לְהַפְחִיד: cineva sau ceva a speriat persoana.",
  },
  // פחם
  {
    verbs: ["1617-lehitpachem:active", "1616-lefachem:passive"],
    en: "פֻּחַם is the passive of לְפַחֵם: someone or something blackened or charred it. לְהִתְפַּחֵם is to turn black or to coal, as a process in the thing itself.",
  },
  // פחת
  {
    verbs: ["1620-lehafchit:active", "1619-lifchot:active"],
    en: "לְהַפְחִית has an object: someone reduces something; it also means to subtract. With לִפְחֹת the amount itself becomes smaller.",
    ro: "לְהַפְחִית are obiect: cineva reduce ceva; înseamnă și a scădea un număr din altul. La לִפְחֹת cantitatea însăși devine mai mică.",
  },
  // פטפט
  {
    verbs: ["1623-lefatpet:active", "1623-lefatpet:passive"],
    en: "פֻּטְפַּט is the formal passive of לְפַטְפֵּט. It is rarely used, because chattering normally has no object; use לְפַטְפֵּט.",
    uk: "פֻּטְפַּט є формальним пасивом до לְפַטְפֵּט. Він рідковживаний, бо базікання зазвичай не має додатка; вживайте לְפַטְפֵּט.",
    ro: "פֻּטְפַּט este pasivul formal al lui לְפַטְפֵּט. Este rar folosit, fiindcă verbul nu are de obicei complement; se folosește לְפַטְפֵּט.",
  },
  // פטר
  {
    verbs: ["1627-lehaftir:passive", "1626-lefater:passive"],
    uk: "פֻּטַּר є пасивом до לְפַטֵּר: людину звільняють з роботи. הֻפְטַר є пасивом до לְהַפְטִיר: когось відпускають або звільняють від обовʼязку.",
  },
  {
    verbs: ["1627-lehaftir:active", "1624-liftor:active", "1626-lefater:active"],
    en: "לִפְטֹר is the usual verb for exempting someone from a duty. לְפַטֵּר is to dismiss someone from a job. לְהַפְטִיר can also mean to exempt, but it covers letting someone go or sending them away too.",
    uk: "לִפְטֹר є звичайним дієсловом для звільнення від обовʼязку. לְפַטֵּר означає звільняти з роботи. לְהַפְטִיר теж може означати звільнення від обовʼязку, а також «відпускати» чи «відсилати».",
    ro: "לִפְטֹר este verbul obișnuit pentru a scuti pe cineva de o obligație. לְפַטֵּר înseamnă a concedia de la serviciu. לְהַפְטִיר poate însemna și el a scuti, dar și a lăsa pe cineva să plece sau a-l trimite de acolo.",
  },
  {
    verbs: ["1625-lehipater:active", "1628-lehitpater:active"],
    en: "For getting rid of something, לְהִפָּטֵר is the standard verb and לְהִתְפַּטֵּר is slang. Their other senses differ: לְהִפָּטֵר is also to pass away, while לְהִתְפַּטֵּר is normally to resign from a job.",
    uk: "У значенні «позбутися» לְהִפָּטֵר — нормативне, а לְהִתְפַּטֵּר — сленг. Інші значення різні: לְהִפָּטֵר — ще й відійти у вічність, а לְהִתְפַּטֵּר — зазвичай звільнитися з роботи.",
    ro: "Pentru „a scăpa de ceva”, לְהִפָּטֵר este verbul standard, iar לְהִתְפַּטֵּר este argou. Celelalte sensuri diferă: לְהִפָּטֵר înseamnă și a deceda, iar לְהִתְפַּטֵּר, în mod obișnuit, a demisiona.",
  },
  // פלג
  {
    verbs: ["1636-lehitpaleg:active", "1635-lefaleg:active"],
    en: "לְפַלֵּג is to divide something, such as a group; לְהִתְפַּלֵּג is what the group does when it splits by itself.",
  },
  // פלח
  {
    verbs: ["4128-lifloach:active", "4129-lefaleach:active"],
    en: "The meanings overlap: to plow, to cut into, to penetrate. לְפַלֵּחַ is the usual verb, also for slicing fruit; לִפְלֹחַ is archaic or literary.",
    uk: "Значення перетинаються: орати, розтинати, пронизувати. לְפַלֵּחַ — звичайне дієслово, зокрема про нарізання фруктів; לִפְלֹחַ — архаїчне або літературне.",
    ro: "Sensurile se suprapun: a ara, a tăia, a pătrunde. לְפַלֵּחַ este verbul obișnuit, folosit și pentru felierea fructelor; לִפְלֹחַ este arhaic sau literar.",
  },
  // פלט
  {
    verbs: ["4273-lehipalet:active", "4183-lehaflit:active", "6029-liflot:active"],
    en: "לִפְלֹט is to emit or output something, as a machine or printer does. לְהַפְלִיט is to let words slip, or to eject. לְהִפָּלֵט has no object: the output, the bullet or the words come out.",
    uk: "לִפְלֹט означає викидати або виводити щось, як машина чи принтер. לְהַפְלִיט означає прохопитися словом або виштовхнути щось. לְהִפָּלֵט не має додатка: дані, куля чи слова виходять самі.",
    ro: "לִפְלֹט înseamnă a emite sau a scoate ceva, ca o mașină ori o imprimantă. לְהַפְלִיט înseamnă a scăpa o vorbă sau a ejecta ceva. לְהִפָּלֵט nu are complement: datele, glonțul sau cuvintele ies.",
  },
  // פלל
  {
    verbs: ["2435-lehitpalel:active", "2424-lefalel:active"],
    uk: "לְהִתְפַּלֵּל є звичним дієсловом для молитви. לְפַלֵּל є книжним і означає радше сподіватися на щось, дуже цього бажати.",
  },
  // פנה
  {
    verbs: ["1641-lehipanot:active", "1640-lifnot:active"],
    ro: "לִפְנוֹת este verbul obișnuit: a se întoarce într-o direcție, dar și a se adresa cuiva, cu ל־. לְהִפָּנוֹת se limitează la mișcare: a se întoarce sau a se da într-o parte.",
  },
  {
    verbs: ["1644-lehitpanot:active", "1642-lefanot:active"],
    en: "לְפַנּוֹת has an object: you clear a place or evacuate someone. לְהִתְפַּנּוֹת has none: people leave a place themselves, or a person or place becomes free.",
  },
  // פספס
  {
    verbs: ["5927-lehitfasfes:active", "1654-lefasfes:passive"],
    en: "פֻסְפַס is the passive of לְפַסְפֵס: someone missed the shot or the chance. With לְהִתְפַסְפֵס the chance slips away by itself. Both are informal.",
    ro: "פֻסְפַס este pasivul lui לְפַסְפֵס: cineva a ratat lovitura sau ocazia. La לְהִתְפַסְפֵס ocazia se pierde de la sine. Ambele țin de limba familiară.",
  },
  // פסק
  {
    verbs: ["1657-lehafsik:passive", "1657-lehafsik:active", "1656-lehipasek:active", "1655-lifsok:active"],
    en: "לְהַפְסִיק is the everyday verb: someone stops an action or a thing. הֻפְסַק is its passive: someone stopped it. With לְהִפָּסֵק something stops, often by itself. לִפְסֹק is to cease, but today it is mostly to rule or decide; so לְהִפָּסֵק can also mean to be decided.",
    uk: "לְהַפְסִיק — повсякденне дієслово: хтось щось припиняє. הֻפְסַק — його пасив: це хтось припинив. לְהִפָּסֵק означає, що щось припиняється, часто само. לִפְסֹק — «переставати», але сьогодні переважно «ухвалювати рішення»; тому לְהִפָּסֵק — це ще й «бути ухваленим».",
    ro: "לְהַפְסִיק este verbul de zi cu zi: cineva oprește ceva. הֻפְסַק este pasivul lui: cineva a oprit lucrul. La לְהִפָּסֵק ceva încetează, adesea de la sine. לִפְסֹק este „a înceta”, dar azi mai ales „a lua o hotărâre”; de aceea לְהִפָּסֵק înseamnă și „a fi hotărât”.",
  },
  // פעם
  {
    verbs: ["1662-lehipaem:active", "5912-lehitpaem:active"],
    en: "There is no clear difference in meaning: both are to be deeply moved or thrilled, and neither has an object. לְהִפָּעֵם is Nif'al, לְהִתְפַּעֵם is Hitpa'el.",
  },
  {
    verbs: ["1661-lifom:active", "5672-lefaem:active"],
    ro: "לִפְעֹם este verbul obișnuit pentru inimă sau puls. לְפַעֵם se spune despre sentimente care pulsează în cineva.",
  },
  // פענח
  {
    verbs: ["8781-lehitpaaneach:active", "1663-lefaaneach:passive"],
    en: "פֻּעְנַח is the passive: someone deciphered the code or solved the case. With לְהִתְפַּעְנֵחַ the riddle or problem gets solved, and no solver is in view.",
    ro: "פֻּעְנַח este pasivul: cineva a descifrat codul sau a rezolvat cazul. La לְהִתְפַּעְנֵחַ ghicitoarea sau problema se dezleagă, fără a arăta cine a făcut-o.",
  },
  // פצח
  {
    verbs: ["8553-lehitpatzeach:active", "1669-lefatzeach:active"],
    en: "לְפַצֵּחַ has an object: you crack a nut or solve a puzzle. לְהִתְפַּצֵּחַ has none: the thing itself cracks open.",
  },
  // פצל
  {
    verbs: ["1671-lehitpatzel:active", "1670-lefatzel:passive"],
    en: "פֻּצַּל is the passive of לְפַצֵּל: someone split the thing. לְהִתְפַּצֵּל is to split or branch by itself, like a road.",
  },
  // פצץ
  {
    verbs: ["1675-lehitpotzetz:active", "1674-lefotzetz:passive"],
    en: "פּוֹצַץ is the passive: someone blows it up or smashes it. With לְהִתְפּוֹצֵץ the thing itself explodes, whether or not someone caused it.",
  },
  // פקד
  {
    verbs: ["1678-lehipaked:active", "1681-lehitpaked:active"],
    en: "Both can mean to be counted. לְהִתְפַּקֵּד is used of a census and of soldiers counting off; לְהִפָּקֵד can also mean that a soldier is missing.",
    uk: "Обидва можуть означати бути порахованим. לְהִתְפַּקֵּד кажуть про перепис і про солдатів, які розраховуються по порядку; לְהִפָּקֵד може означати й бути відсутнім.",
    ro: "Ambele pot însemna a fi numărat. לְהִתְפַּקֵּד se spune despre un recensământ și despre soldații care fac numărătoarea; לְהִפָּקֵד poate însemna și a lipsi.",
  },
  {
    verbs: ["1677-lifkod:active", "1679-lefaked:active"],
    en: "לִפְקֹד is to give an order, and it has other senses such as to visit or to count. לְפַקֵּד is to be the commander, to be in charge of a unit or an operation.",
    ro: "לִפְקֹד înseamnă a da un ordin și are și alte sensuri, precum a vizita sau a număra. לְפַקֵּד înseamnă a fi comandant, a conduce o unitate sau o operațiune.",
  },
  // פקע
  {
    verbs: ["1687-lehitpakea:active", "1686-lifkoa:active"],
    en: "Both happen to the thing itself, and in the sense of bursting they overlap. לְהִתְפַּקֵּעַ is also used of bursting with laughter; לִפְקֹעַ also means to expire, as a contract does.",
    uk: "Обидва кажуть про те, що стається з самою річчю, і збігаються у значенні «лопатися». לְהִתְפַּקֵּעַ кажуть і про того, хто лопається зо сміху; לִפְקֹעַ означає ще й «втрачати чинність», як-от про договір.",
    ro: "Ambele arată ce se întâmplă cu lucrul însuși și se suprapun în sensul de a plesni. לְהִתְפַּקֵּעַ se spune și despre cineva care plesnește de râs; לִפְקֹעַ înseamnă și a expira, ca un contract.",
  },
  // פרד
  {
    verbs: ["1692-lehafrid:passive", "1691-lehipared:active"],
    en: "הֻפְרַד is the pure passive of לְהַפְרִיד: someone set the people or things apart. לְהִפָּרֵד is usually what people do themselves: they part or break up.",
  },
  // פרח
  {
    verbs: ["1698-lehafriach:active", "1697-lifroach:active"],
    en: "לִפְרֹחַ has no object: a plant blooms, or something floats in the air. לְהַפְרִיחַ causes it: to make a place bloom, or to send a kite or balloon up.",
  },
  // פרסם
  {
    verbs: ["1711-lehitparsem:active", "1710-lefarsem:passive"],
    en: "פֻּרְסַם is the passive: someone publishes or advertises it. לְהִתְפַּרְסֵם is to come out in public, and of a person it is to become famous.",
    ro: "פֻּרְסַם este pasivul: cineva publică lucrul sau îi face reclamă. לְהִתְפַּרְסֵם înseamnă a apărea în public, iar despre o persoană, a deveni celebră.",
  },
  // פרע
  {
    verbs: ["1714-lehitparea:active", "1712-lifroa:active"],
    uk: "לְהִתְפָּרֵעַ є звичайним дієсловом про того, хто шаленіє чи бешкетує. לִפְרֹעַ має таке значення лише поряд з іншими: чинити погроми, розпатлувати волосся, а передусім сплачувати борг.",
  },
  // פרפר
  {
    verbs: ["1716-lefarper:active", "1716-lefarper:passive"],
    en: "לְפַרְפֵּר is the active verb: something flutters or twitches. פֻּרְפַּר is its passive; the form exists in the grammar but is hardly ever used.",
    uk: "לְפַרְפֵּר є активним дієсловом: щось тріпоче або сіпається. פֻּרְפַּר є пасивом до нього; ця форма існує в граматиці, але майже не вживається.",
    ro: "לְפַרְפֵּר este verbul activ: ceva flutură sau se zbate. פֻּרְפַּר este pasivul lui; forma există în gramatică, dar aproape că nu se folosește.",
  },
  // פרשׁ
  {
    verbs: ["1729-lehitparesh:active", "1728-lefaresh:passive"],
    en: "פֹּרַשׁ is the passive: someone interpreted or explained the text. לְהִתְפָּרֵשׁ is to be taken in a certain way, as words or an act may be; it can also mean to spread out.",
    uk: "פֹּרַשׁ є пасивом: хтось витлумачив або пояснив текст. לְהִתְפָּרֵשׁ означає, що слова чи вчинок сприймаються певним чином; воно може означати й «простягатися».",
    ro: "פֹּרַשׁ este pasivul: cineva a interpretat sau a explicat textul. לְהִתְפָּרֵשׁ înseamnă a fi înțeles într-un anumit fel, cum se întâmplă cu o vorbă sau un gest; poate însemna și a se întinde.",
  },
  // פשׁט
  {
    verbs: ["1735-lehafshit:passive", "1734-lehipashet:active"],
    ro: "הֻפְשַׁט se spune despre o persoană pe care altcineva a dezbrăcat-o. לְהִפָּשֵׁט se spune despre haina care este scoasă sau despre pielea unui animal jupuit.",
  },
  {
    verbs: ["1736-lehitpashet:active", "1733-lifshot:active"],
    en: "They overlap in spreading out over an area. With clothes, לִפְשֹׁט is to take off a garment, while לְהִתְפַּשֵּׁט is to undress oneself. Only לִפְשֹׁט also means to raid or to reach out a hand.",
    uk: "Вони збігаються у значенні «поширюватися». Щодо одягу, לִפְשֹׁט означає зняти якусь річ, а לְהִתְפַּשֵּׁט роздягнутися самому. Лише לִפְשֹׁט означає ще й «нападати» та «простягати руку».",
    ro: "Se suprapun în sensul de a se răspândi. La haine, לִפְשֹׁט este a scoate o haină, iar לְהִתְפַּשֵּׁט este a se dezbrăca. Numai לִפְשֹׁט înseamnă și a ataca sau a întinde mâna.",
  },
  // פשׁל
  {
    verbs: ["1737-lehitfashel:active", "4341-lefashel:active"],
    en: "Both are slang for failing. לְפַשֵּׁל is to mess something up; לְהִתְפַשֵּׁל can also mean to end up embarrassed.",
    uk: "Обидва — сленгові слова про невдачу. לְפַשֵּׁל — це щось зіпсувати, схибити; לְהִתְפַשֵּׁל може означати ще й осоромитися.",
    ro: "Ambele sunt cuvinte de argou pentru un eșec. לְפַשֵּׁל înseamnă a da greș, a strica ceva; לְהִתְפַשֵּׁל poate însemna și a se face de râs.",
  },
  // פשׂק
  {
    verbs: ["5863-lifsok:active", "5864-lefasek:active"],
    en: "Of arms, legs or lips the two mean the same, to spread them apart. לִפְשֹׂק has the wider sense of extending as well; לְפַשֵּׂק does not.",
    uk: "Про руки, ноги чи губи значення однакове: розводити їх. לִפְשֹׂק має ще й ширше значення «розширювати», якого לְפַשֵּׂק не має.",
    ro: "Despre brațe, picioare sau buze, cele două înseamnă același lucru: a le depărta. לִפְשֹׂק are și sensul mai larg de a extinde, pe care לְפַשֵּׂק nu îl are.",
  },
  // פתה
  {
    verbs: ["1746-lehitpatot:active", "1745-lefatot:passive"],
    en: "פֻּתָּה is the passive of לְפַתּוֹת: someone tempts the person. לְהִתְפַּתּוֹת is the person's own part: to give in to the temptation.",
  },
  // פתח
  {
    verbs: ["1750-lehitpateach:active", "1749-lefateach:active"],
    en: "לְפַתֵּחַ is to develop something, such as a product or a skill, and it takes an object. לְהִתְפַּתֵּחַ means that a person or thing develops by itself.",
  },
  // פתל
  {
    verbs: ["1752-lehitpatel:active", "1751-lefatel:passive"],
    en: "פֻּתַּל is the passive of לְפַתֵּל: someone twisted or distorted the thing. לְהִתְפַּתֵּל describes something that winds or bends by itself, like a road or a snake.",
  },
  // צבע
  {
    verbs: ["1760-lehitzavea:active", "8507-lehitztabea:active"],
    uk: "לְהִצָּבֵעַ каже, що щось фарбують або воно набуває кольору. לְהִצְטַבֵּעַ означає фарбуватися самому, тобто наносити собі макіяж.",
  },
  // צבר
  {
    verbs: ["1763-lehitzaver:active", "1764-lehitztaber:active", "1762-litzbor:active"],
    en: "לִצְבֹּר has an object: someone accumulates things such as money or experience. With לְהִצָּבֵר and לְהִצְטַבֵּר the things pile up by themselves; these two mean the same.",
    uk: "לִצְבֹּר має додаток: хтось накопичує щось, наприклад гроші чи досвід. לְהִצָּבֵר і לְהִצְטַבֵּר означають, що щось накопичується само; між ними різниці в значенні немає.",
  },
  // צדק
  {
    verbs: ["1768-lehatzdik:active", "7684-letzadek:active"],
    en: "לְהַצְדִּיק is the usual verb: to justify an action or a person. לְצַדֵּק is literary and can also mean to acquit, to declare someone innocent.",
    uk: "לְהַצְדִּיק є звичайним дієсловом: виправдовувати вчинок або людину. לְצַדֵּק літературне й означає також визнавати когось невинним.",
    ro: "לְהַצְדִּיק este verbul obișnuit: a justifica o faptă sau o persoană. לְצַדֵּק este literar și înseamnă și a achita, a declara pe cineva nevinovat.",
  },
  // צוה
  {
    verbs: ["1776-lehitztavot:active", "1775-letzavot:passive"],
    en: "The two mean nearly the same. צֻוָּה is the pure passive of לְצַוּוֹת: someone gives the order. לְהִצְטַוּוֹת is Hitpa'el and looks at the one who receives the command.",
    uk: "Значення майже однакові. צֻוָּה є чистим пасивом до לְצַוּוֹת: хтось дає наказ. לְהִצְטַוּוֹת є Гітпаʼелем і зосереджується на тому, хто отримує наказ чи заповідь.",
    ro: "Cele două înseamnă aproape același lucru. צֻוָּה este pasivul propriu-zis al lui לְצַוּוֹת: cineva dă porunca. לְהִצְטַוּוֹת este Hitpa'el și privește spre cel care primește porunca.",
  },
  // צוח
  {
    verbs: ["1777-litzvoach:active", "6514-letzaveach:active"],
    en: "The meaning is much the same. לְצַוֵּחַ is literary; לִצְוֹחַ is not limited to that style.",
    uk: "Значення майже те саме. לְצַוֵּחַ є книжним, а לִצְוֹחַ не обмежене цим стилем.",
    ro: "Sensul este aproape același. לְצַוֵּחַ este livresc, iar לִצְוֹחַ nu se limitează la acest stil.",
  },
  // צחק
  {
    verbs: ["7085-lehitztachek:active", "1785-litzchok:active"],
    ro: "לִצְחֹק este verbul general pentru a râde. לְהִצְטַחֵק este un râs scurt și reținut, mai mult pentru sine.",
  },
  // ציר
  {
    verbs: ["1795-lehitztayer:active", "1794-letzayer:passive"],
    en: "צֻיַּר is the passive of לְצַיֵּר: someone drew or depicted it. לְהִצְטַיֵּר is about the impression made: how a person or thing comes across to others.",
    ro: "צֻיַּר este pasivul lui לְצַיֵּר: cineva a desenat sau a înfățișat lucrul. לְהִצְטַיֵּר ține de impresia creată: cum apare cineva sau ceva în ochii altora.",
  },
  // צלח
  {
    verbs: ["1799-lehatzliach:passive", "1799-lehatzliach:active", "1798-litzloach:active"],
    en: "לְהַצְלִיחַ is the everyday verb for succeeding, and הֻצְלַח is its passive form, which is rarely used. לִצְלֹחַ is to succeed in getting through something, and also to cross, for example a river.",
    uk: "לְהַצְלִיחַ — повсякденне дієслово про успіх, а הֻצְלַח — його пасивна форма, яка рідковживана. לִצְלֹחַ — успішно впоратися з чимось, а також перетнути, наприклад річку.",
    ro: "לְהַצְלִיחַ este verbul de zi cu zi pentru reușită, iar הֻצְלַח este forma lui pasivă, rar folosită. לִצְלֹחַ înseamnă a trece cu bine prin ceva, dar și a traversa, de exemplu un râu.",
  },
  // צלם
  {
    verbs: ["1803-lehitztalem:active", "1802-letzalem:passive"],
    en: "לְהִצְטַלֵּם is to have your picture taken, usually willingly, or to pose. צֻלַּם is the passive of לְצַלֵּם: someone photographed, filmed or photocopied the person or thing.",
  },
  // צלצל
  {
    verbs: ["1807-letzaltzel:active", "1807-letzaltzel:passive"],
    uk: "לְצַלְצֵל є активним: дзвонить телефон, дзвінок або людина. צֻלְצַל є пасивом до нього: у дзвін хтось дзвонить.",
  },
  // צמח
  {
    verbs: ["1812-lehatzmiach:active", "1811-litzmoach:active"],
    en: "לִצְמֹחַ has no object: a plant grows by itself. לְהַצְמִיחַ is to make something grow or to produce growth.",
  },
  // צמק
  {
    verbs: ["1815-lehitztamek:active", "8801-litzmok:active", "8802-letzamek:active", "8802-letzamek:passive"],
    en: "לְצַמֵּק has an object: to dry something out or reduce it, and צֻמַּק is its passive. לְהִצְטַמֵּק and לִצְמֹק have no object: a thing shrinks or dries up by itself; לִצְמֹק is literary.",
    uk: "לְצַמֵּק має додаток: висушувати або зменшувати щось, а צֻמַּק — його пасив. לְהִצְטַמֵּק і לִצְמֹק додатка не мають: щось усихає саме; לִצְמֹק — книжне.",
    ro: "לְצַמֵּק are un obiect: a usca sau a micșora ceva, iar צֻמַּק este pasivul lui. לְהִצְטַמֵּק și לִצְמֹק nu au obiect: ceva se micșorează sau se usucă de la sine; לִצְמֹק este livresc.",
  },
  // צנח
  {
    verbs: ["1817-lehatzniach:active", "1816-litznoach:active"],
    en: "לִצְנֹחַ is to come down oneself, for example with a parachute; לְהַצְנִיחַ is to drop someone or something by parachute.",
  },
  // צנן
  {
    verbs: ["3039-lehatzen:passive", "1818-letzanen:passive"],
    en: "The two mean the same: someone or something cools it. They are passives of different verbs: הוּצַן of the Hif'il לְהָצֵן, צֻנַּן of the Pi'el לְצַנֵּן.",
    uk: "Значення в них однакове: хтось або щось це охолоджує. Це пасиви різних дієслів: הוּצַן — до לְהָצֵן (Гіфʼіль), צֻנַּן — до לְצַנֵּן (Піʼель).",
    ro: "Cele două înseamnă același lucru: cineva sau ceva răcește lucrul. Sunt pasivele unor verbe diferite: הוּצַן al lui לְהָצֵן (Hif'il), צֻנַּן al lui לְצַנֵּן (Pi'el).",
  },
  {
    verbs: ["1819-lehitztanen:active", "3039-lehatzen:active", "1818-letzanen:active"],
    en: "לְצַנֵּן and לְהָצֵן are to make something cool, with no clear difference between them. לְהִצְטַנֵּן is to become cool oneself, and also to catch a cold.",
    uk: "לְצַנֵּן і לְהָצֵן означають робити щось прохолодним, без виразної різниці між ними. לְהִצְטַנֵּן означає самому ставати прохолодним, а також застуджуватися.",
    ro: "לְצַנֵּן și לְהָצֵן înseamnă a face ceva mai rece, fără o diferență clară între ele. לְהִצְטַנֵּן înseamnă a deveni mai rece, dar și a se îmbolnăvi de răceală.",
  },
  // צפה
  {
    verbs: ["4980-lehitzafot:active", "1828-letzapot:passive"],
    uk: "צֻפָּה є пасивом до לְצַפּוֹת: на щось чекають або щось прогнозують. לְהִצָּפוֹת насамперед означає бути видимим, коли хтось спостерігає; значення «передбачатися» в них спільне.",
  },
  // צפן
  {
    verbs: ["1831-lehatzpin:passive", "1830-lehitzafen:active"],
    en: "הֻצְפַּן is the passive of לְהַצְפִּין: someone hid or, most often today, encrypted the thing. לְהִצָּפֵן is only about being hidden, not about encryption.",
    ro: "הֻצְפַּן este pasivul lui לְהַצְפִּין: cineva a ascuns lucrul sau, cel mai des astăzi, l-a criptat. לְהִצָּפֵן înseamnă doar a fi ascuns, nu și a fi criptat.",
  },
  {
    verbs: ["1831-lehatzpin:active", "1829-litzpon:active"],
    en: "Both can mean to hide something. Today לְהַצְפִּין is mainly the verb for encrypting data; לִצְפֹּן does not have that sense here, only hiding.",
    uk: "Обидва можуть означати «ховати щось». Сьогодні לְהַצְפִּין — передусім «шифрувати дані»; לִצְפֹּן такого значення тут не має, лише «ховати».",
    ro: "Ambele pot însemna a ascunde ceva. Azi לְהַצְפִּין este mai ales verbul pentru criptarea datelor; לִצְפֹּן nu are aici acest sens, ci doar pe cel de a ascunde.",
  },
  // צפצף
  {
    verbs: ["1834-letzaftzef:active", "1834-letzaftzef:passive"],
    en: "לְצַפְצֵף is the verb you will actually meet. צֻפְצַף is its passive, and it is rarely used because chirping normally has no object.",
    uk: "На практиці вживають לְצַפְצֵף. צֻפְצַף є його пасивом і трапляється рідко, бо «цвірінькати» зазвичай не має додатка.",
    ro: "Verbul folosit în practică este לְצַפְצֵף. צֻפְצַף este pasivul lui și apare rar, fiindcă „a ciripi” nu are de obicei complement.",
  },
  // צרך
  {
    verbs: ["1841-lehitztarech:active", "1840-lehatzrich:active", "5407-lehitzarech:active"],
    en: "לְהִצְטָרֵךְ is the everyday verb: a person needs something or has to do it. לְהַצְרִיךְ is said of what makes something necessary: a job requires skill. לְהִצָּרֵךְ is to need, with ל־, and also to be consumed.",
    uk: "לְהִצְטָרֵךְ — повсякденне дієслово: людина чогось потребує або мусить щось робити. לְהַצְרִיךְ кажуть про те, що робить щось потрібним: робота вимагає вміння. לְהִצָּרֵךְ — потребувати (з ל־), а також споживатися.",
    ro: "לְהִצְטָרֵךְ este verbul de zi cu zi: cineva are nevoie de ceva sau trebuie să facă ceva. לְהַצְרִיךְ se spune despre ceea ce face un lucru necesar: munca cere pricepere. לְהִצָּרֵךְ este a avea nevoie (cu ל־), dar și a fi consumat.",
  },
  // צרצר
  {
    verbs: ["1845-letzartzer:active", "1845-letzartzer:passive"],
    uk: "צֻרְצַר є формальним пасивом до לְצַרְצֵר. Він рідковживаний, бо цвіркотіння не має додатка: цвіркун просто сюрчить. Вживайте לְצַרְצֵר.",
  },
  // קבל
  {
    verbs: ["1852-lehitkabel:active", "1850-lekabel:passive"],
    en: "לְהִתְקַבֵּל is the usual way to say that something is received or someone is accepted. קֻבַּל is the pure passive of לְקַבֵּל: it puts more weight on the one who receives or accepts.",
    uk: "לְהִתְקַבֵּל є звичним способом сказати, що щось отримано або когось прийнято. קֻבַּל є чистим пасивом до לְקַבֵּל й більше вказує на того, хто отримує чи приймає.",
    ro: "לְהִתְקַבֵּל este modul obișnuit de a spune că ceva este primit sau cineva este acceptat. קֻבַּל este pasivul propriu-zis al lui לְקַבֵּל și trimite mai mult la cel care primește sau acceptă.",
  },
  // קבץ
  {
    verbs: ["1855-lehikavetz:active", "1857-lehitkabetz:active", "1856-lekabetz:passive"],
    en: "קֻבַּץ is the pure passive: someone collected the things, for example into a book. לְהִתְקַבֵּץ is said of people who come together themselves. לְהִקָּבֵץ can be either: to be gathered or to gather.",
    uk: "קֻבַּץ є чистим пасивом: речі хтось зібрав, наприклад у книжку. לְהִתְקַבֵּץ кажуть про людей, які самі сходяться разом. לְהִקָּבֵץ можна зрозуміти в обох значеннях: когось збирають або всі збираються самі.",
    ro: "קֻבַּץ este pasivul pur: cineva a strâns lucrurile, de exemplu într-o carte. לְהִתְקַבֵּץ se spune despre oameni care se adună singuri. לְהִקָּבֵץ poate avea ambele sensuri: a fi adunat sau a se aduna.",
  },
  {
    verbs: ["1856-lekabetz:active", "7322-likbotz:active"],
    en: "The two mean the same, to gather people or things together; לְקַבֵּץ is the one used today, and לִקְבֹּץ is biblical.",
    uk: "Значення однакове — збирати людей або речі разом; сьогодні вживають לְקַבֵּץ, а לִקְבֹּץ — біблійне.",
    ro: "Cele două înseamnă același lucru, a strânge laolaltă oameni sau lucruri; azi se folosește לְקַבֵּץ, iar לִקְבֹּץ este biblic.",
  },
  // קדם
  {
    verbs: ["1864-lehakdim:active", "1862-likdom:active"],
    en: "They overlap in coming before something else. לִקְדֹּם, used with ל-, only states that order; לְהַקְדִּים also means to do something early or ahead of time.",
    uk: "Вони збігаються у значенні «передувати». לִקְדֹּם, з ל-, лише вказує на порядок; לְהַקְדִּים означає ще й зробити щось раніше або завчасно.",
    ro: "Se suprapun în sensul de a preceda. לִקְדֹּם, folosit cu ל-, arată doar ordinea; לְהַקְדִּים înseamnă și a face ceva mai devreme.",
  },
  {
    verbs: ["1865-lehitkadem:active", "1863-lekadem:active"],
    en: "לְקַדֵּם has an object: to move something or someone forward, to promote. With לְהִתְקַדֵּם a person or a thing moves forward itself.",
    ro: "לְקַדֵּם are obiect: a duce înainte sau a promova ceva ori pe cineva. La לְהִתְקַדֵּם persoana sau lucrul avansează singur.",
  },
  // קדר
  {
    verbs: ["1867-lehitkader:active", "1866-likdor:active"],
    en: "Both are to grow dark and have no object. לְהִתְקַדֵּר is typical of a sky that clouds over; לִקְדֹּר is also to become gloomy.",
    uk: "Обидва означають темніти й не мають додатка. לְהִתְקַדֵּר характерне для неба, яке затягує хмарами; לִקְדֹּר означає ще й ставати похмурим.",
    ro: "Ambele înseamnă a se întuneca și nu au complement. לְהִתְקַדֵּר este tipic pentru cerul care se acoperă de nori; לִקְדֹּר înseamnă și a deveni posomorât.",
  },
  // קדשׁ
  {
    verbs: ["1870-lehakdish:passive", "1868-lekadesh:passive"],
    ro: "הֻקְדַּשׁ este pasivul lui לְהַקְדִּישׁ: timp, o carte sau o viață este dedicată cuiva ori unui scop. קֻדַּשׁ este pasivul lui לְקַדֵּשׁ: ceva este făcut sfânt.",
  },
  // קהה
  {
    verbs: ["1872-lehakhot:active", "1871-lehitkahot:active"],
    en: "לְהַקְהוֹת is done to something: it dulls a blade or numbs a pain. לְהִתְקַהוֹת means that the blade or the feeling itself becomes dull.",
    ro: "לְהַקְהוֹת se face asupra a ceva: tocește o lamă sau amorțește o durere. לְהִתְקַהוֹת arată că lama sau simțul își pierde singur ascuțimea.",
  },
  // קהל
  {
    verbs: ["8405-lehakhil:active", "4141-lehikahel:active", "1873-lehitkahel:active"],
    en: "לְהַקְהִיל has an object: someone calls people together. לְהִקָּהֵל and לְהִתְקַהֵל have none: people gather by themselves; לְהִתְקַהֵל also suggests crowding.",
    uk: "לְהַקְהִיל має додаток: хтось скликає людей. לְהִקָּהֵל і לְהִתְקַהֵל додатка не мають: люди сходяться самі; לְהִתְקַהֵל ще й натякає на юрбу.",
    ro: "לְהַקְהִיל are un obiect: cineva îi cheamă pe oameni laolaltă. לְהִקָּהֵל și לְהִתְקַהֵל nu au obiect: oamenii se adună singuri; לְהִתְקַהֵל sugerează și îmbulzeala.",
  },
  // קום
  {
    verbs: ["1877-lehakim:passive", "1876-lakum:active"],
    en: "הוּקַם is the passive of לְהָקִים: someone built or founded it. לָקוּם is to get up, and of a state or body it means to come into being, without naming the founder.",
    ro: "הוּקַם este pasivul lui לְהָקִים: cineva a construit sau a fondat lucrul. לָקוּם înseamnă a se ridica, iar despre un stat sau o organizație, a lua ființă, fără a numi fondatorul.",
  },
  // קזז
  {
    verbs: ["5758-lehitkazez:active", "1883-lekazez:active"],
    en: "לְקַזֵּז has an object: someone deducts one amount from another. With לְהִתְקַזֵּז the amounts balance each other out; in slang it is also to settle a debt between people.",
  },
  // קטל
  {
    verbs: ["1885-liktol:active", "3137-lekatel:active"],
    en: "Both take an object and are to kill. The Pi'el verb לְקַטֵּל is archaic; לִקְטֹל is the Pa'al verb and is also to destroy.",
    uk: "Обидва мають додаток і означають убивати. לְקַטֵּל (Піʼель) архаїчне; לִקְטֹל (Пааль) означає ще й знищувати.",
    ro: "Ambele au complement și înseamnă a ucide. לְקַטֵּל (Pi'el) este arhaic; לִקְטֹל (Pa'al) înseamnă și a distruge.",
  },
  // קטן
  {
    verbs: ["1888-lehaktin:active", "1887-likton:active"],
    en: "לְהַקְטִין takes an object: someone makes a thing smaller. לִקְטֹן has no object: the thing itself becomes smaller.",
  },
  // קטר
  {
    verbs: ["5139-lehaktir:active", "1893-lekater:active"],
    en: "For burning incense the two mean the same. In everyday speech לְקַטֵּר usually has its slang sense, to complain, which לְהַקְטִיר does not have.",
    uk: "Коли йдеться про спалювання пахощів, дієслова означають те саме. У розмовній мові לְקַטֵּר зазвичай має сленгове значення «скиглити», якого לְהַקְטִיר не має.",
    ro: "Când e vorba de arderea tămâiei, cele două înseamnă același lucru. În vorbirea de zi cu zi לְקַטֵּר are de obicei sensul de argou, a se plânge, pe care לְהַקְטִיר nu îl are.",
  },
  // קים
  {
    verbs: ["1881-lehitkayem:active", "1880-lekayem:passive"],
    en: "קֻיַּם is the pure passive of לְקַיֵּם: someone kept a promise or carried something out. לְהִתְקַיֵּם says that something exists or takes place, without pointing to a doer.",
  },
  // קיץ
  {
    verbs: ["1882-lehakitz:passive", "1882-lehakitz:active"],
    en: "לְהָקִיץ is to wake up oneself. הוּקַץ is its passive, and it is rarely used because waking up in this sense has no object.",
    uk: "לְהָקִיץ означає прокидатися самому. הוּקַץ є його пасивом і трапляється рідко, бо «прокидатися» не має додатка.",
    ro: "לְהָקִיץ înseamnă a se trezi singur. הוּקַץ este pasivul lui și apare rar, fiindcă „a se trezi” nu are complement.",
  },
  // קלח
  {
    verbs: ["1896-lehitkaleach:active", "6149-lekaleach:active"],
    ro: "לְהִתְקַלֵּחַ înseamnă a face duș tu însuți. לְקַלֵּחַ are obiect: a spăla pe altcineva la duș, de exemplu un copil.",
  },
  // קלף
  {
    verbs: ["4978-lehitkalef:active", "1904-lekalef:active", "2780-liklof:active"],
    en: "לְקַלֵּף and לִקְלֹף are to peel something, such as fruit or paint, and largely mean the same. לְהִתְקַלֵּף has no object: skin or paint peels off by itself.",
    uk: "לְקַלֵּף і לִקְלֹף означають знімати шкірку чи верхній шар із чогось і здебільшого збігаються. לְהִתְקַלֵּף не має додатка: шкіра чи фарба облазить сама.",
    ro: "לְקַלֵּף și לִקְלֹף înseamnă a coji ceva sau a răzui un strat și în mare parte coincid. לְהִתְקַלֵּף nu are complement: pielea sau vopseaua se cojește singură.",
  },
  // קלקל
  {
    verbs: ["1906-lehitkalkel:active", "1905-lekalkel:passive"],
    en: "קֻלְקַל is the passive of לְקַלְקֵל: someone spoils or damages a thing. לְהִתְקַלְקֵל happens by itself: food goes bad or a machine breaks down.",
  },
  // קמל
  {
    verbs: ["1909-lehikamel:active", "7097-likmol:active"],
    en: "There is no real difference: both say that a plant withers by itself. לִקְמֹל is the usual verb.",
    uk: "Справжньої різниці немає: обидва означають, що рослина вʼяне сама. Звичайним дієсловом є לִקְמֹל.",
    ro: "Nu este o diferență reală: ambele spun că o plantă se ofilește de la sine. Verbul obișnuit este לִקְמֹל.",
  },
  // קנא
  {
    verbs: ["5842-lehitkane:active", "1912-lekane:active"],
    en: "The two mean the same and both use ב-; Hitpa'el does not make it reflexive here. לְקַנֵּא is the everyday verb.",
    uk: "Значення однакове, і обидва вживаються з ב-; Гітпаʼель тут не робить дію зворотною. Повсякденне дієслово — לְקַנֵּא.",
    ro: "Cele două înseamnă același lucru și ambele se folosesc cu ב-; Hitpa'el nu îl face aici reflexiv. Verbul de zi cu zi este לְקַנֵּא.",
  },
  // קנן
  {
    verbs: ["1918-lekanen:active", "1918-lekanen:passive"],
    ro: "Verbul folosit în practică este לְקַנֵּן. קֻנַּן este pasivul lui și apare rar, fiindcă „a face cuib” nu are în ebraică un complement direct.",
  },
  // קסם
  {
    verbs: ["1922-lehaksim:active", "1921-liksom:active"],
    en: "Both mean to charm. They are built differently: לְהַקְסִים takes a direct object with אֶת, while לִקְסֹם takes ל־ before the person who is charmed.",
    uk: "Обидва означають «чарувати», але будуються по-різному: לְהַקְסִים має прямий додаток з אֶת, а після לִקְסֹם того, кого зачаровано, вводить ל־.",
    ro: "Ambele înseamnă a fermeca, dar se construiesc diferit: לְהַקְסִים are obiect direct cu אֶת, iar după לִקְסֹם persoana fermecată este introdusă prin ל־.",
  },
  // קפא
  {
    verbs: ["1925-lehikafe:active", "1926-lehakpi:active", "1924-likpo:active"],
    en: "לְהַקְפִּיא is to freeze something, for example food. לִקְפֹּא is to freeze oneself: water or a person freezes. לְהִקָּפֵא also has no object, but it is rare.",
    uk: "לְהַקְפִּיא означає заморожувати щось, наприклад їжу. לִקְפֹּא означає замерзати: про воду чи людину. לְהִקָּפֵא теж не має додатка, але воно рідкісне.",
    ro: "לְהַקְפִּיא înseamnă a îngheța ceva, de exemplu mâncare. לִקְפֹּא se spune despre apa sau omul care îngheață. Nici לְהִקָּפֵא nu are complement, dar este rar.",
  },
  // קפל
  {
    verbs: ["1930-lehitkapel:active", "1929-lekapel:passive"],
    en: "קֻפַּל is the passive of לְקַפֵּל: someone folds a thing. לְהִתְקַפֵּל can also mean that the thing folds up by itself, like a folding chair.",
    ro: "קֻפַּל este pasivul lui לְקַפֵּל: cineva împăturește sau pliază ceva. לְהִתְקַפֵּל poate însemna și că lucrul se pliază singur, ca un scaun pliant.",
  },
  // קפץ
  {
    verbs: ["1931-likpotz:active", "5200-lekapetz:active"],
    en: "לִקְפֹּץ is the general verb for jumping, often a single jump, and can also mean to appear suddenly. לְקַפֵּץ is to hop or skip, with repeated small jumps.",
    uk: "לִקְפֹּץ є загальним дієсловом «стрибати», часто про один стрибок, і може означати раптову появу. לְקַפֵּץ означає підстрибувати, робити кілька дрібних стрибків поспіль.",
    ro: "לִקְפֹּץ este verbul general pentru a sări, adesea o singură dată, și poate însemna și a apărea brusc. לְקַפֵּץ înseamnă a țopăi, cu sărituri mici și repetate.",
  },
  // קצב
  {
    verbs: ["1933-lehaktziv:active", "3175-liktzov:active"],
    en: "Both take an object and mean the same when money, time or other resources are allotted; לִקְצֹב can also mean to budget.",
    uk: "Обидва мають додаток і збігаються, коли йдеться про виділення грошей, часу чи інших ресурсів; לִקְצֹב може означати й «закладати в бюджет».",
    ro: "Ambele au un obiect și coincid când e vorba de alocarea banilor, a timpului sau a altor resurse; לִקְצֹב poate însemna și a bugeta.",
  },
  // קצף
  {
    verbs: ["1935-lehaktzif:active", "8472-lehitkatzef:active"],
    en: "Both can describe the sea foaming. Otherwise לְהַקְצִיף acts on something or someone, to whip cream or to enrage a person, while לְהִתְקַצֵּף is to froth or become furious oneself.",
    uk: "Обидва можуть означати «пінитися». В інших значеннях לְהַקְצִיף має додаток: збивати вершки або розлючувати когось, а לְהִתְקַצֵּף означає розлючуватися самому.",
  },
  // קרא
  {
    verbs: ["1943-lehikare:active", "7958-lehitkare:active"],
    en: "For being called by a name the two mean the same, and לְהִקָּרֵא is the usual verb. Only לְהִקָּרֵא also means to be read.",
    uk: "Коли йдеться про імʼя чи назву, значення однакове, а звичайне дієслово — לְהִקָּרֵא. Лише לְהִקָּרֵא означає ще й «бути прочитаним».",
    ro: "Când este vorba de un nume, cele două înseamnă același lucru, iar verbul obișnuit este לְהִקָּרֵא. Numai לְהִקָּרֵא înseamnă și a fi citit.",
  },
  // קרב
  {
    verbs: ["1947-lehitkarev:active", "1945-likrov:active"],
    en: "The two mean the same: to come closer. לְהִתְקָרֵב is the everyday verb; לִקְרֹב sounds more formal or literary.",
    uk: "Значення однакове: ставати ближче. לְהִתְקָרֵב є повсякденним дієсловом, а לִקְרֹב звучить більш книжно.",
    ro: "Cele două înseamnă același lucru: a veni mai aproape. לְהִתְקָרֵב este verbul de zi cu zi, iar לִקְרֹב sună mai formal sau literar.",
  },
  // קרם
  {
    verbs: ["1951-lehikarem:active", "2545-likrom:active"],
    uk: "У значенні «вкриватися кіркою» обидва означають те саме. לִקְרֹם є Паалем і може означати також загоюватися, про рану; לְהִקָּרֵם є Ніфʼалем і має лише перше значення.",
    ro: "În sensul de a prinde crustă, cele două înseamnă același lucru. לִקְרֹם este Pa'al și se poate spune și despre o rană care se vindecă; לְהִקָּרֵם este Nif'al și are numai primul sens.",
  },
  // קרן
  {
    verbs: ["1952-lehakrin:active", "2458-likron:active"],
    en: "לִקְרֹן is to shine or beam, as a happy face does. לְהַקְרִין is to send something out, such as radiation or warmth, or to show a film on a screen.",
    uk: "לִקְרֹן означає сяяти, як-от про щасливе обличчя. לְהַקְרִין означає випромінювати щось, наприклад тепло, або показувати фільм на екрані.",
    ro: "לִקְרֹן înseamnă a străluci, ca un chip fericit. לְהַקְרִין înseamnă a emite ceva, de exemplu căldură, sau a proiecta un film pe ecran.",
  },
  // קרקר
  {
    verbs: ["1957-lekarker:active", "1957-lekarker:passive"],
    en: "לְקַרְקֵר is the verb in use: a frog croaks, a hen cackles. קֻרְקַר is its formal passive, and since making this sound normally has no object, it is hardly ever used.",
    uk: "Уживане дієслово — לְקַרְקֵר: жаба квакає, курка кудкудаче. קֻרְקַר — його формальний пасив; ця дія зазвичай не має додатка, тож форма майже не трапляється.",
    ro: "Verbul folosit este לְקַרְקֵר: broasca orăcăie, găina cotcodăcește. קֻרְקַר este pasivul lui formal și, cum acțiunea nu are de obicei un obiect, aproape că nu apare.",
  },
  // קרר
  {
    verbs: ["1959-lehitkarer:active", "1958-lekarer:active"],
    ro: "לְקָרֵר înseamnă a face ceva mai rece. לְהִתְקָרֵר nu are complement: a se răci de la sine sau, despre o persoană, a face o răceală.",
  },
  // קרשׁ
  {
    verbs: ["3970-lehakrish:active", "1960-lehitkaresh:active"],
    en: "לְהַקְרִישׁ has an object: something makes a liquid set. With לְהִתְקָרֵשׁ the liquid itself sets or clots, as blood does.",
  },
  // קשׁה
  {
    verbs: ["1963-lehakshot:active", "2559-lehitkashot:active"],
    en: "לְהַקְשׁוֹת is to make something hard or difficult. לְהִתְקַשּׁוֹת is to become hard, and also to find it difficult to do something.",
  },
  // קשׁח
  {
    verbs: ["1964-lehakshiach:active", "7641-lehitkasheach:active"],
    en: "לְהַקְשִׁיחַ can take an object, to make something harder or tougher, and can also mean to become hard. לְהִתְקַשֵּׁחַ never takes an object: someone or something grows harder by itself.",
    uk: "לְהַקְשִׁיחַ може мати додаток, тобто робити щось твердішим чи жорсткішим, але означає і «тверднути». לְהִתְקַשֵּׁחַ додатка не має: хтось або щось стає жорсткішим саме.",
  },
  // קשׁקשׁ
  {
    verbs: ["8752-lehitkashkesh:active", "1967-lekashkesh:active"],
    en: "In the sense of idle talk the two overlap; לְהִתְקַשְׁקֵשׁ is slang. לְקַשְׁקֵשׁ is broader and also means to scribble.",
    uk: "У значенні порожньої балаканини дієслова перетинаються; לְהִתְקַשְׁקֵשׁ є сленговим. לְקַשְׁקֵשׁ має ширше значення: це ще й «дряпати, шкрябати» на папері.",
    ro: "În sensul de vorbărie goală, cele două se suprapun; לְהִתְקַשְׁקֵשׁ este argotic. לְקַשְׁקֵשׁ are un sens mai larg și înseamnă și a mâzgăli.",
  },
  // קשׁר
  {
    verbs: ["1969-lehikasher:active", "1970-lekasher:passive"],
    en: "לְהִקָּשֵׁר is the Nif'al partner of לִקְשֹׁר, to tie: something gets tied or attached. קֻשַּׁר is the passive of לְקַשֵּׁר, to link, so it is mostly about connections and associations.",
    uk: "לְהִקָּשֵׁר — пара Ніфʼаль до לִקְשֹׁר, «привʼязувати»: щось привʼязують або прикріплюють. קֻשַּׁר — пасив до לְקַשֵּׁר, «повʼязувати», тож ідеться переважно про звʼязки.",
    ro: "לְהִקָּשֵׁר este perechea Nif'al a lui לִקְשֹׁר, „a lega”: ceva este legat sau atașat. קֻשַּׁר este pasivul lui לְקַשֵּׁר, „a pune în legătură”, deci privește mai ales conexiuni și asocieri.",
  },
  {
    verbs: ["1968-likshor:active", "1970-lekasher:active"],
    en: "לִקְשֹׁר is to tie, for example with a knot, and also to conspire. לְקַשֵּׁר is to link people, places or ideas; the two overlap in the sense of connecting.",
    uk: "לִקְשֹׁר означає звʼязувати, наприклад вузлом, а ще змовлятися. לְקַשֵּׁר означає поєднувати людей, місця чи ідеї; збігаються вони у значенні «зʼєднувати».",
    ro: "לִקְשֹׁר înseamnă a lega, de exemplu cu un nod, dar și a conspira. לְקַשֵּׁר înseamnă a pune în legătură oameni, locuri sau idei; se suprapun în sensul de a conecta.",
  },
  // ראה
  {
    verbs: ["1973-leheraot:active", "2436-leharot:active"],
    ro: "לְהַרְאוֹת are obiect: a arăta ceva cuiva. לְהֵרָאוֹת nu are: a se vedea sau a avea o anumită înfățișare, a părea.",
  },
  // ראין
  {
    verbs: ["1976-lehitrayen:active", "1975-lerayen:passive"],
    en: "לְהִתְרַאְיֵן is to give an interview: the person takes part in it. רֻאְיַן is the passive of לְרַאְיֵן: someone interviewed that person.",
    ro: "לְהִתְרַאְיֵן înseamnă a da un interviu: persoana participă activ. רֻאְיַן este pasivul lui לְרַאְיֵן: cineva a intervievat acea persoană.",
  },
  // רבה
  {
    verbs: ["2484-leharbot:active", "1978-lehitrabot:active", "1977-lirbot:active"],
    en: "לְהַרְבּוֹת takes an object: someone increases a thing or does it a lot. לְהִתְרַבּוֹת is to grow in number by itself, also of living things that breed. לִרְבּוֹת is to be many or to become more.",
    uk: "לְהַרְבּוֹת має додаток: хтось збільшує щось або робить це часто. לְהִתְרַבּוֹת означає ставати численнішим, зокрема про живі істоти, що розмножуються. לִרְבּוֹת означає бути численним або збільшуватися.",
    ro: "לְהַרְבּוֹת cere un obiect: cineva mărește ceva sau face un lucru des. לְהִתְרַבּוֹת înseamnă a crește singur ca număr, și despre viețuitoare care se reproduc. לִרְבּוֹת înseamnă a fi mulți sau a deveni mai mulți.",
  },
  // רגז
  {
    verbs: ["1983-lehargiz:passive", "1984-leheragez:active", "1985-lehitragez:active", "1982-lirgoz:active"],
    en: "הֻרְגַּז is the passive of לְהַרְגִּיז: someone or something made the person angry. The other three say that a person gets angry, and mean much the same: לְהִתְרַגֵּז is the everyday verb, while לִרְגֹּז and לְהֵרָגֵז are literary.",
    uk: "הֻרְגַּז є пасивом до לְהַרְגִּיז: людину хтось або щось розсердило. Решта три означають, що людина сердиться, і майже не різняться: לְהִתְרַגֵּז є повсякденним, а לִרְגֹּז і לְהֵרָגֵז книжними.",
    ro: "הֻרְגַּז este pasivul lui לְהַרְגִּיז: cineva sau ceva a înfuriat persoana. Celelalte trei spun că omul se enervează și înseamnă aproape același lucru: לְהִתְרַגֵּז este cel de zi cu zi, iar לִרְגֹּז și לְהֵרָגֵז sunt livrești.",
  },
  // רגשׁ
  {
    verbs: ["1992-leheragesh:active", "1995-lehitragesh:active", "1994-leragesh:passive"],
    en: "לְהִתְרַגֵּשׁ is the everyday verb for getting excited. לְהֵרָגֵשׁ is close to it but leans towards agitation. רֻגַּשׁ is the passive of לְרַגֵּשׁ: something moved or touched the person.",
    uk: "לְהִתְרַגֵּשׁ — повсякденне дієслово для «хвилюватися». לְהֵרָגֵשׁ близьке до нього, але радше про збудження. רֻגַּשׁ — пасив до לְרַגֵּשׁ: щось зворушило людину.",
    ro: "לְהִתְרַגֵּשׁ este verbul de zi cu zi pentru a se emoționa. לְהֵרָגֵשׁ este apropiat, dar înclină spre agitație. רֻגַּשׁ este pasivul lui לְרַגֵּשׁ: ceva a mișcat persoana.",
  },
  // רדם
  {
    verbs: ["1997-lehardim:active", "1996-leheradem:active"],
    ro: "לְהַרְדִּים înseamnă a adormi pe altcineva, inclusiv cu anestezie; לְהֵרָדֵם înseamnă a adormi tu însuți.",
  },
  // רוה
  {
    verbs: ["2002-leharvot:passive", "7749-leravot:passive"],
    en: "Both can be said of thirst that is quenched. הֻרְוָה is the passive of לְהַרְווֹת. רֻוָּה is the passive of לְרַוּוֹת and covers more: also to be watered or soaked, like soil.",
    uk: "Обидва можна вжити про втамовану спрагу. הֻרְוָה — пасив до לְהַרְווֹת. רֻוָּה — пасив до לְרַוּוֹת і має ширше значення: ще й бути политим чи насиченим, як ґрунт.",
    ro: "Ambele se pot spune despre setea potolită. הֻרְוָה este pasivul lui לְהַרְווֹת. רֻוָּה este pasivul lui לְרַוּוֹת și acoperă mai mult: și a fi udat sau saturat, ca pământul.",
  },
  // רום
  {
    verbs: ["2414-leharim:passive", "2007-leromem:passive"],
    en: "Both are passives. הוּרַם belongs to לְהָרִים, to lift: someone picked it up. רוֹמַם belongs to לְרוֹמֵם and is more often figurative: to be exalted or uplifted.",
    uk: "Обидва є пасивами. הוּרַם походить від לְהָרִים (піднімати): хтось це підняв. רוֹמַם походить від לְרוֹמֵם і частіше має переносне значення: бути звеличеним або натхненним.",
    ro: "Ambele sunt pasive. הוּרַם ține de לְהָרִים (a ridica): cineva a ridicat lucrul respectiv. רוֹמַם ține de לְרוֹמֵם și are mai des sens figurat: a fi preamărit sau însuflețit.",
  },
  {
    verbs: ["2414-leharim:active", "2007-leromem:active"],
    en: "לְהָרִים is the everyday verb for lifting something, like a hand or a box. לְרוֹמֵם is more literary and mostly figurative: to raise someone's spirits or to exalt.",
    uk: "לְהָרִים є повсякденним дієсловом: піднімати щось, наприклад руку чи коробку. לְרוֹמֵם є більш книжним і здебільшого переносним: підносити дух або звеличувати.",
    ro: "לְהָרִים este verbul de zi cu zi: a ridica ceva, de exemplu mâna sau o cutie. לְרוֹמֵם este mai literar și mai ales figurat: a înălța spiritul sau a preamări.",
  },
  // רוץ
  {
    verbs: ["2010-leharitz:active", "11-larutz:active"],
    en: "לָרוּץ is to run oneself. לְהָרִיץ is to make someone else run, or to run a program on a computer.",
  },
  // רחב
  {
    verbs: ["2017-leharchiv:active", "2018-lehitrachev:active", "2016-lirchov:active"],
    en: "לְהַרְחִיב has an object: you widen something. לְהִתְרַחֵב has none: the thing itself becomes wider. לִרְחֹב can mean that too, but also simply to be wide.",
    uk: "לְהַרְחִיב має додаток: розширювати щось. לְהִתְרַחֵב додатка не має: щось ширшає саме. לִרְחֹב може означати те саме, але також просто бути широким.",
    ro: "לְהַרְחִיב are un obiect: lărgești ceva. לְהִתְרַחֵב nu are: lucrul însuși se lărgește. לִרְחֹב poate însemna și el asta, dar și pur și simplu a fi larg.",
  },
  // רחם
  {
    verbs: ["4888-lehitrachem:active", "2019-lerachem:active"],
    en: "The two mean the same, and both are used with על. לְרַחֵם is the everyday verb; לְהִתְרַחֵם is rare.",
  },
  // רחף
  {
    verbs: ["2020-lerachef:active", "2020-lerachef:passive"],
    en: "לְרַחֵף is the verb to use: something hovers in the air. רֻחַף is its passive form, but hovering has no object, so it is rarely used.",
    uk: "Уживають לְרַחֵף: щось ширяє в повітрі. רֻחַף — його пасивна форма, але це дієслово не має додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְרַחֵף: ceva plutește în aer. רֻחַף este forma lui pasivă, dar verbul nu are obiect, așa că forma este rar folosită.",
  },
  // רחק
  {
    verbs: ["2025-leharchik:passive", "6927-lerachek:passive"],
    en: "Both are passives with nearly the same meaning: הֻרְחַק belongs to לְהַרְחִיק, רֻחַק to לְרַחֵק. הֻרְחַק also covers being banished or kept away.",
    uk: "Обидва є пасивами з майже однаковим значенням: הֻרְחַק від לְהַרְחִיק, רֻחַק від לְרַחֵק. הֻרְחַק означає також бути вигнаним або утримуваним на відстані.",
    ro: "Ambele sunt pasive cu sens aproape identic: הֻרְחַק ține de לְהַרְחִיק, רֻחַק de לְרַחֵק. הֻרְחַק înseamnă și a fi alungat sau ținut la distanță.",
  },
  {
    verbs: ["2025-leharchik:active", "2024-lehitrachek:active", "6927-lerachek:active"],
    en: "לְהַרְחִיק and לְרַחֵק take an object: someone moves a thing or a person away. They mean nearly the same, and לְהַרְחִיק is the usual one. לְהִתְרַחֵק has no object: one moves away oneself.",
    uk: "לְהַרְחִיק і לְרַחֵק мають додаток: хтось віддаляє щось або когось. Значення майже однакові, але звичнішим є לְהַרְחִיק. לְהִתְרַחֵק додатка не має: хтось віддаляється сам.",
    ro: "לְהַרְחִיק și לְרַחֵק cer un obiect: cineva îndepărtează un lucru sau o persoană. Înseamnă aproape același lucru, dar לְהַרְחִיק este cel obișnuit. לְהִתְרַחֵק nu are obiect: cineva se îndepărtează singur.",
  },
  // רטב
  {
    verbs: ["2029-leheratev:active", "2031-lehitratev:active"],
    uk: "Різниця невелика: обидва означають, що хтось або щось намокає. לְהֵרָטֵב може означати й сам стан, «бути мокрим».",
    ro: "Diferența este mică: ambele spun că cineva sau ceva se udă. לְהֵרָטֵב poate exprima și starea de a fi ud.",
  },
  // רטט
  {
    verbs: ["2032-lirtot:active", "2788-leratet:active"],
    en: "The two mean the same, and neither needs an object: someone or something trembles. לְרַטֵּט is the literary one.",
    uk: "Значення однакове, і жодне не потребує додатка: хтось або щось тремтить. לְרַטֵּט — книжне.",
    ro: "Cele două înseamnă același lucru și niciunul nu cere un obiect: cineva sau ceva tremură. לְרַטֵּט este cel livresc.",
  },
  // ריר
  {
    verbs: ["2787-larir:active", "6508-lerayer:active"],
    en: "The two mean the same; לָרִיר is literary, לְרַיֵּר is not limited in that way.",
    uk: "Значення те саме; לָרִיר книжне, а לְרַיֵּר нейтральне.",
    ro: "Cele două înseamnă același lucru; לָרִיר este literar, iar לְרַיֵּר este neutru.",
  },
  // רישׁ
  {
    verbs: ["2039-lehitroshesh:active", "2038-leroshesh:active"],
    ro: "לְרוֹשֵׁשׁ are obiect: cineva sau ceva aduce pe altcineva la sărăcie. La לְהִתְרוֹשֵׁשׁ persoana însăși devine săracă.",
  },
  // רמז
  {
    verbs: ["2052-leheramez:active", "2547-leramez:passive"],
    en: "There is no clear difference in meaning; they go with different active verbs. לְהֵרָמֵז serves as the passive of לִרְמֹז, and רֻמַּז is the passive of לְרַמֵּז.",
    uk: "Виразної різниці у значенні немає, але активні дієслова в них різні. לְהֵרָמֵז слугує пасивом до לִרְמֹז, а רֻמַּז є пасивом до לְרַמֵּז.",
    ro: "Nu există o diferență clară de sens, dar verbele active sunt diferite. לְהֵרָמֵז servește drept pasiv pentru לִרְמֹז, iar רֻמַּז este pasivul lui לְרַמֵּז.",
  },
  {
    verbs: ["2051-lirmoz:active", "2547-leramez:active"],
    en: "In the sense of hinting the two mean the same. לִרְמֹז is the usual verb, and it can also mean to indicate something.",
    uk: "У значенні «натякати» обидва означають те саме. לִרְמֹז є звичним дієсловом і може означати також «вказувати на щось».",
    ro: "În sensul de a face aluzie, cele două înseamnă același lucru. לִרְמֹז este verbul obișnuit și poate însemna și a indica ceva.",
  },
  // רנן
  {
    verbs: ["8754-leharnin:active", "2056-lehitronen:active", "8939-laron:active", "2438-leranen:active"],
    en: "לָרֹן and לְרַנֵּן are both literary and mean the same: to sing for joy. לְהִתְרוֹנֵן is only to rejoice. לְהַרְנִין is usually to make someone else happy; in the Bible it can also mean to sing.",
    uk: "לָרֹן і לְרַנֵּן обидва книжні й означають те саме: співати з радості. לְהִתְרוֹנֵן означає лише «радіти». לְהַרְנִין зазвичай означає тішити когось іншого, а в Біблії може означати й «співати».",
    ro: "לָרֹן și לְרַנֵּן sunt ambele livrești și înseamnă același lucru: a cânta de bucurie. לְהִתְרוֹנֵן înseamnă doar a se bucura. לְהַרְנִין înseamnă de obicei a bucura pe altcineva, iar în Biblie poate însemna și a cânta.",
  },
  // רסק
  {
    verbs: ["2060-lehitrasek:active", "2059-lerasek:passive"],
    en: "רֻסַּק is the pure passive of לְרַסֵּק: someone mashed or crushed it. לְהִתְרַסֵּק is to crash or smash to pieces, with no doer in view; it is the verb for a plane crash.",
  },
  // רעד
  {
    verbs: ["6132-leheraed:active", "2063-lirod:active"],
    en: "No real difference in meaning: both describe a body or thing shaking, with no object. לִרְעֹד is the everyday verb.",
    uk: "Суттєвої різниці у значенні немає: לִרְעֹד і לְהֵרָעֵד означають тремтіти, без додатка. Повсякденне дієслово לִרְעֹד.",
    ro: "Nu există o diferență reală de sens: לִרְעֹד și לְהֵרָעֵד înseamnă a tremura, fără complement. Verbul obișnuit este לִרְעֹד.",
  },
  // רעם
  {
    verbs: ["2068-leharim:active", "2067-lirom:active"],
    en: "Both can mean to thunder. לִרְעֹם has only this sense; לְהַרְעִים is also to roar, for example with one's voice, and in literary Hebrew to anger someone.",
    uk: "Обидва можуть означати «гриміти». לִרְעֹם має лише це значення; לְהַרְעִים — це ще й ревіти, а в літературній мові гнівити когось.",
    ro: "Ambele pot însemna a tuna. לִרְעֹם are doar acest sens; לְהַרְעִים înseamnă și a vui, iar în limba literară și a mânia pe cineva.",
  },
  // רעשׁ
  {
    verbs: ["2077-leharish:active", "2075-lirosh:active"],
    en: "לְהַרְעִישׁ and לִרְעֹשׁ mean the same here, and neither needs an object. לְהַרְעִישׁ is the everyday verb for being noisy.",
    uk: "Тут לְהַרְעִישׁ і לִרְעֹשׁ означають те саме, і жодне не потребує додатка. לְהַרְעִישׁ є повсякденним дієсловом про того, хто галасує.",
    ro: "Aici לְהַרְעִישׁ și לִרְעֹשׁ înseamnă același lucru și niciunul nu cere complement. לְהַרְעִישׁ este verbul de zi cu zi pentru cineva care face gălăgie.",
  },
  // רפא
  {
    verbs: ["2080-leherafe:active", "2081-lehitrape:active", "2079-lerape:passive"],
    en: "רֻפָּא is the passive of לְרַפֵּא: someone cures the patient. לְהֵרָפֵא is to become healthy again, also of a wound that heals. לְהִתְרַפֵּא is close to it and presents recovery as a gradual process.",
    uk: "רֻפָּא є пасивом до לְרַפֵּא: хтось виліковує хворого. לְהֵרָפֵא означає знову ставати здоровим, також про рану, що гоїться. לְהִתְרַפֵּא близьке до нього й подає одужання як поступовий процес.",
    ro: "רֻפָּא este pasivul lui לְרַפֵּא: cineva îl vindecă pe bolnav. לְהֵרָפֵא înseamnă a redeveni sănătos, și despre o rană care se vindecă. לְהִתְרַפֵּא este apropiat și arată însănătoșirea ca pe un proces treptat.",
  },
  {
    verbs: ["2078-lirpo:active", "2079-lerape:active"],
    en: "The two mean the same, and both take an object. לְרַפֵּא is the everyday verb; לִרְפֹּא is literary.",
    uk: "Обидва дієслова означають те саме і потребують додатка. לְרַפֵּא є повсякденним, לִרְפֹּא книжним.",
    ro: "Cele două înseamnă același lucru și cer un obiect. לְרַפֵּא este verbul de zi cu zi; לִרְפֹּא este livresc.",
  },
  // רפה
  {
    verbs: ["8701-lehitrapot:active", "2083-lirpot:active", "2084-lerapot:active"],
    en: "לְרַפּוֹת has an object: you loosen or relax something. לְהִתְרַפּוֹת has none: you yourself go limp or slack. לִרְפּוֹת, a literary verb, is to grow weak.",
    ro: "לְרַפּוֹת are un obiect: slăbești sau relaxezi ceva. לִרְפּוֹת, verb livresc, nu are obiect: cineva sau ceva își pierde puterea. לְהִתְרַפּוֹת înseamnă a se relaxa, a se moleși.",
  },
  // רפט
  {
    verbs: ["5632-lehitrapet:active", "5631-lerapet:active"],
    en: "לְרַפֵּט is to wear something out or make it ragged; לְהִתְרַפֵּט is what the thing does: it becomes worn.",
  },
  // רקב
  {
    verbs: ["2095-leherakev:active", "4943-leharkiv:active", "2094-lirkov:active"],
    en: "All three say that something rots by itself, and there is no real difference in meaning. They belong to different binyanim: לְהֵרָקֵב is Nif'al, לְהַרְקִיב is Hif'il, and לִרְקֹב is Pa'al and marked as rare.",
    uk: "Усі три означають, що щось гниє само, і справжньої різниці в значенні немає. Різняться біньяни: לְהֵרָקֵב — Ніфʼаль, לְהַרְקִיב — Гіфʼіль, а לִרְקֹב — Пааль, позначене як рідкісне.",
    ro: "Toate trei spun că ceva putrezește de la sine și nu există o diferență reală de sens. Diferă binyanul: לְהֵרָקֵב este Nif'al, לְהַרְקִיב este Hif'il, iar לִרְקֹב este Pa'al, marcat ca rar.",
  },
  // רקד
  {
    verbs: ["2096-leraked:active", "2096-leraked:passive"],
    uk: "רֻקַּד є формальним пасивом до לְרַקֵּד. Він рідковживаний, бо це дієслово зазвичай не має додатка: людина просто танцює. Вживайте לְרַקֵּד.",
  },
  // רקע
  {
    verbs: ["2100-leharkia:passive", "2100-leharkia:active"],
    en: "לְהַרְקִיעַ is the active verb: something rises high into the sky. הֻרְקַע is its passive; the form exists in the grammar but is hardly ever used.",
    uk: "לְהַרְקִיעַ є активним дієсловом: щось здіймається високо в небо. הֻרְקַע є пасивом до нього; ця форма існує в граматиці, але майже не вживається.",
    ro: "לְהַרְקִיעַ este verbul activ: ceva se ridică sus spre cer. הֻרְקַע este pasivul lui; forma există în gramatică, dar aproape că nu se folosește.",
  },
  // רשׁם
  {
    verbs: ["2106-leharshim:passive", "2105-lehitrashem:active"],
    en: "הֻרְשַׁם is the passive of לְהַרְשִׁים: someone or something impressed the person. לְהִתְרַשֵּׁם is the usual verb, and it looks at the person who forms the impression.",
    ro: "הֻרְשַׁם este pasivul lui לְהַרְשִׁים: cineva sau ceva a impresionat persoana. לְהִתְרַשֵּׁם este verbul obișnuit și privește omul care își formează impresia.",
  },
  // רשׁרשׁ
  {
    verbs: ["2108-lerashresh:active", "2108-lerashresh:passive"],
    uk: "Уживане дієслово — לְרַשְׁרֵשׁ: щось шелестить або хтось шарудить чимось. רֻשְׁרַשׁ — його формальний пасив, який майже не трапляється.",
  },
  // רשׁשׁ
  {
    verbs: ["2109-leroshesh:active", "2791-leroshesh:active"],
    en: "This is the same verb, לְרוֹשֵׁשׁ, listed twice. Its modern sense is to make someone poor; in the Bible it also meant to ruin or destroy.",
    uk: "Це те саме дієслово לְרוֹשֵׁשׁ, подане двічі. Сучасне значення: доводити когось до бідності; у Біблії воно означало ще й руйнувати, знищувати.",
    ro: "Este același verb, לְרוֹשֵׁשׁ, trecut de două ori. Sensul modern este a sărăci pe cineva; în Biblie însemna și a ruina, a distruge.",
  },
  {
    verbs: ["2109-leroshesh:passive", "2791-leroshesh:passive"],
    en: "These are two entries with the same form, רוֹשַׁשׁ (Pu'al). In one the sense is to be made poor; the other is biblical and also means to be ruined.",
    uk: "Це два записи з однаковою формою רוֹשַׁשׁ (Пуʼаль). В одному значення — «бути доведеним до бідності»; другий біблійний і означає ще й «бути зруйнованим».",
    ro: "Sunt două intrări cu aceeași formă, רוֹשַׁשׁ (Pu'al). Într-una sensul este „a fi adus la sărăcie”; cealaltă este biblică și înseamnă și „a fi ruinat”.",
  },
  // רתח
  {
    verbs: ["2111-lehartiach:active", "2110-lirtoach:active"],
    en: "לְהַרְתִּיחַ is what a person does: to boil water, to bring it to the boil. לִרְתֹּחַ is what the water does: it boils.",
    ro: "לְהַרְתִּיחַ este ce face omul: a fierbe apa, a o aduce la fierbere. לִרְתֹּחַ este ce face apa: fierbe, clocotește.",
  },
  // שׁאל
  {
    verbs: ["2122-lehashil:passive", "2121-lehishael:active"],
    uk: "Тут ідеться про дві сторони позики. הֻשְׁאַל є пасивом до לְהַשְׁאִיל: власник дає річ комусь. לְהִשָּׁאֵל каже, що річ хтось бере в позику, а ще означає «бути запитаним».",
  },
  {
    verbs: ["2122-lehashil:active", "39-lishol:active"],
    uk: "Напрямок протилежний: לְהַשְׁאִיל означає давати щось у позику, а לִשְׁאֹל означає брати в когось. לִשְׁאֹל також означає «запитувати».",
  },
  // שׁבח
  {
    verbs: ["2129-lehishtabeach:active", "2128-leshabeach:passive"],
    en: "שֻׁבַּח is the pure passive of לְשַׁבֵּחַ: someone praised the person or thing. לְהִשְׁתַּבֵּחַ can also mean to be praised, but it is mainly to praise oneself, to boast.",
    uk: "שֻׁבַּח — чистий пасив до לְשַׁבֵּחַ: хтось когось або щось похвалив. לְהִשְׁתַּבֵּחַ теж може означати «бути похваленим», але передусім — хвалити себе, вихвалятися.",
    ro: "שֻׁבַּח este pasivul pur al lui לְשַׁבֵּחַ: cineva a lăudat persoana sau lucrul. לְהִשְׁתַּבֵּחַ poate însemna și el a fi lăudat, dar mai ales a se lăuda pe sine.",
  },
  // שׁבר
  {
    verbs: ["2135-lishbor:active", "2426-leshaber:active"],
    en: "Both take an object. לִשְׁבֹּר is the everyday verb for breaking something; לְשַׁבֵּר is more intensive, to smash it to pieces.",
    uk: "Обидва мають додаток. לִשְׁבֹּר є повсякденним дієсловом для «ламати, розбивати»; לְשַׁבֵּר сильніше: розтрощити на шматки.",
    ro: "Ambele cer complement direct. לִשְׁבֹּר este verbul obișnuit pentru a sparge ceva; לְשַׁבֵּר este mai intens, a face bucăți.",
  },
  // שׁבשׁ
  {
    verbs: ["2138-lehishtabesh:active", "2137-leshabesh:passive"],
    en: "שֻׁבַּשׁ is the passive: someone or something disrupts a plan or distorts a text. With לְהִשְׁתַּבֵּשׁ things simply go wrong or get mixed up.",
    ro: "שֻׁבַּשׁ este pasivul: cineva sau ceva perturbă un plan ori denaturează un text. La לְהִשְׁתַּבֵּשׁ lucrurile pur și simplu se dereglează sau se încurcă.",
  },
  // שׁבת
  {
    verbs: ["2560-lehashbit:active", "2139-lishbot:active"],
    en: "לִשְׁבֹּת is what workers do: they stop working or go on strike. לְהַשְׁבִּית is to bring a workplace or service to a stop, so it has an object.",
  },
  // שׁדל
  {
    verbs: ["2149-lehishtadel:active", "2148-leshadel:active"],
    en: "לְהִשְׁתַּדֵּל is to make an effort oneself, also to use one's influence for a cause. לְשַׁדֵּל takes an object: to talk another person into doing something, or to seduce them.",
    uk: "לְהִשְׁתַּדֵּל означає старатися самому, зокрема використовувати свій вплив заради якоїсь справи. לְשַׁדֵּל має додаток: умовляти іншу людину щось зробити або спокушати її.",
    ro: "לְהִשְׁתַּדֵּל înseamnă a te strădui tu însuți, dar și a-ți folosi influența pentru o cauză. לְשַׁדֵּל cere un obiect: a convinge pe altcineva să facă ceva sau a-l seduce.",
  },
  // שׁהה
  {
    verbs: ["2152-lehashhot:passive", "2152-lehashhot:active", "2153-lehishtahot:active"],
    en: "לְהַשְׁהוֹת is to hold something back or put it off. הֻשְׁהָה is its passive: someone delayed the thing. לְהִשְׁתַּהוֹת is to linger or be late oneself.",
    ro: "לְהַשְׁהוֹת înseamnă a amâna sau a reține ceva. הֻשְׁהָה este pasivul lui: cineva a amânat lucrul. לְהִשְׁתַּהוֹת înseamnă a zăbovi sau a întârzia tu însuți.",
  },
  // שׁוב
  {
    verbs: ["2155-lehashiv:active", "2154-lashuv:active"],
    en: "לָשׁוּב has no object: you yourself go or come back. לְהָשִׁיב has one: you give something back, or give an answer.",
  },
  // שׁוט
  {
    verbs: ["5429-lehashit:active", "2475-lashut:active"],
    en: "לָשׁוּט is to move on the water oneself; לְהָשִׁיט is to make something float, or to carry people or goods by water.",
  },
  {
    verbs: ["2159-leshotet:active", "2159-leshotet:passive"],
    en: "לְשׁוֹטֵט is the verb to use: someone wanders around. שׁוֹטַט is its passive form, but wandering has no object, so it is rarely used.",
    uk: "Уживають לְשׁוֹטֵט: хтось блукає. שׁוֹטַט — його пасивна форма, але це дієслово не має додатка, тож вона рідковживана.",
    ro: "Verbul folosit este לְשׁוֹטֵט: cineva hoinărește. שׁוֹטַט este forma lui pasivă, dar verbul nu are obiect, așa că forma este rar folosită.",
  },
  // שׁזף
  {
    verbs: ["2162-lehishtazef:active", "5237-lishzof:active"],
    en: "לְהִשְׁתַּזֵּף is to tan yourself, to sunbathe. לִשְׁזֹף is what the sun does to the skin: it tans it. With עיניים (eyes) it is also to gaze at something.",
  },
  // שׁחרר
  {
    verbs: ["2177-lehishtachrer:active", "2176-leshachrer:passive"],
    en: "שֻׁחְרַר is the passive of לְשַׁחְרֵר: someone sets the person free. לְהִשְׁתַּחְרֵר is to become free, whether one is let go or gets free by oneself.",
  },
  // שׁחת
  {
    verbs: ["2179-lehashchit:active", "4119-leshachet:active"],
    en: "Both take an object, and the meanings overlap. לְהַשְׁחִית is the usual verb today, also for damaging property.",
    uk: "Обидва потребують додатка, і їхні значення перетинаються. Сьогодні зазвичай кажуть לְהַשְׁחִית, також про псування майна.",
    ro: "Ambele cer un obiect, iar sensurile se suprapun. Verbul obișnuit astăzi este לְהַשְׁחִית, folosit și pentru deteriorarea bunurilor.",
  },
  // שׁטח
  {
    verbs: ["8197-lehashtiach:active", "2182-lishtoach:active"],
    uk: "לִשְׁטֹחַ — розстеляти або розкладати щось, а в книжній мові й викладати думки. לְהַשְׁטִיחַ — передусім робити пласким; «розстеляти» в нього книжне.",
    ro: "לִשְׁטֹחַ înseamnă a întinde ceva pe o suprafață și, livresc, a expune idei. לְהַשְׁטִיחַ înseamnă mai ales a aplatiza; sensul „a întinde” este la el livresc.",
  },
  // שׁכב
  {
    verbs: ["7175-lehishachev:active", "10-lishkav:active"],
    en: "לִשְׁכַּב is the everyday verb, both for lying and for lying down. לְהִשָּׁכֵב is only the act of lying down.",
    uk: "לִשְׁכַּב є повсякденним дієсловом і для «лежати», і для «лягати». לְהִשָּׁכֵב означає лише саму дію: лягти.",
    ro: "לִשְׁכַּב este verbul obișnuit, atât pentru a sta întins, cât și pentru a se culca. לְהִשָּׁכֵב este doar acțiunea de a se întinde.",
  },
  // שׁכח
  {
    verbs: ["2194-lehashkiach:passive", "2193-lehishacheach:active", "2195-lehishtakeach:active"],
    en: "לְהִשָּׁכֵחַ is the ordinary way to say that something is forgotten. לְהִשְׁתַּכֵּחַ is close to it: something slips from memory over time. הֻשְׁכַּח is the passive of לְהַשְׁכִּיחַ: someone or something causes it to be forgotten.",
    uk: "לְהִשָּׁכֵחַ — звичайний спосіб сказати, що щось забувається. לְהִשְׁתַּכֵּחַ близьке до нього: щось із часом стирається з памʼяті. הֻשְׁכַּח — пасив до לְהַשְׁכִּיחַ: хтось або щось спричиняє забуття.",
    ro: "לְהִשָּׁכֵחַ este modul obișnuit de a spune că ceva este uitat. לְהִשְׁתַּכֵּחַ este apropiat: ceva se șterge din memorie cu timpul. הֻשְׁכַּח este pasivul lui לְהַשְׁכִּיחַ: cineva sau ceva face ca lucrul să fie uitat.",
  },
  // שׁכן
  {
    verbs: ["2203-lehashkin:passive", "5483-leshaken:passive"],
    en: "Both are passives. שֻׁכַּן belongs to לְשַׁכֵּן: someone was given housing. הֻשְׁכַּן belongs to לְהַשְׁכִּין and is also said of peace or order being established.",
    uk: "Обидва є пасивами. שֻׁכַּן походить від לְשַׁכֵּן: комусь надали житло. הֻשְׁכַּן походить від לְהַשְׁכִּין, і так кажуть також про встановлений мир чи порядок.",
    ro: "Ambele sunt pasive. שֻׁכַּן ține de לְשַׁכֵּן: cineva a primit locuință. הֻשְׁכַּן ține de לְהַשְׁכִּין și se spune și despre pacea sau ordinea care a fost instaurată.",
  },
  {
    verbs: ["2204-lehishtaken:active", "2202-lishkon:active"],
    en: "לְהִשְׁתַּכֵּן is to move in and settle in a place. לִשְׁכֹּן is to be there already, to dwell; it is more literary and is also said of where a building or a town stands.",
    uk: "לְהִשְׁתַּכֵּן означає оселятися, влаштовуватися десь. לִשְׁכֹּן означає вже перебувати там, мешкати; воно більш книжне, і так кажуть також про розташування будинку чи міста.",
    ro: "לְהִשְׁתַּכֵּן înseamnă a se muta și a se stabili undeva. לִשְׁכֹּן înseamnă a se afla deja acolo, a locui; este mai literar și se spune și despre locul unde se află o clădire sau un oraș.",
  },
  // שׁכשׁך
  {
    verbs: ["1571-lehishtachshech:active", "1495-leshachshech:active", "5119-leshachshech:active", "1495-leshachshech:passive"],
    en: "לְשַׁכְשֵׁךְ is to dangle something in water, such as your feet, or to paddle; its two entries are spelled the same and mean the same. שֻׁכְשַׁךְ is its passive: something is swished in water. לְהִשְׁתַּכְשֵׁךְ is only to paddle or wade oneself, with no object.",
    uk: "לְשַׁכְשֵׁךְ означає бовтати чимось у воді, наприклад ногами, або хлюпатися; два його записи однакові за написанням і значенням. שֻׁכְשַׁךְ є його пасивом: чимось бовтають у воді. לְהִשְׁתַּכְשֵׁךְ означає лише хлюпатися самому, без додатка.",
    ro: "לְשַׁכְשֵׁךְ înseamnă a bălăngăni ceva în apă, de exemplu picioarele, sau a se bălăci; cele două intrări se scriu la fel și au același sens. שֻׁכְשַׁךְ este pasivul lui: ceva este agitat în apă. לְהִשְׁתַּכְשֵׁךְ înseamnă doar a se bălăci, fără obiect.",
  },
  // שׁלהב
  {
    verbs: ["2219-lehishtalhev:active", "2218-leshalhev:passive"],
    en: "שֻׁלְהַב is the pure passive of לְשַׁלְהֵב: someone or something fired up the person or the feeling. לְהִשְׁתַּלְהֵב is to flare up, with no doer in view.",
  },
  // שׁלם
  {
    verbs: ["2231-lehashlim:passive", "4548-lehishalem:active", "2798-lishlom:active"],
    en: "הֻשְׁלַם is the passive of לְהַשְׁלִים: someone completed it. לְהִשָּׁלֵם is to reach completion, without naming who did it. לִשְׁלֹם says the same in archaic language.",
    uk: "הֻשְׁלַם є пасивом до לְהַשְׁלִים: хтось це завершив. לְהִשָּׁלֵם означає дійти до завершення, без згадки про виконавця. לִשְׁלֹם каже те саме, але воно архаїчне.",
    ro: "הֻשְׁלַם este pasivul lui לְהַשְׁלִים: cineva a terminat lucrul. לְהִשָּׁלֵם înseamnă a ajunge la capăt, fără a numi autorul. לִשְׁלֹם spune același lucru, dar este arhaic.",
  },
  {
    verbs: ["2233-lehishtalem:active", "2232-leshalem:passive"],
    en: "For money that is paid, שֻׁלַּם is the ordinary passive and לְהִשְׁתַּלֵּם is formal. In everyday Hebrew לְהִשְׁתַּלֵּם mostly means to be worthwhile, and also to improve one's skills.",
    uk: "Про сплачені гроші звичайно кажуть שֻׁלַּם, а לְהִשְׁתַּלֵּם у цьому значенні офіційне. У повсякденній мові לְהִשְׁתַּלֵּם — це здебільшого «бути вигідним», а також «удосконалюватися».",
    ro: "Despre bani plătiți, שֻׁלַּם este pasivul obișnuit, iar לְהִשְׁתַּלֵּם este formal. În limba de zi cu zi לְהִשְׁתַּלֵּם înseamnă mai ales a merita, dar și a se perfecționa.",
  },
  // שׁלשׁל
  {
    verbs: ["2238-lehishtalshel:active", "2237-leshalshel:active"],
    ro: "לְשַׁלְשֵׁל înseamnă a coborî ceva cu o frânghie sau a-l lăsa să cadă printr-o fantă; cere complement. לְהִשְׁתַּלְשֵׁל înseamnă a coborî tu însuți pe o frânghie sau a atârna.",
  },
  // שׁמד
  {
    verbs: ["2240-lehashmid:passive", "2239-lehishamed:active"],
    uk: "Значення майже однакові. הֻשְׁמַד є чистим пасивом до לְהַשְׁמִיד: хтось знищує. לְהִשָּׁמֵד є Ніфʼалем і каже про саме знищення, менше вказуючи на того, хто його спричинив.",
  },
  // שׁמם
  {
    verbs: ["2606-lehashem:passive", "2607-lehishom:active", "5529-lashom:active"],
    uk: "הוּשַׁם є пасивом до Гіфʼілю: хтось спустошив місце. לְהִשֹּׁם (Ніфʼаль) має майже те саме значення. לָשֹׁם описує радше стан: місце лежить у руїнах, покинуте. Усі три належать до давньої мови.",
    ro: "הוּשַׁם este pasivul de la Hif'il: cineva a pustiit locul. לְהִשֹּׁם, la Nif'al, are aproape același sens. לָשֹׁם descrie mai degrabă starea: locul zace în ruină, părăsit. Toate trei țin de limba veche.",
  },
  // שׁמן
  {
    verbs: ["2249-lehashmin:active", "2799-lishmon:active"],
    uk: "לִשְׁמֹן — лише товстіти самому. לְהַשְׁמִין теж означає «товстіти», і це повсякденне дієслово, але воно може мати й додаток: робити когось товстим.",
    ro: "לִשְׁמֹן înseamnă numai a se îngrășa. לְהַשְׁמִין înseamnă și el asta și este verbul de zi cu zi, dar poate avea și un obiect: a îngrășa pe cineva.",
  },
  // שׁמע
  {
    verbs: ["2252-lehashmia:passive", "2251-lehishamea:active", "2250-lishmoa:active"],
    en: "לִשְׁמֹעַ is what the listener does. לְהִשָּׁמֵעַ is to be heard by someone, and also to obey. הֻשְׁמַע is the passive of לְהַשְׁמִיעַ: someone voiced or played the sound.",
    uk: "לִשְׁמֹעַ каже про того, хто чує. לְהִשָּׁמֵעַ означає, що щось чути, а ще «слухатися, коритися». הֻשְׁמַע є пасивом до לְהַשְׁמִיעַ: хтось озвучив або відтворив звук.",
    ro: "לִשְׁמֹעַ spune ce face cel care aude. לְהִשָּׁמֵעַ înseamnă că un sunet se aude, dar și a se supune. הֻשְׁמַע este pasivul lui לְהַשְׁמִיעַ: cineva a rostit sau a redat sunetul.",
  },
  // שׁמר
  {
    verbs: ["2256-lehishamer:active", "2258-lehishtamer:active", "2257-leshamer:passive"],
    en: "שֻׁמַּר is the passive of לְשַׁמֵּר: someone takes care to preserve it. לְהִשְׁתַּמֵּר says that something has stayed in good condition over time. לְהִשָּׁמֵר is broader: to be kept or guarded.",
    uk: "שֻׁמַּר — пасив до לְשַׁמֵּר: хтось дбає про збереження. לְהִשְׁתַּמֵּר означає, що щось збереглося з плином часу. לְהִשָּׁמֵר ширше: щось зберігають або охороняють.",
    ro: "שֻׁמַּר este pasivul lui לְשַׁמֵּר: cineva are grijă să păstreze lucrul. לְהִשְׁתַּמֵּר spune că ceva s-a păstrat de-a lungul timpului. לְהִשָּׁמֵר este mai larg: a fi ținut sau păzit.",
  },
  {
    verbs: ["2255-lishmor:active", "2257-leshamer:active"],
    en: "לִשְׁמֹר is the general verb: to guard, keep or look after (על). לְשַׁמֵּר is to preserve something so that it does not spoil or disappear, for example food or an old building.",
    uk: "לִשְׁמֹר є загальним дієсловом: охороняти, берегти, доглядати (על). לְשַׁמֵּר означає зберігати щось від псування чи зникнення, наприклад харчі або стару будівлю.",
    ro: "לִשְׁמֹר este verbul general: a păzi, a păstra, a avea grijă de ceva (על). לְשַׁמֵּר înseamnă a conserva ceva ca să nu se strice sau să nu dispară, de exemplu alimente ori o clădire veche.",
  },
  // שׁמשׁ
  {
    verbs: ["2259-leshamesh:active", "2259-leshamesh:passive"],
    en: "לְשַׁמֵּשׁ is active: a thing serves some purpose or works as something. שֻׁמַּשׁ is its passive: someone has used the thing.",
    ro: "לְשַׁמֵּשׁ este activ: un lucru servește la ceva sau ține loc de ceva. שֻׁמַּשׁ este pasivul lui: cineva a folosit lucrul.",
  },
  // שׁנה
  {
    verbs: ["25-lehishtanot:active", "24-leshanot:active"],
    en: "לְשַׁנּוֹת is to change something, and it takes an object. לְהִשְׁתַּנּוֹת means that a person or thing changes and becomes different.",
  },
  // שׁנק
  {
    verbs: ["8693-lehashnik:active", "4975-lehishanek:active", "2266-lehishtanek:active", "4976-leshanek:active"],
    en: "לְהַשְׁנִיק and לְשַׁנֵּק have an object: to choke someone, with no clear difference between them. לְהִשָּׁנֵק and לְהִשְׁתַּנֵּק have none: a person chokes or cannot breathe; these two also mean much the same.",
    uk: "לְהַשְׁנִיק і לְשַׁנֵּק мають додаток: душити когось; чіткої різниці між ними немає. לְהִשָּׁנֵק і לְהִשְׁתַּנֵּק додатка не мають: людина сама давиться або задихається; ці два теж майже збігаються.",
    ro: "לְהַשְׁנִיק și לְשַׁנֵּק au un obiect: a sufoca pe cineva, fără o diferență clară între ele. לְהִשָּׁנֵק și לְהִשְׁתַּנֵּק nu au: persoana însăși se îneacă sau se sufocă; și acestea două înseamnă aproape același lucru.",
  },
  // שׁסע
  {
    verbs: ["2268-leshasea:active", "2800-lishsoa:active"],
    en: "Both are to tear or split something apart. לִשְׁסֹעַ is biblical; לְשַׁסֵּעַ also means to interrupt or disrupt.",
    uk: "Обидва означають розривати щось на частини. לִשְׁסֹעַ біблійне; לְשַׁסֵּעַ має ще й значення «переривати».",
    ro: "Ambele înseamnă a despica sau a sfâșia ceva. לִשְׁסֹעַ este biblic; לְשַׁסֵּעַ înseamnă și a întrerupe.",
  },
  // שׁעמם
  {
    verbs: ["2276-lehishtaamem:active", "2275-leshaamem:passive"],
    en: "לְהִשְׁתַּעְמֵם describes how a person feels: bored, with nothing interesting to do. שֻׁעְמַם is the passive: someone or something bores the person.",
  },
  // שׁען
  {
    verbs: ["2278-lehashin:active", "2277-lehishaen:active"],
    en: "לְהִשָּׁעֵן is to lean on something yourself, and also to rely on it. לְהַשְׁעִין is to lean one thing against another, for example a ladder against a wall.",
  },
  // שׁפל
  {
    verbs: ["5692-lehishtapel:active", "2287-lishpol:active"],
    uk: "לְהִשְׁתַּפֵּל каже про форму або положення: щось похило спускається чи опускається. לִשְׁפֹּל каже про рівень або силу: щось спадає, вщухає, слабшає.",
    ro: "לְהִשְׁתַּפֵּל descrie forma sau poziția: ceva coboară în pantă ori se lasă în jos. לִשְׁפֹּל descrie nivelul sau puterea: ceva scade, se domolește, slăbește.",
  },
  // שׁפר
  {
    verbs: ["2293-lehishtaper:active", "2292-leshaper:active"],
    en: "לְשַׁפֵּר is to make something better, and it takes an object. לְהִשְׁתַּפֵּר means that a person or thing gets better.",
  },
  // שׁפת
  {
    verbs: ["5693-lishpot:active", "7755-lishpot:active"],
    en: "There is no difference in meaning: לִשְׁפֹּת is one and the same Pa'al verb, listed twice.",
    uk: "Різниці у значенні немає: לִשְׁפֹּת — те саме дієслово Пааль, подане двічі.",
    ro: "Nu există nicio diferență de sens: לִשְׁפֹּת este unul și același verb Pa'al, trecut de două ori.",
  },
  // שׁקט
  {
    verbs: ["2299-lehashkit:passive", "2298-lishkot:active"],
    ro: "הֻשְׁקַט este pasivul lui לְהַשְׁקִיט: cineva l-a liniștit pe altul. לִשְׁקֹט este literar și descrie starea de liniște sau liniștirea de la sine.",
  },
  // שׁקף
  {
    verbs: ["2309-lehashkif:passive", "2306-lehishakef:active"],
    en: "הֻשְׁקַף is the passive of לְהַשְׁקִיף: someone looks at it, usually from a distance or from above. לְהִשָּׁקֵף says that a view can be seen from some place, such as a window.",
    ro: "הֻשְׁקַף este pasivul lui לְהַשְׁקִיף: cineva privește lucrul, de obicei de la distanță sau de sus. לְהִשָּׁקֵף spune că o priveliște se vede dintr-un loc, de exemplu de la fereastră.",
  },
  {
    verbs: ["2308-lehishtakef:active", "2307-leshakef:passive"],
    en: "לְהִשְׁתַּקֵּף is to be seen as a reflection, for example in water or in someone's words. שֻׁקַּף is the passive of לְשַׁקֵּף: someone or something reflected it, or it was X-rayed.",
  },
  // שׁרבב
  {
    verbs: ["2313-lehishtarbev:active", "2312-lesharbev:active"],
    en: "לְשַׁרְבֵּב takes an object: someone sticks out a tongue or inserts a thing where it does not belong. לְהִשְׁתַּרְבֵּב has no object: the thing itself sticks out or ends up in the wrong place.",
  },
  // שׁרה
  {
    verbs: ["2315-lehashrot:active", "4155-lishrot:active"],
    en: "For soaking something in liquid the two mean the same; לִשְׁרוֹת is literary. לְהַשְׁרוֹת also means to induce a mood or feeling.",
    uk: "У значенні «замочувати» дієслова збігаються; לִשְׁרוֹת є книжним. לְהַשְׁרוֹת означає ще й навіювати настрій чи почуття.",
    ro: "În sensul de a înmuia ceva în lichid, cele două înseamnă același lucru; לִשְׁרוֹת este livresc. לְהַשְׁרוֹת înseamnă și a insufla o stare sau un sentiment.",
  },
  // שׁרשׁ
  {
    verbs: ["2328-lehashrish:active", "2327-lehishtaresh:active"],
    uk: "לְהִשְׁתָּרֵשׁ — лише вкорінюватися самому, без додатка. לְהַשְׁרִישׁ теж може означати «пускати коріння», але може мати й додаток: прищеплювати щось, наприклад звичку.",
    ro: "לְהִשְׁתָּרֵשׁ înseamnă numai a prinde rădăcini, fără obiect. לְהַשְׁרִישׁ poate însemna și el asta, dar poate avea și un obiect: a înrădăcina ceva, de exemplu un obicei.",
  },
  // שׁתל
  {
    verbs: ["2331-lehashtil:passive", "2332-lehishatel:active"],
    en: "Two passives: לְהִשָּׁתֵל goes with the Pa'al לִשְׁתֹּל, to plant; הֻשְׁתַּל goes with the Hif'il לְהַשְׁתִּיל, and also covers transplants and implants.",
    uk: "Два пасиви: לְהִשָּׁתֵל належить до לִשְׁתֹּל (Пааль), «садити»; הֻשְׁתַּל належить до לְהַשְׁתִּיל (Гіфʼіль) і стосується ще й пересадки та імплантації.",
    ro: "Două pasive: לְהִשָּׁתֵל ține de לִשְׁתֹּל (Pa'al), a planta; הֻשְׁתַּל ține de לְהַשְׁתִּיל (Hif'il) și se spune și despre transplanturi și implanturi.",
  },
  {
    verbs: ["2331-lehashtil:active", "2330-lishtol:active"],
    en: "Both can mean to plant. לִשְׁתֹּל is the ordinary verb for putting a plant in the ground; לְהַשְׁתִּיל is also to transplant, including an organ in medicine.",
    uk: "Обидва можуть означати «садити». לִשְׁתֹּל — звичайне дієслово про рослини; לְהַשְׁתִּיל — це ще й пересаджувати, зокрема орган у медицині.",
    ro: "Ambele pot însemna a planta. לִשְׁתֹּל este verbul obișnuit pentru plante; לְהַשְׁתִּיל înseamnă și a transplanta, inclusiv un organ în medicină.",
  },
  // שׁתק
  {
    verbs: ["2339-lehishtatek:active", "2336-lishtok:active"],
    ro: "לִשְׁתֹּק descrie starea: a tăcea, a nu vorbi. לְהִשְׁתַּתֵּק descrie schimbarea: cineva care vorbea sau făcea zgomot amuțește.",
  },
  // שׂבע
  {
    verbs: ["5710-lehasbia:passive", "2130-lisboa:active"],
    en: "הֻשְׂבַּע is the passive of לְהַשְׂבִּיעַ: someone or something satisfies the person's hunger. לִשְׂבֹּעַ is to become full oneself, by eating enough.",
  },
  // שׂגשׂג
  {
    verbs: ["2144-lesagseg:active", "2144-lesagseg:passive"],
    en: "לְשַׂגְשֵׂג is the verb to use: a business or a city flourishes. שֻׂגְשַׂג is only its formal passive and is rarely used, since this verb normally has no object.",
    uk: "Уживають לְשַׂגְשֵׂג: процвітає місто чи справа. שֻׂגְשַׂג є лише його формальним пасивом і трапляється рідко, бо це дієслово зазвичай не має додатка.",
    ro: "Verbul folosit este לְשַׂגְשֵׂג: o afacere sau un oraș prosperă. שֻׂגְשַׂג este doar pasivul lui formal și apare rar, fiindcă verbul nu are de obicei obiect.",
  },
  // שׂיח
  {
    verbs: ["2186-lehasiach:active", "2187-lesocheach:active", "2187-lesocheach:passive"],
    en: "לְשׂוֹחֵחַ is the usual verb for having a conversation, and לְהָשִׂיחַ is a literary one with the same meaning. שׂוֹחַח is the formal passive of לְשׂוֹחֵחַ and is hardly ever used.",
    uk: "לְשׂוֹחֵחַ — звичайне дієслово для розмови, а לְהָשִׂיחַ — книжне з тим самим значенням. שׂוֹחַח — формальний пасив до לְשׂוֹחֵחַ, який майже не вживають.",
    ro: "לְשׂוֹחֵחַ este verbul obișnuit pentru a purta o conversație, iar לְהָשִׂיחַ este unul livresc cu același sens. שׂוֹחַח este pasivul formal al lui לְשׂוֹחֵחַ și aproape că nu apare.",
  },
  // שׂים
  {
    verbs: ["2795-lehasim:active", "45-lasim:active"],
    en: "לָשִׂים is the everyday verb for putting something somewhere, and also for putting on. לְהָשִׂים overlaps with it, but can also mean to turn one thing into another.",
    uk: "לָשִׂים є повсякденним дієсловом для «класти», а ще «надягати». לְהָשִׂים збігається з ним, але може означати й «перетворювати щось на щось».",
    ro: "לָשִׂים este verbul obișnuit pentru a pune ceva undeva, dar și a-și pune o haină. לְהָשִׂים se suprapune cu el, dar poate însemna și a transforma ceva în altceva.",
  },
  // שׂכר
  {
    verbs: ["2210-lehaskir:passive", "2209-lehisacher:active"],
    ro: "הֻשְׂכַּר privește partea proprietarului: locuința este dată cu chirie. לְהִשָּׂכֵר privește partea celui care ia: un lucru este luat cu chirie sau o persoană este angajată.",
  },
  {
    verbs: ["2210-lehaskir:active", "2208-liskor:active"],
    en: "They are the two sides of one deal. לִשְׂכֹּר is what the tenant does: to rent a home from someone. לְהַשְׂכִּיר is what the owner does: to rent it out.",
  },
  // שׂרך
  {
    verbs: ["6918-lehisarech:active", "5949-lehistarech:active"],
    en: "The two mean the same: to walk heavily and slowly, dragging behind. לְהִשְׂתָּרֵךְ is the usual verb; לְהִשָּׂרֵךְ is its Nif'al counterpart.",
    uk: "Обидва дієслова означають те саме: іти важко й повільно, тягтися позаду. לְהִשְׂתָּרֵךְ є звичнішим, а לְהִשָּׂרֵךְ є його відповідником у Ніфʼалі.",
    ro: "Cele două înseamnă același lucru: a merge greu și încet, a rămâne în urmă. לְהִשְׂתָּרֵךְ este verbul obișnuit; לְהִשָּׂרֵךְ este corespondentul lui în Nif'al.",
  },
  // שׂרף
  {
    verbs: ["2322-lehisaref:active", "2321-lisrof:active"],
    ro: "לִשְׂרֹף înseamnă a arde ceva, cu obiect: cineva dă foc unui lucru. לְהִשָּׂרֵף arată că lucrul însuși arde sau este ars.",
  },
  // שׂרר
  {
    verbs: ["2326-lehistarer:active", "2325-lisror:active"],
    en: "They meet in the sense of prevailing, as silence or a mood does. לְהִשְׂתָּרֵר also covers the moment it sets in, while לִשְׂרֹר can also mean to rule over people.",
    uk: "Вони збігаються у значенні «панувати», наприклад про тишу чи настрій. לְהִשְׂתָּרֵר охоплює й момент, коли це настає, а לִשְׂרֹר може означати й «правити людьми».",
    ro: "Se întâlnesc în sensul de a domni, de exemplu despre liniște sau o atmosferă. לְהִשְׂתָּרֵר cuprinde și momentul în care aceasta se instaurează, iar לִשְׂרֹר poate însemna și a stăpâni oameni.",
  },
  // תאם
  {
    verbs: ["2345-lehatim:active", "2343-litom:active"],
    en: "They overlap in matching. לְהַתְאִים is the everyday verb, also for clothes that fit or something that suits; לִתְאֹם is to agree with or correspond to something.",
    ro: "Se suprapun în sensul de a se potrivi. לְהַתְאִים este verbul obișnuit, folosit și pentru haine pe măsură; לִתְאֹם înseamnă a corespunde, a fi în acord cu ceva.",
  },
  // תחם
  {
    verbs: ["2360-litchom:active", "2801-letachem:active"],
    en: "The two mean the same: to mark the limits of something. לִתְחֹם is Pa'al and לְתַחֵם is Pi'el; לְתַחֵם is also used for setting borders.",
    uk: "Значення в них однакове: позначати межі чогось. לִתְחֹם — Пааль, а לְתַחֵם — Піʼель; לְתַחֵם вживають і про визначення кордонів.",
    ro: "Cele două înseamnă același lucru: a marca limitele a ceva. לִתְחֹם este Pa'al, iar לְתַחֵם este Pi'el; לְתַחֵם se folosește și pentru stabilirea granițelor.",
  },
  // תכן
  {
    verbs: ["3703-lehitachen:active", "2440-letaken:passive"],
    en: "תֻּכַּן is the passive of לְתַכֵּן: someone designed or planned it. לְהִתָּכֵן is rare in the sense of being planned or prepared.",
    uk: "תֻּכַּן є пасивом до לְתַכֵּן: хтось це спроєктував або запланував. לְהִתָּכֵן у значенні «бути запланованим» рідкісне.",
    ro: "תֻּכַּן este pasivul lui לְתַכֵּן: cineva a proiectat sau a planificat lucrul respectiv. לְהִתָּכֵן este rar în sensul de a fi planificat sau pregătit.",
  },
  {
    verbs: ["2439-litkon:active", "2440-letaken:active"],
    en: "לְתַכֵּן is the verb in use today for designing and planning, for example a machine or a system. לִתְכֹּן means to plan only rarely; its main sense is to test or estimate.",
    uk: "Сьогодні для проєктування й планування, наприклад машини чи системи, вживають לְתַכֵּן. לִתְכֹּן рідко означає «планувати»; його основне значення «випробовувати, оцінювати».",
    ro: "Astăzi, pentru a proiecta și a planifica, de exemplu o mașină sau un sistem, se folosește לְתַכֵּן. לִתְכֹּן înseamnă rar a planifica; sensul lui principal este a testa sau a estima.",
  },
  // תמד
  {
    verbs: ["2369-lehatmid:passive", "2369-lehatmid:active"],
    en: "לְהַתְמִיד is the verb to use: someone keeps at something. הֻתְמַד is only its formal passive and is rarely used.",
    uk: "Уживають לְהַתְמִיד: хтось наполегливо продовжує справу. הֻתְמַד є лише його формальним пасивом і трапляється рідко.",
    ro: "Verbul folosit este לְהַתְמִיד: cineva perseverează în ceva. הֻתְמַד este doar pasivul lui formal și apare rar.",
  },
  // תמה
  {
    verbs: ["5352-lehatmiah:passive", "2370-litmoah:active"],
    en: "לִתְמֹהַּ is active: the person wonders or is astonished. הֻתְמַהּ is the passive of לְהַתְמִיהַּ: something surprised or puzzled the person.",
    ro: "לִתְמֹהַּ este activ: persoana însăși se miră. הֻתְמַהּ este pasivul lui לְהַתְמִיהַּ: ceva a uimit sau a nedumerit persoana.",
  },
  // תסס
  {
    verbs: ["2377-lehatsis:passive", "2377-lehatsis:active", "2376-litsos:active"],
    en: "לִתְסֹס happens by itself: the drink ferments or fizzes, the crowd is restless. לְהַתְסִיס is to cause this, and הֻתְסַס is its passive: someone fermented it or stirred people up.",
    ro: "לִתְסֹס se petrece de la sine: băutura fermentează, mulțimea e agitată. לְהַתְסִיס înseamnă a provoca acest lucru, iar הֻתְסַס este pasivul lui: cineva a produs fermentarea sau agitația.",
  },
  // תעב
  {
    verbs: ["2379-lehitaev:active", "2378-letaev:passive"],
    uk: "תֹּעַב — пасив до לְתַעֵב: хтось ненавидить і зневажає. לְהִתָּעֵב радше описує враження: хтось або щось викликає відразу.",
    ro: "תֹּעַב este pasivul lui לְתַעֵב: cineva detestă și disprețuiește. לְהִתָּעֵב spune mai degrabă ce efect are cineva sau ceva: stârnește dezgust.",
  },
  // תפקד
  {
    verbs: ["2388-letafked:active", "2388-letafked:passive"],
    uk: "תֻּפְקַד є формальним пасивом до לְתַפְקֵד. Він рідковживаний, бо функціонування не має додатка: щось просто працює. Вживайте לְתַפְקֵד.",
  },
  // תקן
  {
    verbs: ["2720-lehitaken:active", "2392-letaken:passive"],
    en: "תֻּקַּן is the passive of לְתַקֵּן: someone repairs or corrects a thing. לְהִתַּקֵּן is Hitpa'el: the thing or the person comes right again, and no doer is named.",
  },
  // תקף
  {
    verbs: ["2398-lehatkif:passive", "2397-lehitakef:active"],
    en: "Both are passive in meaning, but of different active verbs: הֻתְקַף belongs to לְהַתְקִיף, and לְהִתָּקֵף goes with לִתְקֹף. לְהִתָּקֵף can also mean to be stricken, as by a sudden feeling.",
    uk: "Обидва мають пасивне значення, але від різних дієслів: הֻתְקַף від לְהַתְקִיף, а לְהִתָּקֵף від לִתְקֹף. לְהִתָּקֵף може також означати, що людину щось раптово охопило.",
    ro: "Ambele au sens pasiv, dar țin de verbe active diferite: הֻתְקַף de לְהַתְקִיף, iar לְהִתָּקֵף de לִתְקֹף. לְהִתָּקֵף poate însemna și a fi cuprins sau lovit brusc de ceva.",
  },
  {
    verbs: ["2398-lehatkif:active", "2396-litkof:active"],
    en: "Both are active and take an object, the one being attacked. In this sense they mean the same, although one is Pa'al (לִתְקֹף) and the other Hif'il (לְהַתְקִיף).",
    uk: "Обидва активні й мають додаток — того, на кого нападають. У цьому значенні вони збігаються, хоча לִתְקֹף — це Пааль, а לְהַתְקִיף — Гіфʼіль.",
    ro: "Ambele sunt active și au un obiect: cel atacat. În acest sens înseamnă același lucru, deși לִתְקֹף este Pa'al, iar לְהַתְקִיף este Hif'il.",
  },
];

/** The comment each verb has a part in, by the verb's name in `verbs`. */
export const commentsByVerb = (comments = SAME_MEANING): Map<string, SameMeaning> =>
  new Map(comments.flatMap((comment) => comment.verbs.map((ref) => [ref, comment])));
