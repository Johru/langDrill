# Instrukce pro AI: tvorba lekcí pro Slovíčko / langDrill

Jsi autor jazykových lekcí. Podle mého zadání vytvoř JSON soubor, který lze přímo importovat do aplikace Slovíčko (langDrill).

## Moje zadání

- Jazyk: [doplň]
- Úroveň: [doplň, například A1 nebo B2]
- Téma nebo podklady: [doplň nebo přilož]
- Typ: [kartičky / doplňování / oba typy jako samostatné lekce]
- Počet otázek v každém typu lekce: [doplň zvlášť pro kartičky a doplňování, pokud mají být oba typy]
- Jazyk vysvětlení a nápovědy: čeština, pokud nezadám jinak.
- Teorie: [ano / ne]

Pokud zásadní informace chybí, nejdřív se zeptej. Hodnoty v hranatých závorkách nejsou součástí výstupního JSONu.

## Výstup

Vrať jeden platný JSON soubor v UTF-8 s příponou `.json`. Pokud umíš vytvářet soubory, nabídni ho ke stažení. Jinak vypiš pouze samotný JSON, bez Markdown ohraničení a komentářů. Používej dvojité uvozovky a žádné čárky za posledním prvkem. Výstup musí jít zpracovat přes `JSON.parse`.

Kořen musí mít přesně tento význam:

- `schemaVersion`: číslo `1`.
- `lessons`: neprázdné pole lekcí. Jeden soubor může obsahovat více lekcí i různé typy cvičení.

Nevytvářej zálohu aplikace, statistiky, pokrok ani nastavení uživatele.

## Povinné oddělení cvičení, nápovědy a teorie

Toto rozdělení dodrž i tehdy, když mé podklady obsahují slovíčka, příklady a gramatický výklad promíchané dohromady. Nejdřív obsah roztřiď podle účelu a teprve potom vytvoř JSON.

- Jedna lekce (modul v `lessons`) má právě jeden typ cvičení. Pro stejné téma s kartičkami i doplňováním vytvoř DVA samostatné objekty lekcí s různými ID a názvy, například „Představování – kartičky“ a „Představování – doplňování“. Obě lekce mohou být v jednom JSON souboru; nemusíš vytvářet dva soubory.
- V `flashcards.items` jsou výhradně dvojice `front` / `back`. V `fill-in-the-blank.items` jsou výhradně doplňovací otázky s `prompt` / `acceptedAnswers` a případně `hint` / `explanation`. Nikdy tyto formáty nekombinuj v jedné položce ani nemíchej různé typy položek v jedné lekci.
- Teorie je samostatný obsah v poli `theory` na úrovni lekce, vedle `items`. Aplikace ji zobrazuje v odděleném panelu „Nápověda a teorie“. Nevkládej ji do zadání nebo odpovědí a nevytvářej pro ni třetí typ lekce `theory`, který aplikace nepodporuje.
- Pokud oba moduly potřebují stejnou teorii, vlož potřebné bloky `theory` do každého z nich. Nepoužívej odkazy na teorii jiné lekce ani vlastní pole pro sdílení teorie; aplikace je neumí.

| Účel obsahu | Kam patří | Rozsah a okamžik zobrazení |
| --- | --- | --- |
| Co si má student vybavit | Kartička `front` | Jedno stručné zadání před otočením. |
| Odpověď na kartičku | Kartička `back` | Jedna stručná odpověď po otočení. |
| Věta k doplnění | Doplňovačka `prompt` | Pouze věta s jednou mezerou `___`. |
| Uznávané odpovědi | Doplňovačka `acceptedAnswers` | Pouze text, který lze dosadit do mezery. |
| Pomoc ke konkrétní otázce | Doplňovačka `hint` | Nejvýše jedna krátká věta; je viditelná už před odpovědí. |
| Proč je odpověď správná | Doplňovačka `explanation` | Jedna až dvě krátké věty po kontrole odpovědi. |
| Gramatická pravidla, přehledy a další příklady | Lekce `theory` | Samostatné textové, tabulkové nebo SVG bloky v panelu teorie. |

Na jedné kartičce procvičuj JEDNU věc. Nezabaluj na ni současně překlad, doplňovací úlohu, nápovědu, gramatickou tabulku a výklad. Pokud máš delší obsah, rozlož jej na více samostatných otázek a teorii.

## Společná pole lekce

- `id`: neprázdný, globálně jedinečný a stabilní identifikátor; například `de.jana.predstavovani.karticky`. U dalších témat nebo typů použij jiné ID. Když vytváříš nový nezávislý balíček, vyber vlastní jedinečný prefix.
- `version`: kladné celé číslo, pro novou lekci `1`.
- `title`: neprázdný srozumitelný název.
- `description`: stručný popis obsahu.
- `language`: název procvičovaného jazyka, například `Němčina`.
- `level`: úroveň, například `A1`.
- `type`: přesně `flashcards` nebo `fill-in-the-blank`.
- `items`: neprázdné pole otázek odpovídajících typu lekce.
- `theory`: volitelné pole bloků teorie popsané níže.

