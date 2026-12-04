# Slovíčko

Jednoduchá česká aplikace pro jazykové lekce, React + TypeScript + Vite, Dexie/IndexedDB a Zod. Bez backendu; data patří konkrétnímu prohlížeči a doméně.

## Tvorba lekcí s AI

Odkaz Instrukce pro AI v patičce i v Nastavení a záloha otevře návod, který lze zkopírovat do schránky nebo stáhnout jako `slovicko-instrukce-pro-ai.md`. Obsahuje zadání k doplnění, formát obou typů lekcí, pravidla alternativních odpovědí, teorii, úplný JSON příklad a postup aktualizací. Předejte návod AI, doplňte požadované téma a vygenerovaný `.json` importujte přes Přidat lekce. Pokud prohlížeč schránku nepovolí, aplikace označí text pro ruční kopírování. Zdroj návodu je v `src/lessonInstructions.md`.

## Spuštění

Vyžaduje Node.js 22.18+ nebo 24 a npm.

```sh
npm install
npm run dev
npm test
npm run build
```

Výstup `dist/` publikujte jako statický web přes HTTPS (lokálně localhost). Aplikaci neotevírejte dvojklikem na HTML: ES moduly a service worker potřebují webový server. Při produkčním sestavení se generuje service worker s úplným seznamem souborů pro offline načítání. Po prvním online načtení a dokončení instalace service workeru je aplikace dostupná offline. Instalaci na plochu nabízí prohlížeč podle své podpory PWA.

## Pro studentku

- Dvě německé ukázkové lekce se přidají při prvním spuštění: 8 kartiček a 8 vět.
- U kartiček otočte zadání a vyberte Umím / Procvičit znovu. Správné karty se přesunou mezi zvládnuté a doplní je další z poolu session. Chybné karty se vracejí na konec aktivní fronty.
- U doplňování napište slovo, zkontrolujte odpověď a pokračujte. Chybné položky se zopakují v dalším kole.
- Přidat lekce dovoluje vybrat více JSON souborů. Není třeba je slučovat.
- Nastavení (ozubené kolečko) obsahuje export a obnovení zálohy. Obnovení nahradí obsah a pokrok lekcí v záloze; ostatní lekce ponechá. Starší verzi lekce nepřepíše přes novější.
- Data se ukládají pouze lokálně; smazání dat webu je odstraní. Exportujte si zálohu.

## Formát modulů

Příklady jsou v `public/examples/`. `nemcina-ukazka.json` obsahuje oba typy lekcí, další dva soubory obsahují každý jednu lekci.

```json
{
  "schemaVersion": 1,
  "lessons": [
    {
      "id": "de.pozdravy",
      "version": 1,
      "title": "Německé pozdravy",
      "description": "Krátké procvičování pozdravů.",
      "language": "Němčina",
      "level": "A1",
      "type": "flashcards",
      "items": [{"id": "hello", "front": "Ahoj", "back": "Hallo"}]
    },
    {
      "id": "de.vety",
      "version": 1,
      "title": "Německé věty",
      "language": "Němčina",
      "type": "fill-in-the-blank",
      "items": [{
        "id": "name",
        "prompt": "Ich ___ Anna.",
        "acceptedAnswers": ["heiße", "heisse"],
        "hint": "Jmenuji se Anna.",
        "explanation": "Ich heiße znamená jmenuji se.",
        "caseSensitive": false
      }]
    }
  ]
}
```

`schemaVersion` musí být 1. ID lekce musí být globálně jedinečné napříč soubory (např. jazyk.autor.tema). ID položek musí být jedinečná v lekci. `version` je kladné celé číslo. Zachovejte ID při aktualizacích a zvyšte verzi lekce. Stejná nebo starší verze se při běžném importu přeskočí. Aktualizace ponechá zvládnutí obsahově nezměněných položek a z ostatních sestaví nový balíček; rozehrané pořadí a číslo kola se resetují. Změna typu cvičení je změnou obsahu.

