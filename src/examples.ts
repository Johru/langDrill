export const example = {
  "schemaVersion": 1,
  "lessons": [
    {
      "id": "de.greetings.cards",
      "version": 2,
      "title": "První německá slovíčka",
      "language": "Němčina",
      "level": "A1",
      "description": "Pozdravy a zdvořilosti, které využiješ každý den.",
      "type": "flashcards",
      "items": [
        {
          "id": "hello",
          "front": "Ahoj",
          "back": "Hallo"
        },
        {
          "id": "morning",
          "front": "Dobré ráno",
          "back": "Guten Morgen"
        },
        {
          "id": "day",
          "front": "Dobrý den",
          "back": "Guten Tag"
        },
        {
          "id": "evening",
          "front": "Dobrý večer",
          "back": "Guten Abend"
        },
        {
          "id": "thanks",
          "front": "Děkuji",
          "back": "Danke"
        },
        {
          "id": "please",
          "front": "Prosím",
          "back": "Bitte"
        },
        {
          "id": "bye",
          "front": "Na shledanou",
          "back": "Auf Wiedersehen"
        },
        {
          "id": "sorry",
          "front": "Promiňte",
          "back": "Entschuldigung"
        }
      ],
      "theory": [
        {
          "type": "text",
          "title": "Pozdravy během dne",
          "text": "Hallo je neformální pozdrav mezi přáteli. V obchodě, při seznamování nebo při zdvořilém oslovení se hodí Guten Tag.\n\nDanke znamená děkuji. Bitte použiješ jako prosím i jako odpověď „není zač“."
        },
        {
          "type": "table",
          "title": "Rychlý přehled",
          "columns": [
            "Německy",
            "Česky",
            "Kdy použít"
          ],
          "rows": [
            [
              "Guten Morgen",
              "Dobré ráno",
              "Ráno"
            ],
            [
              "Guten Tag",
              "Dobrý den",
              "Přes den"
            ],
            [
              "Guten Abend",
              "Dobrý večer",
              "Večer"
            ],
            [
              "Auf Wiedersehen",
              "Na shledanou",
              "Zdvořilé rozloučení"
            ]
          ]
        },
        {
          "type": "svg",
          "title": "Pozdrav podle denní doby",
          "alt": "Tři části dne: ráno s Guten Morgen, den s Guten Tag a večer s Guten Abend.",
          "caption": "Při pozdravu volíme výraz podle denní doby.",
          "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 560 300\"><rect width=\"560\" height=\"300\" rx=\"18\" fill=\"#f1f7f3\"/><g font-family=\"sans-serif\" text-anchor=\"middle\"><path d=\"M65 135H495\" stroke=\"#bfd6c7\" stroke-width=\"3\"/><circle cx=\"100\" cy=\"100\" r=\"25\" fill=\"#f3cd70\"/><circle cx=\"280\" cy=\"75\" r=\"32\" fill=\"#eeb945\"/><path d=\"M449 60a35 35 0 1 0 30 53 31 31 0 0 1-30-53\" fill=\"#7189b3\"/><g fill=\"#28563f\" font-size=\"20\" font-weight=\"bold\"><text x=\"100\" y=\"185\">Ráno</text><text x=\"280\" y=\"185\">Den</text><text x=\"460\" y=\"185\">Večer</text></g><g fill=\"#627d6c\" font-size=\"17\"><text x=\"100\" y=\"225\">Guten Morgen</text><text x=\"280\" y=\"225\">Guten Tag</text><text x=\"460\" y=\"225\">Guten Abend</text></g></g></svg>"
        }
      ]
    },
    {
      "id": "de.sentences.gaps",
      "version": 2,
      "title": "Malé věty, velký začátek",
      "language": "Němčina",
      "level": "A1",
      "description": "Doplň chybějící slovo a hned zjisti, jak se ti daří.",
      "type": "fill-in-the-blank",
      "items": [
        {
          "id": "name",
          "prompt": "Ich ___ Anna.",
          "acceptedAnswers": [
            "heiße",
            "heisse"
          ],
          "hint": "Jmenuji se Anna.",
          "explanation": "Pro „jmenuji se“ použijeme ich heiße."
        },
        {
          "id": "live",
          "prompt": "Ich ___ in Prag.",
          "acceptedAnswers": [
            "wohne"
          ],
          "hint": "Bydlím v Praze.",
          "explanation": "Ich wohne znamená „bydlím“."
        },
        {
          "id": "from",
          "prompt": "Ich komme ___ Tschechien.",
          "acceptedAnswers": [
            "aus"
          ],
          "hint": "Pocházím z Česka.",
          "explanation": "Původ vyjadřujeme předložkou aus."
        },
        {
          "id": "be",
          "prompt": "Du ___ nett.",
          "acceptedAnswers": [
            "bist"
          ],
          "hint": "Jsi milý / milá.",
          "explanation": "Sloveso sein má pro du tvar bist."
        },
        {
          "id": "have",
          "prompt": "Ich ___ einen Hund.",
          "acceptedAnswers": [
            "habe"
          ],
          "hint": "Mám psa.",
          "explanation": "Ich habe znamená „mám“."
        },
        {
          "id": "drink",
          "prompt": "Wir ___ Wasser.",
          "acceptedAnswers": [
            "trinken"
          ],
          "hint": "Pijeme vodu.",
          "explanation": "Pro wir má trinken tvar trinken."
        },
        {
          "id": "morning",
          "prompt": "Guten ___!",
          "acceptedAnswers": [
            "Morgen"
          ],
          "hint": "Dobré ráno!",
          "caseSensitive": true,
          "explanation": "Morgen je podstatné jméno, píše se s velkým M."
        },
        {
          "id": "thanks",
          "prompt": "Vielen ___!",
          "acceptedAnswers": [
            "Dank"
          ],
          "hint": "Mnohokrát děkuji!",
          "caseSensitive": true,
          "explanation": "Ustálený výraz je Vielen Dank!"
        }
      ],
      "theory": [
        {
          "type": "text",
          "title": "Sloveso se řídí osobou",
          "text": "V jednoduché oznamovací větě stojí určité sloveso na druhém místě. Jeho tvar se mění podle toho, kdo děj vykonává.\n\nIch wohne in Prag. — Bydlím v Praze.\nWir trinken Wasser. — Pijeme vodu."
        },
        {
          "type": "table",
          "title": "Základní slovesné tvary",
          "columns": [
            "Osoba",
            "sein · být",
            "haben · mít",
            "wohnen · bydlet"
          ],
          "rows": [
            [
              "ich · já",
              "bin",
              "habe",
              "wohne"
            ],
            [
              "du · ty",
              "bist",
              "hast",
              "wohnst"
            ],
            [
              "er/sie/es · on/ona/ono",
              "ist",
              "hat",
              "wohnt"
            ],
            [
              "wir · my",
              "sind",
              "haben",
              "wohnen"
            ],
            [
              "ihr · vy",
              "seid",
              "habt",
              "wohnt"
            ],
            [
              "sie/Sie · oni/Vy",
              "sind",
              "haben",
              "wohnen"
            ]
          ]
        },
        {
          "type": "text",
          "title": "Původ a velká písmena",
          "text": "Původ vyjadřujeme předložkou aus: Ich komme aus Tschechien.\n\nNěmecká podstatná jména se píší s velkým počátečním písmenem: Morgen, Dank, Wasser. Je-li u otázky uvedeno, že záleží na velikosti písmen, musíš ji dodržet."
        },
        {
          "type": "svg",
          "title": "Jednoduchá oznamovací věta",
          "alt": "Ich jako podmět, wohne jako sloveso na druhé pozici a in Prag jako zbytek věty.",
          "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 560 230\"><rect width=\"560\" height=\"230\" rx=\"18\" fill=\"#f4f7fb\"/><g font-family=\"sans-serif\" text-anchor=\"middle\"><rect x=\"20\" y=\"50\" width=\"135\" height=\"75\" rx=\"12\" fill=\"#e1eee5\"/><rect x=\"170\" y=\"50\" width=\"190\" height=\"75\" rx=\"12\" fill=\"#dce8f8\"/><rect x=\"375\" y=\"50\" width=\"165\" height=\"75\" rx=\"12\" fill=\"#f7ecd5\"/><g font-size=\"27\" fill=\"#244e3a\" font-weight=\"bold\"><text x=\"87\" y=\"97\">Ich</text><text x=\"265\" y=\"97\">wohne</text><text x=\"457\" y=\"97\">in Prag.</text></g><g font-size=\"17\" fill=\"#718175\"><text x=\"87\" y=\"163\">Podmět</text><text x=\"265\" y=\"163\">Sloveso · 2. místo</text><text x=\"457\" y=\"163\">Zbytek věty</text></g></g></svg>"
        }
      ]
    }
  ]
};
