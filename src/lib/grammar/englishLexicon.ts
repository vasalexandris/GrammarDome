import { buildFullVerbParadigms } from "./paradigmGenerator";
import { LexiconEntry } from "./greekLexicon";

function form(
  id: string,
  f: string,
  label: string,
  meaning: string,
  example: string,
  features: LexiconEntry["paradigms"][number]["forms"][number]["features"] = {}
) {
  return { id, form: f, label, meaning, example, features };
}

export const ENGLISH_LEXICON: Record<string, LexiconEntry> = {
  yesterday: {
    language: "en",
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα (Time Adverb)",
    semanticDimension: "time",
    semanticSubcategory: "Παρελθοντικός Δείκτης",
    lemma: "yesterday",
    root: "geostran + dæg (Old English)",
    etymology:
      "Από το αρχαίο αγγλικό «ġeostrandæġ» (η προηγούμενη ημέρα), με ινδοευρωπαϊκή ρίζα *dʰǵʰyés — συγγενές με το ελληνικό «χθες»!",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (παρελθοντικός δείκτης)",
    currentFeatures: {
      "Part of Speech": "Adverb (Time)",
      "Inflection": "Invariable (Άκλιτο)",
      "Reference": "The day before today",
    },
    senses: [
      {
        id: "en-yest-1",
        definition: "On the day before today (την προηγούμενη ημέρα).",
        register: "καθημερινό",
        example: "Yesterday I went for a walk.",
      },
      {
        id: "en-yest-2",
        definition: "As a noun: the recent past (το πρόσφατο παρελθόν).",
        register: "λόγιο",
        example: "All our yesterdays.",
      },
    ],
    paradigms: [],
    synonyms: [{ word: "the day before", nuance: "περιφραστικό" }],
    antonyms: [{ word: "tomorrow" }, { word: "today" }],
    collocations: [
      {
        phrase: "yesterday evening",
        partnerWord: "evening",
        partnerPos: "Noun",
        frequencyScore: 91,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Χθες το βράδυ.",
        example: "Yesterday evening it rained heavily.",
      },
    ],
    paradoxes: [
      {
        title: "Κοινή Ινδοευρωπαϊκή ρίζα με το ελληνικό «χθες»",
        description:
          "Το αγγλικό «yester-» (όπως και το γερμανικό «gestern» και το λατινικό «heri») προέρχεται από την ίδια πρωτοϊνδοευρωπαϊκή ρίζα *dʰǵʰyés με το ελληνικό «χθες».",
        category: "ετυμολογία",
      },
    ],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "χθες / χτες",
        structuralNote:
          "Και στις δύο γλώσσες λειτουργεί ως χρονικό επίρρημα στην αρχή της πρότασης για να στήσει το παρελθοντικό πλαίσιο.",
      },
    ],
  },

  today: {
    language: "en",
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα (Time Adverb)",
    semanticDimension: "time",
    semanticSubcategory: "Παροντικός Δείκτης",
    lemma: "today",
    root: "tō + dæġ (Old English)",
    etymology: "Από σύνθεση πρόθεσης «to» + «day» (αυτή την ημέρα) — ακριβώς όπως το ελληνικό «σήμερα» (< τῇδε ἡμέρᾳ).",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (παροντικός δείκτης)",
    currentFeatures: { "Part of Speech": "Adverb (Time)", Inflection: "Invariable" },
    senses: [
      {
        id: "en-today-1",
        definition: "On or during this present day (κατά τη σημερινή ημέρα).",
        register: "καθημερινό",
        example: "Today I want to go out.",
      },
    ],
    paradigms: [],
    synonyms: [{ word: "nowadays", nuance: "ευρύτερο παρόν" }],
    antonyms: [{ word: "yesterday" }, { word: "tomorrow" }],
    collocations: [],
    paradoxes: [],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "σήμερα",
        structuralNote: "Παράλληλη ετυμολογική σύνθεση: to-day ↔ σή-μερα (αυτή η μέρα).",
      },
    ],
  },

  went: {
    language: "en",
    pos: "verb",
    posLabel: "Ρήμα (Irregular Verb)",
    semanticDimension: "space",
    semanticSubcategory: "Κίνηση & Μετατόπιση",
    lemma: "go",
    root: "gān / wendan (suppletive!)",
    etymology:
      "Το «go» προέρχεται από το Old English «gān», ενώ ο αόριστος «went» προέρχεται από το εντελώς διαφορετικό ρήμα «wendan» (στρέφω, πορεύομαι)!",
    currentFormSummary: "Simple Past (Αόριστος) · 1st/2nd/3rd person",
    currentFeatures: {
      Lemma: "go",
      Tense: "Simple Past (Αόριστος)",
      Type: "Suppletive Irregular Verb",
    },
    senses: [
      {
        id: "en-go-1",
        definition: "Move from one place to another (μετακινούμαι προς έναν τόπο).",
        register: "καθημερινό",
        example: "Yesterday I went to the park.",
      },
      {
        id: "en-go-2",
        definition: "Light-verb / phrasal construction (πήγα βόλτα / βγαίνω έξω).",
        register: "καθημερινό",
        example: "Yesterday I went for a walk.",
      },
    ],
    paradigms: buildFullVerbParadigms({
      idPrefix: "en-go",
      lemma: "go",
      present: ["I go", "you go", "he/she/it goes", "we go", "you go", "they go"],
      imperfect: [
        "I was going",
        "you were going",
        "he/she/it was going",
        "we were going",
        "you were going",
        "they were going",
      ],
      aorist: ["I went", "you went", "he/she/it went", "we went", "you went", "they went"],
      subjunctiveAorist: ["I go", "you go", "he/she/it go", "we go", "you go", "they go"],
      perfectBase: "gone (have/had)",
      imperative: { sg2: "go!", pl2: "go!" },
      customExamples: {
        "Αόριστος-α'-Ενικός": "Yesterday I went for a walk.",
        "Μέλλων-α'-Ενικός": "Tomorrow I will go out.",
      },
    }).map((group) => {
      if (group.groupTitle.includes("Μέλλων")) {
        return {
          ...group,
          forms: group.forms.map((f) => ({
            ...f,
            form: f.form.replace("θα ", "will "),
          })),
        };
      }
      if (group.groupTitle.includes("Υποτακτική")) {
        return {
          ...group,
          forms: group.forms.map((f) => ({
            ...f,
            form: f.form.replace("να ", "to "),
          })),
        };
      }
      if (group.groupTitle.includes("Παρακείμενος")) {
        return {
          ...group,
          forms: group.forms.map((f) => ({
            ...f,
            form: f.form
              .replace("έχω πάει", "I have gone")
              .replace("έχεις ", "you have ")
              .replace("έχει ", "he/she has ")
              .replace("έχουμε ", "we have ")
              .replace("έχετε ", "you have ")
              .replace("έχουν ", "they have ")
              .replace("έχω ", "I have ")
              .replace(" (have/had)", ""),
          })),
        };
      }
      if (group.groupTitle.includes("Υπερσυντέλικος")) {
        return {
          ...group,
          forms: group.forms.map((f) => ({
            ...f,
            form: f.form
              .replace("είχα ", "I had ")
              .replace("είχες ", "you had ")
              .replace("είχε ", "he/she had ")
              .replace("είχαμε ", "we had ")
              .replace("είχατε ", "you had ")
              .replace("είχαν ", "they had ")
              .replace(" (have/had)", ""),
          })),
        };
      }
      return group;
    }),
    synonyms: [{ word: "walk" }, { word: "move" }, { word: "travel" }],
    antonyms: [{ word: "come" }, { word: "stay" }],
    collocations: [
      {
        phrase: "go for a walk",
        partnerWord: "walk",
        partnerPos: "Noun",
        frequencyScore: 95,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Πάω μια βόλτα.",
        example: "Yesterday I went for a walk.",
      },
      {
        phrase: "go out",
        partnerWord: "out",
        partnerPos: "Adverb/Particle",
        frequencyScore: 96,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Βγαίνω έξω.",
        example: "Today I want to go out.",
      },
    ],
    paradoxes: [
      {
        title: "Ετεροκλησία θέματος (Suppletion): go → went",
        description:
          "Ακριβώς όπως το ελληνικό «πηγαίνω → πήγα», έτσι και το αγγλικό «go» δανείζεται τον αόριστό του («went») από άλλο αρχαίο ρήμα (*wendan*).",
        category: "μορφολογία",
      },
    ],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "πηγαίνω → πήγα",
        structuralNote:
          "Και οι δύο γλώσσες εμφανίζουν ετεροκλησία στον αόριστο (go/went ↔ πηγαίνω/πήγα) και χτίζουν το «πάω βόλτα» με ελαφρύ ρήμα (went for a walk ↔ πήγα μια βόλτα).",
      },
    ],
  },

  walk: {
    language: "en",
    pos: "noun",
    posLabel: "Ουσιαστικό / Ρήμα (Noun / Verb)",
    semanticDimension: "manner",
    semanticSubcategory: "Δράση & Γεγονός (Conversion)",
    lemma: "walk",
    root: "wealcan (Old English: κυλώ / περιπατώ)",
    etymology: "Από το Old English «wealcan». Στα σύγχρονα Αγγλικά λειτουργεί αυτούσιο και ως ρήμα και ως ουσιαστικό.",
    currentFormSummary: "Ουσιαστικό (Singular) · ή Ρήμα (Base form)",
    currentFeatures: {
      "Part of Speech": "Noun (countable) / Verb",
      "Number": "Singular",
    },
    senses: [
      {
        id: "en-walk-1",
        definition: "An act of traveling on foot for exercise or pleasure (περίπατος / βόλτα).",
        register: "καθημερινό",
        example: "Yesterday I went for a walk.",
      },
      {
        id: "en-walk-2",
        definition: "Verb: move at a regular pace by lifting and setting down each foot.",
        register: "καθημερινό",
        example: "I walk to work every morning.",
      },
    ],
    paradigms: [
      {
        groupTitle: "Ουσιαστική Κλίση (Noun)",
        forms: [
          form("wk-sg", "a / the walk", "Ενικός", "Ένας περίπατος.", "We took a long walk.", { number: "Ενικός", case: "Ονομαστική" }),
          form("wk-pl", "walks", "Πληθυντικός", "Πολλοί περίπατοι.", "Evening walks are relaxing.", { number: "Πληθυντικός", case: "Ονομαστική" }),
        ],
      },
    ],
    synonyms: [{ word: "stroll" }, { word: "hike" }],
    antonyms: [{ word: "run" }, { word: "stay" }],
    collocations: [
      {
        phrase: "go for a walk",
        partnerWord: "go",
        partnerPos: "Verb",
        frequencyScore: 95,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Πάω μια βόλτα.",
        example: "Yesterday I went for a walk.",
      },
    ],
    paradoxes: [
      {
        title: "Zero-Derivation (Μορφολογική Ταύτιση Ονόματος & Ρήματος)",
        description:
          "Ενώ τα Ελληνικά διαχωρίζουν αυστηρά «βόλτα» (ουσ.) από «βολτάρω» (ρήμα), τα Αγγλικά χρησιμοποιούν την ίδια μορφή «walk» και ως ουσιαστικό και ως ρήμα.",
        category: "μορφολογία",
      },
    ],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "βόλτα / περίπατος",
        structuralNote: "Αντιστοιχεί στο ελληνικό «βόλτα» μέσα στη σύμφραση «went for a walk ↔ πήγα μια βόλτα».",
      },
    ],
  },

  good: {
    language: "en",
    pos: "adjective",
    posLabel: "Επίθετο (Irregular Adjective)",
    semanticDimension: "manner",
    semanticSubcategory: "Αξιολόγηση & Ποιότητα",
    lemma: "good",
    root: "gōd (Proto-Germanic)",
    etymology: "Από το Old English «gōd». Τα παραθετικά του προέρχονται από διαφορετική ρίζα (*bat-).",
    currentFormSummary: "Positive Adjective (Θετικός βαθμός · Άκλιτο σε γένος/πτώση)",
    currentFeatures: { "Part of Speech": "Adjective", Degree: "Positive", Inflection: "Invariable" },
    senses: [
      {
        id: "en-good-1",
        definition: "Of high quality, moral standard, or positive value (καλός).",
        register: "καθημερινό",
        example: "My good friend wrote a long letter.",
      },
    ],
    degrees: {
      positive: { form: "good", articleExample: "a good friend" },
      comparative: {
        analytic: "—",
        synthetic: "better",
        shortForm: "better (adverb)",
        example: "This route is better than the old one.",
      },
      superlative: {
        relative: "the best",
        absolute: "very good / excellent",
        shortForm: "best (adverb)",
        example: "It is the best way to learn grammar.",
      },
      adverbialForm: "well (positive) · better (comparative) · best (superlative)",
    },
    paradigms: [
      {
        groupTitle: "Παραθετικά (Degrees of Comparison)",
        forms: [
          form("gd-pos", "good", "Θετικός βαθμός", "Βασική ποιότητα.", "A good friend.", { degree: "Θετικός" }),
          form("gd-cmp", "better", "Συγκριτικός βαθμός", "Ανώμαλος συγκριτικός (όχι *gooder).", "A better idea.", { degree: "Συγκριτικός" }),
          form("gd-sup", "the best", "Υπερθετικός βαθμός", "Ανώμαλος υπερθετικός (όχι *goodest).", "The best example.", { degree: "Υπερθετικός" }),
        ],
      },
    ],
    synonyms: [{ word: "great" }, { word: "excellent" }],
    antonyms: [{ word: "bad" }],
    collocations: [
      {
        phrase: "good friend",
        partnerWord: "friend",
        partnerPos: "Noun",
        frequencyScore: 92,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Καλός φίλος.",
        example: "My good friend wrote a long letter.",
      },
    ],
    paradoxes: [
      {
        title: "Ανώμαλα Παραθετικά: good → better → best",
        description: "Όπως και το ελληνικό «καλός → καλύτερος → άριστος», το «good» χρησιμοποιεί ετερόκλητο θέμα (*bat-) για συγκριτικό και υπερθετικό.",
        category: "μορφολογία",
      },
    ],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "καλός, -ή, -ό → καλύτερος → άριστος",
        structuralNote: "Ενώ το ελληνικό «καλός» κλίνεται σε 24 τύπους (γένος × αριθμός × πτώση), το αγγλικό «good» είναι άκλιτο.",
      },
    ],
  },

  want: {
    language: "en",
    pos: "verb",
    posLabel: "Ρήμα (Modal-like Verb)",
    semanticDimension: "modality",
    semanticSubcategory: "Βούληση & Πρόθεση",
    lemma: "want",
    root: "vanta (Old Norse: στερούμαι / επιθυμώ)",
    currentFormSummary: "Present Simple · Base form",
    currentFeatures: { Lemma: "want", Tense: "Present Simple" },
    senses: [
      {
        id: "en-want-1",
        definition: "Have a desire to possess or do something (θέλω).",
        register: "καθημερινό",
        example: "Today I want to go out.",
      },
    ],
    paradigms: [
      {
        groupTitle: "Κλίση Ρήματος",
        forms: [
          form("wt-1s", "I want", "Ενεστώτας · α' ενικό", "Παροντική επιθυμία.", "I want to go out.", { tense: "Ενεστώτας", person: "α'", number: "Ενικός" }),
          form("wt-3s", "he/she wants", "Ενεστώτας · γ' ενικό", "Μοναδική κατάληξη -s στον αγγλικό ενεστώτα!", "She wants to learn.", { tense: "Ενεστώτας", person: "γ'", number: "Ενικός" }),
          form("wt-pst", "wanted", "Αόριστος (Past)", "Ομαλός αόριστος σε -ed.", "I wanted to help.", { tense: "Αόριστος", person: "α'", number: "Ενικός" }),
        ],
      },
    ],
    synonyms: [{ word: "wish" }, { word: "desire" }],
    antonyms: [{ word: "refuse" }],
    collocations: [
      {
        phrase: "want to",
        partnerWord: "to",
        partnerPos: "Particle",
        frequencyScore: 98,
        frequencyLabel: "Πολύ υψηλή",
        meaning: "Θέλω να.",
        example: "Today I want to go out.",
      },
    ],
    paradoxes: [],
    crossLinguistic: [
      {
        targetLanguage: "el",
        languageName: "Ελληνικά",
        equivalent: "θέλω",
        structuralNote: "«want to» ↔ «θέλω να» (απαρέμφατο vs υποτακτική).",
      },
    ],
  },
};