Doplňovací věta musí mít právě jedno `___`. Odpovědi se porovnávají po sjednocení Unicode, ořezání a sjednocení mezer. Velikost písmen a interpunkci řídí globální nastavení uživatele. Diakritika se nadále kontroluje; alternativy přidejte do acceptedAnswers.

Při importu se ověří celý JSON a následně každá lekce samostatně. Vadné lekce se přeskočí s chybou, ostatní z téhož souboru se importují. Při otevření lekce se formát znovu ověří. Obsah je prostý text, nikoli HTML nebo spustitelný kód.

## Ověření

Automatické testy ověřují odloženou hromádku, vyřazování správných odpovědí, porovnání odpovědí, validaci lekcí a zachování zvládnutých otázek při aktualizaci. Produkční sestavení provádí kontrolu TypeScriptu.

## Nápověda a teorie

Každá lekce může obsahovat volitelné pole `theory`. Pořadí bloků určuje pořadí zobrazení. Staré lekce bez teorie fungují beze změny; tlačítko teorie se u nich nezobrazí.

- Na počítači je teorie ve výchozím stavu sbalená. Po rozbalení tvoří pravý sloupec o přibližně 40 % šířky prostoru lekce, test zůstává vlevo.
- Na šířce do 760 px se otevře nativní modální dialog se zachycením fokusu, zavřením křížkem, Escape nebo klepnutím mimo okno. Po zavření se fokus vrátí na tlačítko teorie.
- Rozbalení, zavření ani přepnutí mezi sloupci a modalem nezmění odpověď nebo pokrok testu.
- Tabulky mají vlastní horizontální posuv, obrázky se přizpůsobují šířce panelu.

Do objektu lekce přidejte například:

```json
"theory": [
  {
    "type": "text",
    "title": "Jak se představit",
    "text": "Ich heiße Anna. — Jmenuji se Anna.\nIch wohne in Prag. — Bydlím v Praze."
  },
  {
    "type": "table",
    "title": "Sloveso sein",
    "columns": ["Osoba", "Tvar"],
    "rows": [["ich", "bin"], ["du", "bist"]]
  },
  {
    "type": "svg",
    "title": "Stavba věty",
    "alt": "Podmět Ich a sloveso bin.",
    "caption": "Sloveso je na druhé pozici.",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 100\"><rect width=\"300\" height=\"100\" fill=\"#eaf3ed\"/><text x=\"30\" y=\"60\" font-size=\"28\">Ich bin …</text></svg>"
  }
]
```

`title` je u všech bloků volitelný. Text je prostý text s podporou nových řádků. Tabulka má alespoň jeden sloupec a řádek; počet buněk v každém řádku musí odpovídat záhlaví. SVG vyžaduje `alt`, kořen `<svg>` s uvedeným `xmlns`, uzavírací `</svg>` a maximálně milion znaků. Prohlížeč při importu ověří správnou XML strukturu. Nepoužívejte XML deklaraci, DOCTYPE ani ENTITY. SVG se vykresluje jako obrázek přes datovou adresu, nikoli jako HTML vložené do stránky. Obrázky musí být samostatné (bez externích písem a dalších souborů).

Při přidání teorie existující lekci zvyšte její `version`. Import zachová zvládnutí nezměněných otázek. Německé ukázky mají ve verzi 2 texty, tabulky a SVG; vestavěné ukázky se při aktualizaci aplikace doplní bez změny rozehraných hromádek.

## GitHub a nasazení na Vercel

