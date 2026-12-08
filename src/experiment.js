
const familiarizationVideos = [
  "familiarization_I.mp4",
  "familiarization_II.mp4",
  "familiarization_III.mp4",
  "familiarization_IV.mp4",
  "familiarization_V.mp4",
  "familiarization_VI.mp4"
];

const experiment = {
  1: {
    intro: "intro.mp4",
    familiarization: familiarizationVideos,
    arrows: "arrows.mp4",
    trials: [
      "test_I.mp4",
      "test_II.mp4",
      "test_III.mp4",
      "test_IV.mp4"
    ],
    outro: "outro.mp4"
  },

  2: {
    intro: "intro.mp4",
    familiarization: familiarizationVideos,
    arrows: "arrows.mp4",
    trials: [
      "test_II.mp4",
      "test_I.mp4",
      "test_IV.mp4",
      "test_III.mp4"
    ],
    outro: "outro.mp4"
  },

  3: {
    intro: "intro.mp4",
    familiarization: familiarizationVideos,
    arrows: "arrows.mp4",
    trials: [
      "test_III.mp4",
      "test_IV.mp4",
      "test_II.mp4",
      "test_I.mp4"
    ],
    outro: "outro.mp4"
  },

  4: {
    intro: "intro.mp4",
    familiarization: familiarizationVideos,
    arrows: "arrows.mp4",
    trials: [
      "test_IV.mp4",
      "test_III.mp4",
      "test_I.mp4",
      "test_II.mp4"
    ],
    outro: "outro.mp4"
  }
};

// Antwortoptionen für die Familiarization- und Testfragen
export const responseOptions = {
  familiarization: {
    fall: {
      image: "familiarization_fall.png",
      audio: "familiarization_fall.mp3"
    },
    stay: {
      image: "familiarization_stay.png",
      audio: "familiarization_stay.mp3"
    }
  },

  test: {
    fall: {
      image: "test_fall.png",
      audio: "test_fall.mp3"
    },
    stay: {
      image: "test_stay.png",
      audio: "test_stay.mp3"
    }
  }
};

// Korrekte Antworten der Familiarization-Fragen
export const familiarizationAnswers = {
  "familiarization_I.mp4": "fall",
  "familiarization_II.mp4": "fall",
  "familiarization_III.mp4": "fall",
  "familiarization_IV.mp4": "stay",
  "familiarization_V.mp4": "stay",
  "familiarization_VI.mp4": "stay"
};

// Korrekte Antworten der Test-Trials
export const testAnswers = {
  "test_I.mp4": "stay",
  "test_II.mp4": "fall",
  "test_III.mp4": "stay",
  "test_IV.mp4": "fall"
};

// Bedingungen der Test-Trials
export const testConditions = {
  "test_I.mp4": "subtractive_single",
  "test_II.mp4": "subtractive_double",
  "test_III.mp4": "additive_single",
  "test_IV.mp4": "additive_double"
};

export default experiment;
