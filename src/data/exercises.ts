// Übungen aus dem eigenen „Übungskatalog – Knieschonender Trainingsplan“ (docs/).

export type WorkoutId = 'A' | 'B'

// machine: Gewicht an der Maschine/Kabel · dumbbell: Kurzhantel je Hand · bodyweight: Körpergewicht, optional Zusatzgewicht
export type WeightMode = 'machine' | 'dumbbell' | 'bodyweight'

// Strichfigur in einer 140 × 130-Fläche
export type Pose = {
  head: [number, number]
  body: string // Pfade der Figur; erstes Segment = Rumpf (wird breiter gezeichnet). Start und Ende: gleich viele Segmente in gleicher Reihenfolge
  props?: string // Geräte, Boden, Wand (grau)
  dashed?: string // Kabel, Hilfslinien
  weights?: [number, number][] // Mittelpunkte kleiner Hanteln
  arrow?: string // Bewegungspfeil (Akzentfarbe)
}

export type Exercise = {
  id: string
  workout: WorkoutId
  name: string
  sets: number
  reps: number
  weightMode: WeightMode
  steps: string[]
  hints: { label: string; text: string }[]
  sketch: { title: string; view: string; start: Pose; end: Pose; startCaption: string; endCaption: string }
}

export const WORKOUTS: Record<WorkoutId, { name: string; subtitle: string }> = {
  A: { name: 'Workout A', subtitle: 'Ganzkörper – Geräte' },
  B: { name: 'Workout B', subtitle: 'Hüfte & Oberkörper' },
}