Vercel: Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`. Backend ani vzdálená databáze nejsou potřeba. Importované JSON i pokrok zůstávají v IndexedDB daného prohlížeče. Udržujte stejnou produkční doménu, pro přenos dat použijte zálohu. Zdrojový ZIP se spouští přes `npm install` a `npm run dev`, nikoli dvojklikem na index.html.

Repozitář: https://github.com/Johru/langDrill. Projekt i `package.json` jsou přímo v kořeni repozitáře; původní distribuční balíček se do Gitu neposílá.

Produkční aplikace: https://langdrill-seven.vercel.app. Vercel projekt `johrus-projects/langdrill` je propojený s GitHub repozitářem. Pro zachování lokálních dat používejte tuto stabilní produkční adresu.

Ve Vercelu importujte tento GitHub repozitář, ponechte Root Directory `.` a Node.js `24.x`. Nastavení buildu se načte z `vercel.json`; proměnné prostředí nejsou potřeba. Produkční větev je `main`. Po propojení Git integrace každý push na `main` automaticky nasadí novou produkční verzi. GitHub Actions při každém pushi a pull requestu spouští testy a produkční build.

Import čte JSON lokálně přes File API a ukládá obsah lekcí do IndexedDB společně s pokrokem. JSON se na Vercel ani GitHub neodesílá. Obnovení stránky, zavření prohlížeče nebo nový deploy na stejné doméně data zachová. Jiný prohlížeč, zařízení, subdoména nebo náhledový deployment má samostatná data. Anonymní režim a smazání dat webu mohou data odstranit; export zálohy slouží k přenosu i obnově.

## Dashboard a mazání lekcí (1.2)

Domovská obrazovka obsahuje dashboard s vyhledáváním a filtrem typu cvičení. U každé lekce zobrazuje jazyk, úroveň, verzi, počet položek, dostupnost teorie, procento a počet zvládnutých položek, stav (nová/rozpracovaná/dokončená), čas posledního procvičování, počet odpovědí, úspěšnost a aktuální kolo. Na úzké obrazovce se řádky změní na karty.

Tlačítko Smazat otevře potvrzovací okno s názvem lekce. Ponechat lekci nebo Escape akci zruší. Potvrzení odstraní obsah lekce i její pokrok v jedné databázové transakci. Pokud transakce selže, vrátí se obě části. Ostatní lekce nejsou dotčené, souhrnné statistiky se po úspěchu přepočítají. Smazaná ukázková lekce se při obnovení stránky znovu nepřidá. Pokrok lze po smazání vrátit jen z dříve exportované zálohy; samotný import původního modulu obnoví obsah, nikoli pokrok.

## Srozumitelné výsledky importu

Každý vybraný soubor má vlastní výsledek: počet nových, aktualizovaných a přeskočených lekcí nebo konkrétní chyby. Aplikace rozlišuje prázdný soubor, neplatný zápis JSON, chybějící nebo nepodporovanou verzi formátu, chybějící či prázdný seznam lekcí, neznámý typ cvičení, neúplnou otázku, duplicitní ID, chybnou teorii, neplatnou zálohu a potíže s místním úložištěm.

Chyby u otázek uvádějí název lekce, pořadí otázky a český název chybného pole. Například: „Lekce Pozdravy: Otázka 1: Pole odpověď kartičky chybí nebo má nesprávný formát.“ Hláška doporučí další krok a nevypisuje interní výjimky nebo anglické validační zprávy.

Vadná lekce nebrání načtení jiných platných lekcí. Stejné nebo starší verze se přeskočí a pokrok zůstane zachovaný. U neplatné zálohy se obnova neprovede. Selhání databázového zápisu vrátí všechny změny z daného souboru a přehled pak nehlásí neuložené lekce jako úspěšně přidané. Další soubory v dávce lze zpracovat dál.

Testy nyní zahrnují reálné databázové transakce nad fake-indexeddb: mazání lekce i pokroku, zachování ostatních lekcí, chybové vrácení transakcí, opakované spuštění po smazání, import, aktualizaci a obnovení zálohy. `npm test` spustí celou sadu.

## Kartičkové session a doplňovaná fronta (1.3)

Nastavení patří uživateli a konkrétní lekci; JSON modulu nemusíte měnit. Výchozí nastavení je 50 karet na session a 15 v aktivním balíčku. Obě čísla lze změnit v Plánu procvičování. Musí to být kladná celá čísla a balíček nesmí být větší než limit session. Pokud je v lekci nebo poslední session méně karet, použije se dostupný počet.

### Rozdělení velké lekce

Aplikace uchovává jedno pořadí ID všech karet, zpočátku podle pořadí v JSON. Rozdělí je na souvislé nepřekrývající se úseky podle limitu session. Pro 500 karet a limit 50 tedy vznikne 10 session: pozice 1–50, 51–100, …, 451–500. U 511 karet má poslední, jedenáctá session 11 karet. Výběr session ukazuje rozsah i počet zvládnutých karet. Lze přeskočit dopředu a vrátit se; každá session má samostatně uloženou frontu a pokrok současného průchodu.

### Aktivní fronta

Každá session má pevný pool, aktivní frontu, čekající karty a zvládnuté karty aktuálního průchodu. V rámci pevného poolu se pořadí zamíchá. Pro 50/15 se rozdá 15 karet, dalších 35 čeká.

- Umím: aktuální karta se přesune mezi zvládnuté. Jedna další čekající karta se přidá na konec aktivní fronty, takže balíček zůstane velký 15.
- Procvičit znovu: aktuální karta se vrátí na konec aktivní fronty. Nová karta se nepřidává, dokud se neuvolní místo.
- Dokud čekají nové karty, má aktivní balíček zvolenou velikost. Po vyčerpání čekajícího poolu se s každou zvládnutou kartou zmenšuje až na nulu.
- Z další session se automaticky nic nepřibírá. Po dokončení lze zvolit Další session, jinou session nebo opakování.

### Opakování a promíchání

Opakovat všech N karet session je dostupné před dokončením i po něm. Vezme úplný původní pool této session (včetně zvládnutých i dosud neukázaných), zamíchá jej a znovu rozdá aktivní balíček. Počet zvládnutých v aktuálním průchodu začíná na nule; jiné session se nezmění.

Promíchat celou lekci přeuspořádá jednou všechna ID a podle téhož limitu vytvoří nové session. Předem zobrazí potvrzení: dosavadní rozehrané fronty a průchody session se nahradí, celkový přehled známých karet zůstane. Změna limitu session vyžádá potvrzení v modálním okně, promíchá všechna ID a sestaví nové rozdělení i průchody. Samotná změna velikosti balíčku zachová rozdělení, pořadí zbývajících karet i zvládnutí aktuálního průchodu.

Dashboard sleduje celkovou znalost lekce podle posledního sebehodnocení jednotlivých karet. Když při opakování označíte známou kartu znovu Umím, nezapočítá se dvakrát. Pokud ji označíte Procvičit znovu, z celkově zvládnutých se odstraní, dokud ji znovu nezvládnete. Tento údaj je oddělený od průchodu session: nová opakovací session může mít 0/50, i když celková znalost lekce zůstává 50/500.

### Uložení, aktualizace, zálohy

Celý plán, nastavení, vybraná session, všechny čekající i aktivní fronty a zvládnuté položky se ukládají do IndexedDB po každé odpovědi a změně session. Záloha obsahuje stejný stav. Při obnovení se ověřuje, že session nepřekrývají rozsahy a jejich fronty, čekající a zvládnuté karty tvoří přesně daný pool.

Při prvním otevření starého pokroku se zachovají známé karty, ale starý nerozdělený balíček se převede do session. Aktualizace pouze textu teorie či názvu zachová rozehrané fronty. Když se změní otázky nebo členství v poolu, dotčené session se znovu sestaví a zachová se znalost obsahově nezměněných karet. Nové otázky se zařadí za stávající pořadí, odstraněné zmizí. Zálohy s novým plánem obnovujte v této nebo novější kompatibilní verzi aplikace.

Automatické testy pokrývají 500 karet v režimu 50/15, doplňování až do vyčerpání poolu, rotaci neznámých, úplné opakování, poslední kratší session, přepínání, změnu nastavení, promíchání celé lekce, migraci starého pokroku a obnovu front ze zálohy.


## Nastavení a české popisky (1.3.1)

Výchozí hodnoty zůstávají 50 karet na část lekce a 15 karet v aktivním balíčku. Již uložené uživatelské nastavení aktualizace nepřepisuje. Rozhraní nyní používá názvy Část lekce, Zásoba a Přehled lekcí; datové klíče JSON zůstávají kompatibilní.

- Karet v balíčku: platná hodnota se použije ihned během procvičování, bez potvrzení. Zachová aktuální kartu včetně otočení, známé karty i pořadí čekajících karet. Zmenšení přesune přebytečné karty před čekající zásobu, zvětšení je z ní doplní. Hodnota musí být od 1 do velikosti části.
- Karet v jedné části: po zadání a klepnutí na Změnit rozdělení se otevře modální potvrzení. Teprve Promíchat a pokračovat promíchá celou lekci a vytvoří nové části. Ponechat beze změny nebo Escape zachová všechny dosavadní fronty i otočenou kartu. Pokud je nová část menší než balíček, potvrzení upozorní na současné zmenšení balíčku.
- Promíchat celou lekci používá stejné modální potvrzení. Celkové znalosti karet a statistiky odpovědí zůstanou zachované, průchody jednotlivými částmi začnou znovu.

## Uživatelské hodnocení doplňovaček

V Nastavení a záloha jsou dvě volby společné pro všechny lekce: Ignorovat velká a malá písmena (výchozí zapnuto) a Ignorovat interpunkci (výchozí vypnuto). Volby se automaticky ukládají do IndexedDB tohoto prohlížeče, odděleně od lekcí. Původní pole `caseSensitive` zůstává kvůli kompatibilitě importu, při hodnocení rozhoduje uživatelská volba. Ignorování interpunkce odstraní Unicode interpunkční znaky (např. tečky, čárky, uvozovky, apostrofy, spojovníky); diakritika, matematické symboly a znění slov zůstávají významné. Samotná interpunkce se za správnou odpověď nepovažuje.

Po chybném vyhodnocení je dostupné tlačítko Uznat moji odpověď. Započítá jeden správný pokus, označí otázku jako zvládnutou a přejde na další. Při chybě ukládání zůstane současná odpověď na obrazovce pro opakování. Uznání platí pro tento pokus; neupravuje seznam `acceptedAnswers` ani nepřidává trvalé alternativy. Nastavení tolerance není součástí exportu zálohy lekcí a pokroku.

## Jazyk rozhraní

Přepínač Čeština / English je v hlavičce. Při prvním načtení se vybere první podporovaný jazyk z nastavení prohlížeče (jinak angličtina). Ruční volba se uloží do localStorage pod klíčem `slovicko-ui-language`; při nedostupném úložišti funguje pro aktuální návštěvu. Přepnutí mění rozhraní, datumové formáty a jazyk návodu pro AI včetně kopírování a stažení. Obsah a ID importovaných i ukázkových lekcí a jejich pokrok zůstávají stejné. Jazyk rozhraní se řídí nezávisle na jazyce procvičované lekce.

## Kompaktní pracovní rozhraní

Přehled začíná seznamem lekcí s kompaktními statistikami, filtrem a importem. Nastavení kartiček je dostupné tlačítkem přímo nad kartou; otevře dialog pro velikost balíčku, rozdělení lekce a promíchání. Výběr části zůstává u cvičení. Teorii lze sbalit přímo v záhlaví jejího panelu; na mobilu zůstává samostatným dialogem. Otevření lekce vrátí stránku nahoru a přehled importu se během procvičování nezobrazuje.
