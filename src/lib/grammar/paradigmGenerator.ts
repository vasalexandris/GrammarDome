import { InflectedForm, ParadigmGroup } from "./types";

interface VerbStemSpec {
  idPrefix: string;
  lemma: string;
  /** 6 persons: [1s, 2s, 3s, 1p, 2p, 3p] */
  present: [string, string, string, string, string, string];
  imperfect: [string, string, string, string, string, string];
  aorist: [string, string, string, string, string, string];
  /** Perfective stem for Υποτακτική & Συνοπτικός Μέλλων, e.g. ["πάω", "πας", "πάει", "πάμε", "πάτε", "πάνε"] */
  subjunctiveAorist: [string, string, string, string, string, string];
  /** Participle / non-finite base for Παρακείμενος & Υπερσυντέλικος, e.g. "πάει" or "γράψει" */
  perfectBase: string;
  imperative?: {
    sg2: string;
    pl2: string;
  };
  customExamples?: Record<string, string>;
}

const PERSONS: Array<{
  person: "α'" | "β'" | "γ'";
  number: "Ενικός" | "Πληθυντικός";
  pronoun: string;
}> = [
  { person: "α'", number: "Ενικός", pronoun: "Εγώ" },
  { person: "β'", number: "Ενικός", pronoun: "Εσύ" },
  { person: "γ'", number: "Ενικός", pronoun: "Αυτός/ή/ό" },
  { person: "α'", number: "Πληθυντικός", pronoun: "Εμείς" },
  { person: "β'", number: "Πληθυντικός", pronoun: "Εσείς" },
  { person: "γ'", number: "Πληθυντικός", pronoun: "Αυτοί/ές/ά" },
];

const HAVE_PRESENT = ["έχω", "έχεις", "έχει", "έχουμε", "έχετε", "έχουν"];
const HAVE_IMPERFECT = ["είχα", "είχες", "είχε", "είχαμε", "είχατε", "είχαν"];

