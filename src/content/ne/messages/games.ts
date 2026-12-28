import type { TranslationOf } from "@/core/translation";

import type { games as english } from "../../en/messages/games";

export const games: TranslationOf<typeof english> = {
  back: "सबै खेल",
  source: "सोर्स कोड हेर्नुहोस्",
  how: "कसरी खेल्ने",
  loading: "खेल लोड हुँदै छ",
  score: "अङ्क",
  best: "उत्कृष्ट",
  play: "खेल्नुहोस्",
  again: "फेरि खेल्नुहोस्",
  resume: "जारी राख्नुहोस्",
  pause: "रोक्नुहोस्",
  paused: "रोकिएको छ",
  over: "खेल सकियो",
  ticTacToe: {
    cell: "पङ्क्ति {{row}}, स्तम्भ {{column}}: {{mark}}",
    marks: { x: "X", o: "O", empty: "खाली" },
    won: "तपाईंले जित्नुभयो",
    lost: "कम्प्युटरले जित्यो",
    draw: "कसैले जितेन",
    hard: "हराउन नसकिने कम्प्युटर",
  },
  memory: {
    turns: "पाला",
    card: "कार्ड {{number}}: {{picture}}",
    pictures: {
      closed: "बन्द",
      code: "कोड",
      database: "डेटाबेस",
      cloud: "क्लाउड",
      cpu: "चिप",
      globe: "पृथ्वी",
      lock: "ताल्चा",
      branch: "शाखा",
      terminal: "टर्मिनल",
    },
    done: "तपाईंले सबै जोडी भेट्टाउनुभयो",
  },
  merge: {
    next: "अर्को",
    column: "{{falling}} लाई स्तम्भ {{column}} मा खसाल्नुहोस्। त्यहाँ {{height}} वटा अङ्क छन्",
    bonus: "बोनस {{bonuses}}",
    first: "पहिलो अङ्क छान्नुहोस्",
    second: "दोस्रो अङ्क छान्नुहोस्",
    pick: "स्तम्भ {{column}}, पङ्क्ति {{row}} मा {{value}}",
    goal: "तपाईं २०४८ मा पुग्नुभयो",
  },
  snake: { board: "सर्पको मैदान" },
  bricks: { board: "इँटा, प्याडल र बल भएको मैदान", level: "तह", lives: "जीवन" },
  sky: {
    board: "पहाडबीच उडिरहेको यान",
    life: "जीवन",
    power: "शक्ति",
    noScene: "यो ब्राउजरले थ्रीडी देखाउन सक्दैन। अरू खेल भने चल्छन्।",
  },
};