export const EXERCISES: Exercise[] = [
  {
    id: 'beinpresse',
    workout: 'A',
    name: 'Beinpresse',
    sets: 3,
    reps: 10,
    weightMode: 'machine',
    steps: [
      'Sitz so einstellen, dass die Knie in der Startposition höchstens 90° gebeugt sind. Füße hüftbreit mittig bis hoch auf die Platte, Fersen bleiben immer aufgesetzt.',
      'Platte wegdrücken, bis die Beine fast gestreckt sind – Knie nicht durchdrücken.',
      'Langsam zurückkommen, nur bis 90° Kniebeugung, nie tiefer. Rücken und Gesäß bleiben an der Lehne.',
    ],
    hints: [{ label: 'Knie-Hinweis', text: 'Je höher die Füße auf der Platte stehen, desto kniefreundlicher.' }],
    sketch: {
      title: 'Nur bis 90° beugen, Knie nie durchdrücken',
      view: 'Ansicht von der Seite',
      start: {
        head: [30, 34],
        body: 'M36 42 L54 82 L80 60 L104 80',
        props: 'M20 44 L44 100 M44 100 L74 104 M108 56 V104',
        arrow: 'M112 30 H132 M126 25 L132 30 L126 35',
      },
      end: {
        head: [30, 34],
        body: 'M36 42 L54 82 L88 70 L122 64',
        props: 'M20 44 L44 100 M44 100 L74 104 M126 40 V88',
      },
      startCaption: 'Start: Knie höchstens 90°',
      endCaption: 'Ende: Beine fast gestreckt',
    },
  },
  {
    id: 'beinbeuger',
    workout: 'A',
    name: 'Beinbeuger (Maschine)',
    sets: 3,
    reps: 10,
    weightMode: 'machine',
    steps: [
      'Polster knapp oberhalb der Fersen einstellen, Drehpunkt der Maschine auf Höhe des Kniegelenks.',
      'Unterschenkel kontrolliert Richtung Gesäß ziehen (beugen).',
      'Langsam zurückführen, ohne dass das Gewicht absetzt.',
    ],
    hints: [],
    sketch: {
      title: 'Unterschenkel ziehen, langsam zurückführen',
      view: 'Ansicht von der Seite',
      start: {
        head: [42, 26],
        body: 'M42 34 V78 H88 L120 82',
        props: 'M32 28 V82 M32 82 H94',
        dashed: 'M120 88 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
      },
      end: {
        head: [42, 26],
        body: 'M42 34 V78 H88 L100 112',
        props: 'M32 28 V82 M32 82 H94',
        dashed: 'M102 118 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
        arrow: 'M120 84 Q124 104 110 114 M111 106 L109 115 L117 116',
      },
      startCaption: 'Start: Bein gestreckt, Polster an der Ferse',
      endCaption: 'Ende: Ferse Richtung Gesäß',
    },
  },
  {
    id: 'brustpresse',
    workout: 'A',
    name: 'Brustpresse (Maschine)',
    sets: 3,
    reps: 10,
    weightMode: 'machine',
    steps: [
      'Sitz so einstellen, dass die Griffe auf Brusthöhe sind. Schultern zurück, Rücken an der Lehne.',
      'Griffe nach vorn drücken, bis die Arme fast gestreckt sind – Ellenbogen nicht durchdrücken.',
      'Langsam zurück, bis die Ellenbogen etwa auf Schulterlinie sind.',
    ],
    hints: [],
    sketch: {
      title: 'Nach vorn drücken, Ellenbogen nicht durchstrecken',
      view: 'Ansicht von der Seite',
      start: {
        head: [44, 26],
        body: 'M44 34 V84 H76 L80 116 M44 46 L58 66 L74 50',
        props: 'M34 26 V92 M78 40 V60',
        arrow: 'M96 50 H122 M116 45 L122 50 L116 55',
      },
      end: {
        head: [44, 26],
        body: 'M44 34 V84 H76 L80 116 M44 46 L76 46 L108 46',
        props: 'M34 26 V92 M110 40 V60',
      },
      startCaption: 'Start: Griffe auf Brusthöhe',
      endCaption: 'Ende: Arme fast gestreckt',
    },
  },
  {
    id: 'rudern',
    workout: 'A',
    name: 'Rudern (Maschine/Kabel)',
    sets: 3,
    reps: 10,
    weightMode: 'machine',
    steps: [
      'Aufrecht sitzen, Brust an das Polster bzw. Füße fest aufstellen, Arme gestreckt zum Griff.',
      'Griff zum Bauch ziehen, Ellenbogen eng am Körper, Schulterblätter zusammenziehen.',
      'Langsam nach vorn zurückführen, Oberkörper bleibt aufrecht – kein Schwung aus dem Rücken.',
    ],
    hints: [],
    sketch: {
      title: 'Zum Bauch ziehen, Oberkörper bleibt aufrecht',
      view: 'Ansicht von der Seite',
      start: {
        head: [40, 30],
        body: 'M42 38 L44 84 L76 88 L88 112 M42 50 L67 53 L92 56',
        props: 'M22 86 H66 M116 42 V100',
        dashed: 'M92 56 L116 54',
      },
      end: {
        head: [40, 30],
        body: 'M42 38 L44 84 L76 88 L88 112 M42 50 L34 70 L58 66',
        props: 'M22 86 H66 M116 42 V100',
        dashed: 'M58 66 L116 54',
        arrow: 'M100 30 H78 M84 25 L78 30 L84 35',
      },
      startCaption: 'Start: Arme lang, Rücken gerade',
      endCaption: 'Ende: Ellenbogen eng am Körper',
    },
  },
  {
    id: 'abduktion',
    workout: 'A',
    name: 'Hüft-Abduktion (Maschine)',
    sets: 3,
    reps: 12,
    weightMode: 'machine',
    steps: [
      'Aufrecht in die Maschine setzen, Knie innen an die Polster, Füße auf die Rasten.',
      'Beine gegen den Widerstand nach außen spreizen, 1 Sekunde halten.',
      'Langsam zurückführen, ohne dass das Gewicht absetzt. Stärkt die Hüftmuskulatur, die das Knie stabilisiert.',
    ],
    hints: [],
    sketch: {
      title: 'Knie gegen den Widerstand nach außen',
      view: 'Ansicht von vorn',
      start: {
        head: [70, 22],
        body: 'M70 30 V74 M66 74 L60 116 M74 74 L80 116',
        props: 'M40 80 H100',
        dashed: 'M50 98 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M90 98 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
      },
      end: {
        head: [70, 22],
        body: 'M70 30 V74 M66 74 L36 112 M74 74 L104 112',
        props: 'M40 80 H100',
        dashed: 'M28 112 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M112 112 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
        arrow: 'M44 52 H22 M28 47 L22 52 L28 57 M96 52 H118 M112 47 L118 52 L112 57',
      },
      startCaption: 'Start: Knie zusammen',
      endCaption: 'Ende: nach außen, 1 s halten',
    },
  },
  {
    id: 'wadenheben',
    workout: 'A',
    name: 'Wadenheben stehend',
    sets: 3,
    reps: 15,
    weightMode: 'bodyweight',
    steps: [
      'Hüftbreit hinstellen, mit einer Hand an Wand oder Geländer festhalten.',
      'Zügig auf die Zehenspitzen hochdrücken, oben 1 Sekunde halten.',
      'Langsam absenken.',
    ],
    hints: [{ label: 'Steigern', text: 'Auf einer Treppenstufe mit hängenden Fersen oder mit Kurzhantel in der Hand.' }],
    sketch: {
      title: 'Auf die Zehenspitzen, oben kurz halten',
      view: 'Ansicht von der Seite',
      start: {
        head: [60, 18],
        body: 'M60 26 V72 V116 H74 M60 42 L94 46',
        props: 'M30 116 H120 M96 20 V116',
      },
      end: {
        head: [60, 10],
        body: 'M60 18 V64 V108 L70 116 M60 34 L94 38',
        props: 'M30 116 H120 M96 20 V116',
        arrow: 'M112 96 V70 M107 76 L112 70 L117 76',
      },
      startCaption: 'Start: Fersen am Boden, Hand an der Wand',
      endCaption: 'Ende: Fersen heben, 1 s halten',
    },
  },
  {
    id: 'stuhl',
    workout: 'B',
    name: 'Aufstehen vom Stuhl',
    sets: 3,
    reps: 10,
    weightMode: 'bodyweight',
    steps: [
      'Auf einen stabilen, hohen Stuhl oder eine Trainingsbank setzen (je höher, desto knieschonender). Füße hüftbreit, leicht hinter die Knie ziehen.',
      'Oberkörper leicht nach vorn, dann zügig und kraftvoll aufstehen – ohne Schwung der Arme, Hände vor der Brust.',
      'Langsam (3 Sekunden) und kontrolliert wieder hinsetzen, nur kurz absetzen.',
    ],
    hints: [{ label: 'Steigern', text: 'Kurzhantel vor der Brust halten (Goblet-Position) statt tiefer zu sitzen.' }],
    sketch: {
      title: 'Zügig hoch, langsam hinsetzen',
      view: 'Ansicht von der Seite',
      start: {
        head: [62, 30],
        body: 'M60 38 L54 78 L82 80 L80 116 H90 M60 50 L84 54',
        props: 'M28 40 V116 M28 82 H60 M58 82 V116',
      },
      end: {
        head: [100, 16],
        body: 'M100 24 L100 72 L100 94 L100 116 H110 M100 38 L120 42',
        props: 'M28 40 V116 M28 82 H60 M58 82 V116',
        arrow: 'M68 40 L86 28 M79 27 L86 28 L83 35',
      },
      startCaption: 'Start: hohe Sitzfläche, Füße hinter den Knien',
      endCaption: 'Ende: aufrecht, ohne Armschwung',
    },
  },
  {
    id: 'rdl',
    workout: 'B',
    name: 'Rumänisches Kreuzheben',
    sets: 3,
    reps: 10,
    weightMode: 'dumbbell',
    steps: [
      'Hüftbreit stehen, Kurzhanteln vor den Oberschenkeln, Knie bleiben leicht gebeugt – die Beugung ändert sich während der Übung kaum.',
      'Gesäß nach hinten schieben, Oberkörper mit geradem Rücken absenken, Hanteln nah am Bein bis etwa Kniehöhe.',
      'Mit der Hüfte (Gesäß anspannen) wieder aufrichten.',
    ],
    hints: [{ label: 'Wichtig', text: 'Leicht beginnen, die Bewegung kommt aus der Hüfte, nicht aus den Knien oder dem Rücken.' }],
    sketch: {
      title: 'Hüfte nach hinten, Rücken gerade',
      view: 'Ansicht von der Seite',
      start: {
        head: [70, 16],
        body: 'M70 24 V72 L72 94 L70 116 H80 M70 36 L72 70',
        props: 'M30 116 H120',
        weights: [[72, 72]],
      },
      end: {
        head: [114, 50],
        body: 'M106 54 L66 70 L72 94 L70 116 H80 M100 57 L100 88',
        props: 'M30 116 H120',
        weights: [[100, 90]],
        arrow: 'M72 50 H48 M54 44 L48 50 L54 56',
      },
      startCaption: 'Start: aufrecht, Knie leicht gebeugt',
      endCaption: 'Ende: Hanteln bis Kniehöhe',
    },
  },
  {
    id: 'bruecke',
    workout: 'B',
    name: 'Schulterbrücke',
    sets: 3,
    reps: 12,
    weightMode: 'bodyweight',
    steps: [
      'Auf den Rücken legen (Matte), Füße hüftbreit aufstellen, Fersen nah am Gesäß, Arme neben dem Körper.',
      'Becken anheben, bis Schultern, Hüfte und Knie eine Linie bilden; Gesäß oben fest anspannen, 1–2 Sekunden halten.',
      'Langsam absenken, kurz ablegen, wiederholen.',
    ],
    hints: [{ label: 'Steigern', text: 'Gewichtsscheibe oder Kurzhantel auf dem Becken.' }],
    sketch: {
      title: 'Becken heben, Gesäß oben anspannen',
      view: 'Ansicht von der Seite',
      start: {
        head: [20, 106],
        body: 'M28 108 H80 L100 84 L112 116',
        props: 'M10 116 H130',
      },
      end: {
        head: [20, 106],
        body: 'M28 108 L80 82 L104 80 L112 116',
        props: 'M10 116 H130',
        arrow: 'M70 112 V90 M65 96 L70 90 L75 96',
      },
      startCaption: 'Start: Rückenlage, Füße nah am Gesäß',
      endCaption: 'Ende: Schulter, Hüfte, Knie in Linie',
    },
  },
  {
    id: 'latzug',
    workout: 'B',
    name: 'Latzug',
    sets: 3,
    reps: 10,
    weightMode: 'machine',
    steps: [
      'Griff etwas breiter als schulterbreit fassen, Oberschenkel unter die Polster, aufrecht sitzen mit leicht nach hinten geneigtem Oberkörper.',
      'Stange vor dem Kopf zum oberen Brustbein ziehen, Ellenbogen nach unten-außen, Schulterblätter zusammen.',
      'Langsam nach oben zurückführen, Schultern bleiben unten – nicht zu den Ohren ziehen.',
    ],
    hints: [],
    sketch: {
      title: 'Stange vor dem Kopf zum oberen Brustbein',
      view: 'Ansicht von vorn',
      start: {
        head: [70, 44],
        body: 'M70 53 V97 M30 14 L45 31 L60 48 M110 14 L95 31 L80 48 M64 97 V123 M76 97 V123',
        props: 'M22 14 H118 M44 97 H96',
      },
      end: {
        head: [70, 40],
        body: 'M70 49 V97 M40 58 L56 78 L70 70 M100 58 L84 78 L70 70 M64 97 V123 M76 97 V123',
        props: 'M30 58 H110 M44 97 H96',
        dashed: 'M70 4 V30',
        arrow: 'M122 22 V52 M116 46 L122 53 L128 46',
      },
      startCaption: 'Start: Arme lang, breiter Griff',
      endCaption: 'Ende: Ellenbogen nach unten-außen',
    },
  },
  {
    id: 'schulterdruecken',
    workout: 'B',
    name: 'Schulterdrücken (sitzend)',
    sets: 3,
    reps: 10,
    weightMode: 'dumbbell',
    steps: [
      'Auf eine Bank mit Rückenlehne setzen, Kurzhanteln auf Schulterhöhe, Handflächen nach vorn.',
      'Hanteln über den Kopf drücken, bis die Arme fast gestreckt sind – nicht durchdrücken, nicht ins Hohlkreuz.',
      'Langsam auf Schulterhöhe absenken.',
    ],
    hints: [],
    sketch: {
      title: 'Über den Kopf, nicht ins Hohlkreuz',
      view: 'Ansicht von vorn',
      start: {
        head: [70, 34],
        body: 'M70 43 V92 M70 52 L48 62 L44 40 M70 52 L92 62 L96 40 M64 92 V122 M76 92 V122',
        props: 'M44 92 H96',
        weights: [[44, 36], [96, 36]],
      },
      end: {
        head: [70, 34],
        body: 'M70 43 V92 M70 52 L56 30 L58 12 M70 52 L84 30 L82 12 M64 92 V122 M76 92 V122',
        props: 'M44 92 H96',
        weights: [[58, 8], [82, 8]],
        arrow: 'M116 50 V18 M110 24 L116 18 L122 24',
      },
      startCaption: 'Start: Hanteln auf Schulterhöhe',
      endCaption: 'Ende: Arme fast gestreckt',
    },
  },
  {
    id: 'bizeps',
    workout: 'B',
    name: 'Bizepscurls',
    sets: 2,
    reps: 12,
    weightMode: 'dumbbell',
    steps: [
      'Aufrecht stehen oder sitzen, Hanteln hängen seitlich, Handflächen nach vorn, Ellenbogen am Körper.',
      'Unterarme anheben, bis die Hanteln vor den Schultern sind – Ellenbogen bleiben am Körper, kein Schwung.',
      'Langsam absenken, Arme unten fast strecken.',
    ],
    hints: [],
    sketch: {
      title: 'Ellenbogen bleiben am Körper, kein Schwung',
      view: 'Ansicht von der Seite',
      start: {
        head: [64, 16],
        body: 'M64 24 V72 V116 H76 M64 36 L65 60 L66 80',
        props: 'M30 116 H120',
        weights: [[66, 82]],
      },
      end: {
        head: [64, 16],
        body: 'M64 24 V72 V116 H76 M64 36 L66 66 L84 46',
        props: 'M30 116 H120',
        weights: [[86, 42]],
        arrow: 'M100 78 Q108 60 94 44 M94 52 L93 44 L101 45',
      },
      startCaption: 'Start: Arme lang, Handflächen vorn',
      endCaption: 'Ende: Hantel vor der Schulter',
    },
  },
  {
    id: 'trizeps',
    workout: 'B',
    name: 'Trizepsdrücken (Kabel)',
    sets: 2,
    reps: 12,
    weightMode: 'machine',
    steps: [
      'Vor den Kabelzug stellen, Griff oder Seil auf Brusthöhe fassen, Ellenbogen eng am Körper, leichte Schrittstellung.',
      'Unterarme nach unten strecken, bis die Arme gestreckt sind; nur die Unterarme bewegen sich.',
      'Langsam zurück bis etwa 90° Ellenbogenbeugung.',
    ],
    hints: [],
    sketch: {
      title: 'Nur die Unterarme bewegen sich',
      view: 'Ansicht von der Seite',
      start: {
        head: [60, 18],
        body: 'M60 26 V80 L50 116 M60 80 L70 116 M60 38 L60 66 L84 54',
        props: 'M110 8 V116 M30 116 H120',
        dashed: 'M84 54 L108 10',
      },
      end: {
        head: [60, 18],
        body: 'M60 26 V80 L50 116 M60 80 L70 116 M60 38 L60 66 L80 88',
        props: 'M110 8 V116 M30 116 H120',
        dashed: 'M80 88 L108 10',
        arrow: 'M96 56 Q104 72 92 88 M92 80 L92 88 L100 86',
      },
      startCaption: 'Start: Ellenbogen 90°, eng am Körper',
      endCaption: 'Ende: Arme nach unten gestreckt',
    },
  },
]

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id)!
export const exercisesFor = (w: WorkoutId) => EXERCISES.filter((e) => e.workout === w)

