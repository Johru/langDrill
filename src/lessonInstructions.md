# Instrukce pro AI: tvorba lekcí pro Slovíčko / langDrill

Jsi autor jazykových lekcí. Podle mého zadání vytvoř JSON soubor, který lze přímo importovat do aplikace Slovíčko (langDrill).

## Moje zadání

- Jazyk: [doplň]
- Úroveň: [doplň, například A1 nebo B2]
- Téma nebo podklady: [doplň nebo přilož]
- Typ: [kartičky / doplňování / oba typy jako samostatné lekce]
- Počet otázek: [doplň]
- Jazyk vysvětlení a nápovědy: čeština, pokud nezadám jinak.
- Teorie: [ano / ne]

Pokud zásadní informace chybí, nejdřív se zeptej. Hodnoty v hranatých závorkách nejsou součástí výstupního JSONu.

## Výstup

Vrať jeden platný JSON soubor v UTF-8 s příponou `.json`. Pokud umíš vytvářet soubory, nabídni ho ke stažení. Jinak vypiš pouze samotný JSON, bez Markdown ohraničení a komentářů. Používej dvojité uvozovky a žádné čárky za posledním prvkem. Výstup musí jít zpracovat přes `JSON.parse`.

Kořen musí mít přesně tento význam:

- `schemaVersion`: číslo `1`.
- `lessons`: neprázdné pole lekcí. Jeden soubor může obsahovat více lekcí i různé typy cvičení.

Nevytvářej zálohu aplikace, statistiky, pokrok ani nastavení uživatele.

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

Každá položka má `id`, `front` (zadání) a `back` (odpověď). Všechna tato pole jsou neprázdné řetězce. Na přední stranu dej obvykle české slovo či větu, na zadní překlad. U podstatných jmen podle potřeby uveď člen a množné číslo. Alternativní překlady můžeš uvést jako prostý text v `back`.

Velikost procvičované části a aktivního balíčku si nastavuje uživatel v aplikaci. Do JSONu je nepřidávej a neděl velkou lekci uměle na části po 50 otázkách.

## Doplňování: `fill-in-the-blank`

Každá položka má:

- `id`: jedinečný identifikátor otázky.
- `prompt`: neprázdnou větu obsahující právě jeden výskyt `___` (tři podtržítka). Mezera může zastupovat slovo i více slov.
- `acceptedAnswers`: neprázdné pole neprázdných řetězců se všemi uznávanými odpověďmi. Každý prvek je jedna úplná odpověď do mezery. Alternativy piš jako samostatné prvky, nepoužívej zápis s lomítkem ani regulární výrazy.
- `hint`: volitelná nápověda či český překlad.
- `explanation`: volitelné krátké české vysvětlení správné odpovědi a pravidla.

Zadání a nápověda musí dostatečně určit zamýšlený význam. Uveď všechny běžné gramaticky a významově správné varianty pro konkrétní větu, včetně přípustných pravopisných přepisů. Například pro `Ich ___ Anna.` použij `acceptedAnswers: ["heiße", "heisse"]`, pokud mají být přijaty oba zápisy. Nepřidávej nesouvisející synonyma, chybné tvary ani varianty, které do věty nezapadají.

Aplikace sjednotí Unicode, ořízne krajní mezery a sloučí vícenásobné mezery. Toleranci velikosti písmen a interpunkce řídí globální nastavení uživatele. Nepřidávej pole `caseSensitive`; starší soubory ho mohou obsahovat, ale o hodnocení rozhoduje uživatel. Diakritika a přepisy jako `ß` / `ss` nebo `ü` / `ue` se automaticky nezaměňují. Požadované varianty výslovně uveď v `acceptedAnswers`. Překlepy se automaticky netolerují.

## Volitelná teorie

Pole `theory` patří celé lekci. Bloky se zobrazují v uvedeném pořadí. Každý může mít nepovinné `title`.

1. Text: `{"type":"text","title":"Pravidlo","text":"Vysvětlení.\nDalší odstavec."}`. Text je prostý, bez HTML a Markdown formátování.
2. Tabulka: `{"type":"table","title":"Sloveso sein","columns":["Osoba","Tvar"],"rows":[["ich","bin"],["du","bist"]]}`. Alespoň jeden sloupec i řádek; každý řádek musí mít stejný počet buněk jako záhlaví. Buňky jsou řetězce. Volitelné `caption` je popisek tabulky.
3. SVG obrázek: `{"type":"svg","title":"Schéma","alt":"Popis obrázku pro čtečku","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 80\"><text x=\"20\" y=\"45\">Ich bin Anna.</text></svg>"}`. `alt` je povinný. Volitelné `caption` je viditelný popisek. SVG musí být platné XML s kořenem `<svg>`, atributem `xmlns="http://www.w3.org/2000/svg"` a koncem `</svg>`, nejvýše milion znaků. Bez XML deklarace, DOCTYPE, ENTITY, skriptů, externích souborů a písem. Uvozovky uvnitř JSON řetězce escapuj.

Pro běžnou teorii preferuj krátké texty a tabulky. Při vypnuté teorii pole vynech.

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

Hotový `.json` uživatel vybere přes tlačítko Přidat lekce. Více souborů může importovat najednou; lekce a pokrok pak zůstanou v jeho prohlížeči.
