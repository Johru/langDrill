# AI instructions: creating lessons for Slovíčko / langDrill

You are a language lesson author. Follow my request to create a JSON file that can be imported directly into Slovíčko (langDrill).

## My request

- Language to practice: [fill in]
- Level: [fill in, for example A1 or B2]
- Topic or source material: [describe or attach]
- Exercise type: [flashcards / fill in the blanks / both as separate lessons]
- Number of questions per exercise type: [specify separately for flashcards and fill-in-the-blank lessons when requesting both]
- Language of explanations and hints: English unless I request otherwise.
- Include theory: [yes / no]

Ask first if essential information is missing. Bracketed placeholders are not part of the output JSON.

## Output

Return one valid UTF-8 JSON file with a `.json` extension. Offer it as a download if you can create files. Otherwise output only the JSON, without Markdown fences or comments. Use double quotes and no trailing commas. The result must be readable by `JSON.parse`.

The root object must contain:

- `schemaVersion`: the number `1`.
- `lessons`: a nonempty array of lessons. One file may contain several lessons and different exercise types.

Do not generate an app backup, statistics, progress or user settings.

## Keep exercises, hints and theory separate

Follow this separation even if my source material mixes vocabulary, examples and grammar. Sort the content by purpose before generating JSON.

- Each lesson (a module in `lessons`) has exactly ONE exercise type. For flashcards and fill-in-the-blank exercises on the same topic, create TWO separate lesson objects with different IDs and titles, such as “Introductions – flashcards” and “Introductions – fill in the blanks”. Both may be in one JSON file; two separate files are not required.
- `flashcards.items` contains only `front` / `back` pairs. `fill-in-the-blank.items` contains only questions with `prompt` / `acceptedAnswers`, optionally with `hint` / `explanation`. Never combine these formats in an item or mix item types within a lesson.
- Theory is separate content in the lesson-level `theory` array, alongside `items`. The app displays it in a separate “Help and theory” panel. Do not put theory inside questions or answers. Do not invent a third lesson type named `theory`; it is not supported.
- If both modules need the same theory, include the relevant `theory` blocks in each lesson. References to another lesson's theory and custom fields for shared theory are not supported.

| Purpose | Field | Scope and display timing |
| --- | --- | --- |
| What the learner should recall | Flashcard `front` | One concise question before flipping. |
| Flashcard answer | Flashcard `back` | One concise answer after flipping. |
| Sentence to complete | Fill-in question `prompt` | Only a sentence with one `___` blank. |
| Accepted answers | Fill-in question `acceptedAnswers` | Only text that fits into the blank. |
| Help for a particular question | Fill-in question `hint` | At most one short sentence, visible before answering. |
| Why the answer is correct | Fill-in question `explanation` | One or two short sentences, shown after checking. |
| Grammar, reference tables and further examples | Lesson `theory` | Separate text, table or SVG blocks in the theory panel. |

Practice ONE thing per flashcard. Do not pack a translation, a fill-in question, a hint, a grammar table and an explanation onto the same card. Split longer content into separate questions and theory.

## Lesson fields

- `id`: a nonempty, globally unique and stable identifier, for example `de.jane.introductions.flashcards`. Use a different ID for each topic or exercise type. Choose your own unique prefix for a new independent bundle.
- `version`: a positive integer; use `1` for a new lesson.
- `title`: a nonempty, readable title.
- `description`: a short description of the content.
- `language`: the language being practiced, for example `German`.
- `level`: the level, for example `A1`.
- `type`: exactly `flashcards` or `fill-in-the-blank`.
- `items`: a nonempty array of questions matching the lesson type.
- `theory`: an optional array of theory blocks described below.

Each question has a nonempty `id` unique within its lesson. Questions may appear in random order, so each must make sense on its own.

## Flashcards: `flashcards`

Each item has only `id`, `front` (question) and `back` (answer). All three are nonempty strings. Typically put a word or one short sentence in the learner's source language on the front and its translation on the back. Keep both sides quick to read, without paragraphs or lists. For nouns, an article and a short plural form may be included in the answer. Include at most a few direct translation alternatives; put longer explanations in `theory`.

Good: `front` = “My name is Anna.”; `back` = “Ich heiße Anna.”. Put the conjugation rule for heißen in the lesson's `theory`.

Bad: `back` = “Ich heiße Anna. — Hint: use heißen. — Grammar: ich heiße, du heißt, er heißt… — Fill in: Ich ___ Anna.”. Split this into a concise flashcard, a separate fill-in lesson and theory.

Flashcards do not support `hint` or `explanation` fields. If context is essential to distinguish meanings, add only the briefest clarification to `front`. Put general tips and explanations in `theory` rather than making a long back side.

The user sets the practice section size and active deck size in the app. Do not add these settings to the JSON or artificially split a large lesson into 50-question lessons.

## Fill-in-the-blank questions: `fill-in-the-blank`

Each item has:

- `id`: a unique question identifier.
- `prompt`: only a nonempty sentence containing exactly one `___` marker (three underscores). The blank may represent one or more words. Do not append a translation, hint, solution, explanation or another task.
- `acceptedAnswers`: a nonempty array of nonempty strings containing all accepted answers. Each element is one complete answer for the blank. Put alternatives in separate elements; do not use slash notation or regular expressions.
- `hint`: an optional hint or translation, at most one short sentence. It helps establish the meaning or requested form without revealing the completed answer. It is visible before checking; do not put a solution explanation or general grammar lesson here.
- `explanation`: an optional explanation of this particular answer, in one or two short sentences. It appears after checking. Put the full rule, other conjugations, exceptions and examples in `theory`.