export function buildFullVerbParadigms(spec: VerbStemSpec): ParadigmGroup[] {
  const makeGroup = (
    title: string,
    subtitle: string,
    tense: string,
    mood: string,
    formsArr: string[],
    prefix: string,
    meaningTemplate: (p: string, n: string) => string,
    exampleTemplate: (pronoun: string, f: string) => string
  ): ParadigmGroup => ({
    groupTitle: title,
    subtitle,
    forms: formsArr.map((rawForm, idx): InflectedForm => {
      const { person, number, pronoun } = PERSONS[idx];
      const formStr = prefix ? `${prefix} ${rawForm}` : rawForm;
      const key = `${tense}-${person}-${number}`;
      return {
        id: `${spec.idPrefix}-${tense}-${idx}`,
        form: formStr,
        label: `${tense} · ${mood} · ${person} ${number.toLowerCase()}`,
        features: {
          tense,
          mood,
          voice: "Ενεργητική",
          person,
          number,
        },
        meaning: meaningTemplate(person, number),
        example: spec.customExamples?.[key] || exampleTemplate(pronoun, formStr),
      };
    }),
  });

  const groups: ParadigmGroup[] = [
    makeGroup(
      "Ενεστώτας — Οριστική",
      "Τρέχουσα, διαρκής ή επαναλαμβανόμενη ενέργεια στο παρόν",
      "Ενεστώτας",
      "Οριστική",
      spec.present,
      "",
      (p, n) => `Ενεστώτας (${p} ${n.toLowerCase()}) του «${spec.lemma}»: εκφράζει τρέχουσα ή συνήθη δράση.`,
      (pr, f) => `${pr} ${f.split(" / ")[0].toLowerCase()} τώρα.`
    ),
    makeGroup(
      "Παρατατικός — Οριστική",
      "Εξακολουθητική ή επαναλαμβανόμενη ενέργεια στο παρελθόν",
      "Παρατατικός",
      "Οριστική",
      spec.imperfect,
      "",
      (p, n) => `Παρατατικός (${p} ${n.toLowerCase()}): δείχνει διάρκεια ή επανάληψη στο παρελθόν.`,
      (pr, f) => `${pr} ${f.split(" / ")[0].toLowerCase()} κάθε μέρα.`
    ),
    makeGroup(
      "Αόριστος — Οριστική",
      "Συνοπτική, ολοκληρωμένη ενέργεια στο παρελθόν",
      "Αόριστος",
      "Οριστική",
      spec.aorist,
      "",
      (p, n) => `Αόριστος (${p} ${n.toLowerCase()}): δηλώνει μια ολοκληρωμένη πράξη στο παρελθόν.`,
      (pr, f) => `Χθες ${pr.toLowerCase()} ${f.split(" / ")[0].toLowerCase()}.`
    ),
    makeGroup(
      "Συνοπτικός Μέλλων — Οριστική",
      "Μία ολοκληρωμένη ενέργεια στο μέλλον",
      "Μέλλων",
      "Οριστική",
      spec.subjunctiveAorist,
      "θα",
      (p, n) => `Συνοπτικός Μέλλων (${p} ${n.toLowerCase()}): μελλοντική, συνοπτική πράξη.`,
      (pr, f) => `Αύριο ${pr.toLowerCase()} ${f.split(" / ")[0].toLowerCase()}.`
    ),
    makeGroup(
      "Παρακείμενος — Οριστική",
      "Πράξη που ολοκληρώθηκε με παροντικό αποτέλεσμα ή εμπειρία",
      "Παρακείμενος",
      "Οριστική",
      HAVE_PRESENT.map((h) => `${h} ${spec.perfectBase}`),
      "",
      (p, n) => `Παρακείμενος (${p} ${n.toLowerCase()}): παρελθοντική πράξη με ισχύ στο παρόν.`,
      (pr, f) => `${pr} ${f} ήδη.`
    ),
    makeGroup(
      "Υπερσυντέλικος — Οριστική",
      "Πράξη που είχε ολοκληρωθεί πριν από ένα άλλο παρελθοντικό γεγονός",
      "Υπερσυντέλικος",
      "Οριστική",
      HAVE_IMPERFECT.map((h) => `${h} ${spec.perfectBase}`),
      "",
      (p, n) => `Υπερσυντέλικος (${p} ${n.toLowerCase()}): προγενέστερη παρελθοντική πράξη.`,
      (pr, f) => `${pr} ${f} πριν φτάσουν οι άλλοι.`
    ),
    makeGroup(
      "Υποτακτική Αορίστου",
      "Επιθυμία, σκοπός, πρόθεση ή ενδεχόμενο",
      "Υποτακτική",
      "Υποτακτική",
      spec.subjunctiveAorist,
      "να",
      (p, n) => `Υποτακτική (${p} ${n.toLowerCase()}): εκφράζει σκοπό, επιθυμία ή προτροπή.`,
      (pr, f) => `Πρέπει ${pr.toLowerCase()} ${f.split(" / ")[0].toLowerCase()}.`
    ),
  ];

  if (spec.imperative) {
    groups.push({
      groupTitle: "Προστακτική",
      subtitle: "Εντολή, προτροπή ή παράκληση",
      forms: [
        {
          id: `${spec.idPrefix}-impv-2s`,
          form: spec.imperative.sg2,
          label: "Προστακτική · β' ενικό",
          features: { mood: "Προστακτική", voice: "Ενεργητική", person: "β'", number: "Ενικός" },
          meaning: `Άμεση προτροπή ή εντολή προς ένα πρόσωπο («${spec.lemma}»).`,
          example: `${spec.imperative.sg2.split(" / ")[0]} αμέσως!`,
        },
        {
          id: `${spec.idPrefix}-impv-2p`,
          form: spec.imperative.pl2,
          label: "Προστακτική · β' πληθυντικό",
          features: { mood: "Προστακτική", voice: "Ενεργητική", person: "β'", number: "Πληθυντικός" },
          meaning: `Προτροπή ή ευγενική παράκληση προς πολλά πρόσωπα («${spec.lemma}»).`,
          example: `${spec.imperative.pl2.split(" / ")[0]}, παρακαλώ!`,
        },
      ],
    });
  }

  return groups;
}