export const GENERAL_RULES: { label: string; text: string }[] = [
  { label: 'Rhythmus', text: '2–3-mal pro Woche im Wechsel Workout A / Workout B, mit mindestens einem Pausentag dazwischen. Zwischen den Sätzen 60–90 Sekunden Pause.' },
  { label: 'Aufwärmen', text: '5–10 Minuten Radergometer oder zügiges Gehen, dann je Übung ein leichter Aufwärmsatz mit halbem Gewicht.' },
  { label: 'Gewichtswahl', text: 'So schwer, dass die letzten 2 Wiederholungen anstrengend sind, aber sauber gelingen. Im Zweifel leichter starten.' },
  { label: 'Steigern', text: 'Gelingen alle Sätze sauber mit der oberen Wiederholungszahl, beim nächsten Training das Gewicht um die kleinste Stufe erhöhen (meist 2,5 kg).' },
  { label: 'Knie-Regel', text: 'Immer im schmerzfreien Bewegungsbereich bleiben, Kniebeugung nie über 90°. Leichtes Ziehen ist in Ordnung; Schmerz, der danach anhält oder schlimmer wird, bedeutet: flacher bewegen oder Gewicht reduzieren.' },
  { label: 'Atmung', text: 'Bei der Anstrengung (Drücken, Ziehen, Aufstehen) ausatmen, beim Zurückführen einatmen. Nie die Luft anhalten (Pressatmung).' },
  { label: 'Tempo', text: 'Langsam und kontrolliert, etwa 2 Sekunden hoch, 2–3 Sekunden zurück. Ausnahme „Aufstehen vom Stuhl“: zügig hoch, langsam hinsetzen.' },
  { label: 'Ernährung', text: 'Mindestens 1,0 g Eiweiß pro kg Körpergewicht täglich unterstützt den Muskelaufbau.' },
]