Never include labels such as “Correct answer:”, the entire completed sentence (unless the blank represents the entire sentence), explanatory parentheses or paragraphs in `acceptedAnswers`. Each element must fit directly into `___` to make a correct sentence.

Make the sentence and hint specific enough to establish the intended meaning. Include all common grammatical and contextually correct variants, including allowed spelling alternatives. For example, for `Ich ___ Anna.`, use `acceptedAnswers: ["heiße", "heisse"]` if both spellings should be accepted. Do not add unrelated synonyms, incorrect forms or alternatives that do not fit the sentence.

The app normalizes Unicode, trims surrounding whitespace and collapses repeated whitespace. Letter case and punctuation tolerance are global user preferences. Do not add `caseSensitive`; older files may contain it, but the user's setting controls checking. Accents and spelling substitutions such as `ß` / `ss` or `ü` / `ue` are not automatically equivalent. Include desired alternatives explicitly in `acceptedAnswers`. Typos are not automatically accepted.

## Optional theory

The `theory` array belongs to the entire lesson, not an individual question. In JSON, it is a sibling of `items`, never part of `front`, `back`, `prompt`, `hint` or `explanation`. Use it for explanations, rules, conjugation tables, exceptions and further examples. Blocks appear in array order. Each may have an optional `title`.

1. Text: `{"type":"text","title":"Rule","text":"Explanation.\nAnother paragraph."}`. Use plain text, without HTML or Markdown formatting.
2. Table: `{"type":"table","title":"The verb sein","columns":["Person","Form"],"rows":[["ich","bin"],["du","bist"]]}`. Include at least one column and row. Every row must have the same number of cells as the header. Cells are strings. An optional `caption` labels the table.
3. SVG image: `{"type":"svg","title":"Diagram","alt":"Image description for screen readers","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 80\"><text x=\"20\" y=\"45\">Ich bin Anna.</text></svg>"}`. `alt` is required. An optional `caption` is a visible caption. SVG must be valid XML with an `<svg>` root, `xmlns="http://www.w3.org/2000/svg"`, a closing `</svg>` and at most one million characters. No XML declaration, DOCTYPE, ENTITY, scripts, external files or fonts. Escape quotes inside JSON strings.

Prefer short thematic text blocks and tables. If theory is disabled, omit the field; do not move its content onto flashcards or into hints.

## Complete valid bundle example

This example demonstrates the format. Adapt the content and number of questions to my request; do not limit the result to the two sample questions.

```json
{
  "schemaVersion": 1,
  "lessons": [
    {
      "id": "de.example.introductions.flashcards",
      "version": 1,
      "title": "Introductions – flashcards",
      "description": "Basic phrases for meeting people.",
      "language": "German",
      "level": "A1",
      "type": "flashcards",
      "theory": [
        {"type": "text", "title": "Saying your name", "text": "Ich heiße means my name is."},
        {"type": "table", "columns": ["Person", "heißen"], "rows": [["ich", "heiße"], ["du", "heißt"]]}
      ],
      "items": [
        {"id": "name", "front": "My name is Anna.", "back": "Ich heiße Anna."}
      ]
    },
    {
      "id": "de.example.introductions.fill-in",
      "version": 1,
      "title": "Introductions – fill in the blanks",
      "description": "Fill in the correct verb form.",
      "language": "German",
      "level": "A1",
      "type": "fill-in-the-blank",
      "theory": [
        {"type": "text", "title": "Saying your name", "text": "Ich heiße means my name is."},
        {"type": "table", "columns": ["Person", "heißen"], "rows": [["ich", "heiße"], ["du", "heißt"]]}
      ],
      "items": [
        {
          "id": "name",
          "prompt": "Ich ___ Anna.",
          "acceptedAnswers": ["heiße", "heisse"],
          "hint": "My name is Anna. Fill in a form of heißen.",
          "explanation": "For ich, the verb heißen takes the form heiße."
        }
      ]
    }
  ]
}
```

## Updating existing lessons

If I provide an existing JSON file for editing, keep lesson IDs and the IDs of unchanged questions, and increase `version` for affected lessons. Imports skip the same or older versions. Updates preserve mastery for questions with unchanged content; changing a question or its accepted answers may reset that question's mastery. Theory-only changes preserve question mastery. Do not invent a new lesson ID just to bypass the update process.

## Check before delivery

Verify valid JSON, `schemaVersion: 1`, nonempty lessons and questions, unique IDs, matching exercise types and fields, positive integer versions, exactly one `___` blank per fill-in sentence and complete lists of accepted variants. Check language accuracy, natural wording and the requested number of questions. Do not invent exercise types or unsupported theory formats.

Also check content separation:

- If both types were requested, there are two separate lessons with distinct IDs and correct types.
- Each flashcard has one learning goal, a concise question and a concise answer, without theory paragraphs or extra tasks.
- Each `prompt` contains only the sentence to complete; each `acceptedAnswers` element contains only the missing part.
- A hint shown before answering does not reveal the completed answer. The explanation shown afterward is short and specific to the question.
- General explanations and tables are in the lesson's `theory`, including in flashcard lessons. Disabled theory is omitted, not replaced by a long flashcard.

If any check fails, separate the content and correct it before delivery.

The user imports the finished `.json` with Add lessons. Multiple files can be imported at once; lessons and progress then remain in their browser.