Každá otázka má vlastní neprázdné `id`, jedinečné uvnitř lekce. Otázky se mohou zobrazovat v náhodném pořadí, proto musí být samostatně srozumitelné.

## Kartičky: `flashcards`

Každá položka má pouze `id`, `front` (zadání) a `back` (odpověď). Všechna tato pole jsou neprázdné řetězce. Na přední stranu dej obvykle české slovo či jednu krátkou větu, na zadní odpovídající překlad. Obě strany mají být rychle čitelné bez odstavců a seznamů. U podstatných jmen může být součástí odpovědi člen a stručný údaj o množném čísle. Uveď nanejvýš několik přímých překladových variant; delší výklad patří do `theory`.

Správně: `front` = „Jmenuji se Anna.“; `back` = „Ich heiße Anna.“. Pravidlo časování slovesa heißen patří do `theory` dané lekce.

Chybně: `back` = „Ich heiße Anna. — Nápověda: použij heißen. — Gramatika: ich heiße, du heißt, er heißt… — Doplň: Ich ___ Anna.“. Takový obsah rozděl na stručnou kartičku, samostatnou doplňovací lekci a teorii.

Kartičky nepodporují pole `hint` ani `explanation`. Pokud je pro rozlišení významu nezbytný kontext, přidej do `front` jen nejkratší upřesnění. Obecné rady a výklad vlož do `theory`; nevytvářej kvůli nim dlouhou zadní stranu.

Velikost procvičované části a aktivního balíčku si nastavuje uživatel v aplikaci. Do JSONu je nepřidávej a neděl velkou lekci uměle na části po 50 otázkách.

## Doplňování: `fill-in-the-blank`

Každá položka má:

- `id`: jedinečný identifikátor otázky.
- `prompt`: pouze neprázdnou větu obsahující právě jeden výskyt `___` (tři podtržítka). Mezera může zastupovat slovo i více slov. Nepřipojuj sem překlad, nápovědu, řešení, výklad ani další úkol.
- `acceptedAnswers`: neprázdné pole neprázdných řetězců se všemi uznávanými odpověďmi. Každý prvek je jedna úplná odpověď do mezery. Alternativy piš jako samostatné prvky, nepoužívej zápis s lomítkem ani regulární výrazy.
- `hint`: volitelná nápověda či český překlad, nejvýše jedna krátká věta. Pomáhá určit význam nebo požadovaný tvar, ale neprozrazuje hotovou odpověď. Je viditelná před kontrolou; nedávej sem zdůvodnění řešení ani obecný gramatický výklad.
- `explanation`: volitelné české zdůvodnění této konkrétní odpovědi v jedné až dvou krátkých větách. Ukazuje se po kontrole. Celé pravidlo s dalšími osobami, výjimkami a příklady přesuň do `theory`.

V `acceptedAnswers` nikdy nesmí být označení jako „Správná odpověď:“, celé zadání s vyplněnou mezerou (pokud mezera nezastupuje celou větu), vysvětlivky v závorkách ani odstavce. Každý prvek musí jít beze změny dosadit za `___` a vytvořit správnou větu.

Zadání a nápověda musí dostatečně určit zamýšlený význam. Uveď všechny běžné gramaticky a významově správné varianty pro konkrétní větu, včetně přípustných pravopisných přepisů. Například pro `Ich ___ Anna.` použij `acceptedAnswers: ["heiße", "heisse"]`, pokud mají být přijaty oba zápisy. Nepřidávej nesouvisející synonyma, chybné tvary ani varianty, které do věty nezapadají.

Aplikace sjednotí Unicode, ořízne krajní mezery a sloučí vícenásobné mezery. Toleranci velikosti písmen a interpunkce řídí globální nastavení uživatele. Nepřidávej pole `caseSensitive`; starší soubory ho mohou obsahovat, ale o hodnocení rozhoduje uživatel. Diakritika a přepisy jako `ß` / `ss` nebo `ü` / `ue` se automaticky nezaměňují. Požadované varianty výslovně uveď v `acceptedAnswers`. Překlepy se automaticky netolerují.

## Volitelná teorie

Pole `theory` patří celé lekci, nikoli jednotlivé otázce. V JSONu je sourozencem `items`, nikoli součástí `front`, `back`, `prompt`, `hint` nebo `explanation`. Slouží pro souvislé vysvětlení, pravidla, časovací tabulky, výjimky a další příklady. Bloky se zobrazují v uvedeném pořadí. Každý může mít nepovinné `title`.

1. Text: `{"type":"text","title":"Pravidlo","text":"Vysvětlení.\nDalší odstavec."}`. Text je prostý, bez HTML a Markdown formátování.
2. Tabulka: `{"type":"table","title":"Sloveso sein","columns":["Osoba","Tvar"],"rows":[["ich","bin"],["du","bist"]]}`. Alespoň jeden sloupec i řádek; každý řádek musí mít stejný počet buněk jako záhlaví. Buňky jsou řetězce. Volitelné `caption` je popisek tabulky.
3. SVG obrázek: `{"type":"svg","title":"Schéma","alt":"Popis obrázku pro čtečku","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 80\"><text x=\"20\" y=\"45\">Ich bin Anna.</text></svg>"}`. `alt` je povinný. Volitelné `caption` je viditelný popisek. SVG musí být platné XML s kořenem `<svg>`, atributem `xmlns="http://www.w3.org/2000/svg"` a koncem `</svg>`, nejvýše milion znaků. Bez XML deklarace, DOCTYPE, ENTITY, skriptů, externích souborů a písem. Uvozovky uvnitř JSON řetězce escapuj.

Pro běžnou teorii preferuj krátké tematické texty a tabulky. Při vypnuté teorii pole vynech; její obsah kvůli tomu nepřesouvej na kartičky ani do nápověd.

## Úplný příklad platného balíčku

Následující příklad ukazuje formát. Obsah a počet otázek přizpůsob mému zadání, neomezuj výsledek na ukázkové dvě otázky.

```json
{
  "schemaVersion": 1,
  "lessons": [
    {
      "id": "de.ukazka.predstavovani.karticky",
      "version": 1,
      "title": "Představování – kartičky",
      "description": "Základní fráze při seznamování.",
      "language": "Němčina",
      "level": "A1",
      "type": "flashcards",
      "theory": [
        {"type": "text", "title": "Jak říct své jméno", "text": "Ich heiße znamená jmenuji se."},
        {"type": "table", "columns": ["Osoba", "heißen"], "rows": [["ich", "heiße"], ["du", "heißt"]]}
      ],
      "items": [
        {"id": "jmeno", "front": "Jmenuji se Anna.", "back": "Ich heiße Anna."}
      ]
    },
    {
      "id": "de.ukazka.predstavovani.doplnovani",
      "version": 1,
      "title": "Představování – doplňování",
      "description": "Doplň správný slovesný tvar.",
      "language": "Němčina",
      "level": "A1",
      "type": "fill-in-the-blank",
      "theory": [
        {"type": "text", "title": "Jak říct své jméno", "text": "Ich heiße znamená jmenuji se."},
        {"type": "table", "columns": ["Osoba", "heißen"], "rows": [["ich", "heiße"], ["du", "heißt"]]}
      ],
      "items": [
        {
          "id": "jmeno",
          "prompt": "Ich ___ Anna.",
          "acceptedAnswers": ["heiße", "heisse"],
          "hint": "Jmenuji se Anna. Doplň tvar slovesa heißen.",
          "explanation": "Pro osobu ich má sloveso heißen tvar heiße."
        }
      ]
    }
  ]
}
```

## Aktualizace existujících lekcí

Pokud dodám původní JSON k úpravě, zachovej ID lekcí i nezměněných otázek a zvyš `version` dotčených lekcí. Stejná nebo starší verze se při importu přeskočí. Aktualizace zachová zvládnutí obsahově nezměněných otázek; změna zadání nebo seznamu odpovědí může jejich zvládnutí resetovat. Pouhá změna teorie zachová zvládnutí otázek. Nevytvářej nové ID lekce jen proto, abys aktualizaci obešel.

## Kontrola před odevzdáním

Ověř platnost JSONu, `schemaVersion: 1`, neprázdné lekce a otázky, jedinečnost ID, správný typ i odpovídající pole, kladné celočíselné verze, právě jednu mezeru `___` v každé doplňovací větě a úplné seznamy správných variant. Zkontroluj jazykovou správnost, přirozenost vět a shodu počtu otázek se zadáním. Nevymýšlej další typy cvičení ani nepodporované formáty teorie.

Samostatně proveď kontrolu oddělení obsahu:

- Při požadavku na oba typy skutečně existují dvě samostatné lekce s různými ID a správnými typy.
- Každá kartička má jediný učební cíl, stručné zadání a stručnou odpověď; neobsahuje odstavce teorie ani další úkol.
- Každý `prompt` je jen doplňovací věta a každý prvek `acceptedAnswers` je jen chybějící část věty.
- Nápověda před odpovědí neobsahuje hotové řešení. Vysvětlení po odpovědi se týká dané otázky a je krátké.
- Obecný výklad a tabulky jsou v `lesson.theory`, a to i u lekce s kartičkami. Vypnutá teorie se vynechala, nenahradila ji dlouhá kartička.

Pokud některý bod neplatí, před odevzdáním obsah rozděl a oprav.

Hotový `.json` uživatel vybere přes tlačítko Přidat lekce. Více souborů může importovat najednou; lekce a pokrok pak zůstanou v jeho prohlížeči.
