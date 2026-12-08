<template>
  <Experiment title="CFR">

    <Screen>
      <Slide>

        <!-- Intro, Familiarization, Pfeile, Tests und Outro -->
        <VideoScreen
          v-if="
            phase === 'intro' ||
            phase === 'familiarizationVideo' ||
            phase === 'arrowsVideo' ||
            phase === 'testVideo' ||
            phase === 'outro'
          "
          :key="videoKey"
          :video-src="currentVideo"
          @finished="onVideoFinished"
        />

        <!-- Antwortauswahl -->
        <ResponseScreen
          v-else-if="phase === 'response'"
          :key="responseKey"
          :images="responseImages"
          :feedback-audio="feedbackAudio"
          @answer="saveAnswer"
          @feedback-finished="onFeedbackFinished"
        />

        <!-- Fehlerhafte URL -->
        <div v-else-if="phase === 'invalid'">
          <h2>Teilnahme nicht möglich</h2>
          <p>Die Teilnahme-ID oder Listenangabe ist ungültig.</p>
        </div>

      </Slide>
    </Screen>

    <!-- Standard-Datenübermittlung von Magpie -->
    <SubmitResultsScreen />

  </Experiment>
</template>

<script>
import VideoScreen from "./components/VideoScreen.vue";
import ResponseScreen from "./components/ResponseScreen.vue";

import experiment, {
  responseOptions,
  familiarizationAnswers,
  testAnswers,
  testConditions
} from "./experiment.js";


export default {
  name: "App",

  components: {
    VideoScreen,
    ResponseScreen
  },

  data() {
    return {
      phase: "intro",
      currentTask: null,
      participantId: "",
      selectedList: null,
      familiarizationIndex: 0,
      trialIndex: 0,
      familiarizationAttempts: {},
      responseImages: [],
      responseKey: 0,
      feedbackAudio: "",
      pendingFamiliarizationCorrect: null
    };
  },


  computed: {

    currentVideo() {
      const list = experiment[this.selectedList];

      if (!list) return "";

      let videoName = "";

      if (this.phase === "intro") {
        videoName = list.intro;
      }

      if (this.phase === "familiarizationVideo") {
        videoName =
          list.familiarization[this.familiarizationIndex];
      }

      if (this.phase === "arrowsVideo") {
        videoName = list.arrows;
      }

      if (this.phase === "testVideo") {
        videoName = list.trials[this.trialIndex];
      }

      if (this.phase === "outro") {
        videoName = list.outro;
      }

      return `${process.env.BASE_URL}videos/${videoName}`;
    },


    videoKey() {
      return [
        this.phase,
        this.familiarizationIndex,
        this.trialIndex
      ].join("-");
    }

  },


  created() {

    // ---------------------------------
    // 1. URL-Parameter auslesen
    // ---------------------------------

    const params = new URLSearchParams(
      window.location.search
    );

    this.participantId = params.get("id") || "";

    this.selectedList = Number(
      params.get("list")
    );


    // ---------------------------------
    // 2. Angaben überprüfen
    // ---------------------------------

    if (
      !this.participantId ||
      !Number.isInteger(this.selectedList) ||
      this.selectedList < 1 ||
      this.selectedList > 4
    ) {
      this.phase = "invalid";
    }

  },


  mounted() {

    if (this.phase === "invalid") return;

    // Teilnehmendeninformationen speichern
    this.$magpie.addExpData({
      participant_id: this.participantId,
      list: this.selectedList
    });

  },


  methods: {

    // ---------------------------------
    // Antwortoptionen vorbereiten
    // ---------------------------------

    prepareResponse(type) {

      this.currentTask = type;

      this.feedbackAudio = "";

      const options = responseOptions[type];

      const images = Object.keys(options).map(label => ({
        label: label,

        src:
          `${process.env.BASE_URL}images/` +
          options[label].image,

        audio:
          `${process.env.BASE_URL}audios/` +
          options[label].audio
      }));

      // Reihenfolge der beiden Optionen zufällig bestimmen
      for (let i = images.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [images[i], images[j]] =
          [images[j], images[i]];
      }

      this.responseImages = images;
      this.responseKey++;

      this.phase = "response";
    },


    // ---------------------------------
    // Video beendet
    // ---------------------------------

    onVideoFinished() {

      if (this.phase === "intro") {

        this.phase = "familiarizationVideo";

      } else if (this.phase === "familiarizationVideo") {

        this.prepareResponse("familiarization");

      } else if (this.phase === "arrowsVideo") {

        this.phase = "familiarizationVideo";

      } else if (this.phase === "testVideo") {

        this.prepareResponse("test");

      } else if (this.phase === "outro") {

        this.$magpie.nextScreen();
        
      }

    },


    // ---------------------------------
    // Antwort speichern
    // ---------------------------------

    saveAnswer(answer) {
      if (this.currentTask === "familiarization") {
        this.saveFamiliarizationAnswer(answer);
      } else if (this.currentTask === "test") {
        this.saveTestAnswer(answer);
      }
    },


    // ---------------------------------
    // Familiarization auswerten
    // ---------------------------------

    saveFamiliarizationAnswer(answer) {
      const videoName = experiment[this.selectedList].familiarization[this.familiarizationIndex];
      const correctAnswer = familiarizationAnswers[videoName];
      const correct = answer === correctAnswer;

      const attemptKey = videoName;

      if (!this.familiarizationAttempts[attemptKey]) {
        this.$set(this.familiarizationAttempts, attemptKey, 0);
      }

      this.familiarizationAttempts[attemptKey]++;

      this.$magpie.addTrialData({
        participant_id: this.participantId,
        list: this.selectedList,
        task: "familiarization",
        trial: this.familiarizationIndex + 1,
        video: videoName,
        attempt: this.familiarizationAttempts[attemptKey],
        answer,
        correct_answer: correctAnswer,
        correct,
        timestamp: new Date().toISOString()
      });

      this.pendingFamiliarizationCorrect = correct;

      let feedbackFile;

      if (!correct) {
        feedbackFile = "feedback_incorrect.mp3";
      } else if (this.familiarizationIndex === 0) {
        feedbackFile = "feedback_first_correct.mp3";
      } else {
        const positiveFeedback = [
          "feedback_correct_1.mp3",
          "feedback_correct_2.mp3",
          "feedback_correct_3.mp3"
        ];

        feedbackFile = positiveFeedback[
          Math.floor(Math.random() * positiveFeedback.length)
        ];
      }

      this.feedbackAudio = `${process.env.BASE_URL}audios/${feedbackFile}`;
    },

    onFeedbackFinished() {
      const correct = this.pendingFamiliarizationCorrect;

      this.feedbackAudio = "";
      this.pendingFamiliarizationCorrect = null;

      // Bei falscher Antwort: dasselbe Video erneut zeigen
      if (!correct) {
        this.phase = "familiarizationVideo";
        return;
      }

      // Bei richtiger Antwort: nächste Familiarization-Frage
      this.currentTask = null;
      this.familiarizationIndex++;

      if (this.familiarizationIndex === 3) {
        this.phase = "arrowsVideo";
      } else if (this.familiarizationIndex >= 6) {
        this.phase = "testVideo";
      } else {
        this.phase = "familiarizationVideo";
      }
    },


    // ---------------------------------
    // Testantworten auswerten
    // ---------------------------------

    saveTestAnswer(answer) {

      const videoName =
        experiment[this.selectedList]
          .trials[this.trialIndex];

      const correctAnswer =
        testAnswers[videoName];

      const correct =
        answer === correctAnswer;

      const condition =
        testConditions[videoName];

      // Testantwort an Magpie übergeben
      this.$magpie.addTrialData({

        participant_id: this.participantId,
        list: this.selectedList,

        task: "test",

        trial: this.trialIndex + 1,
        video: videoName,
        condition: condition,

        answer: answer,
        correct_answer: correctAnswer,
        correct: correct,

        timestamp: new Date().toISOString()

      });

      this.currentTask = null;

      // Nächster Testdurchgang
      this.trialIndex++;

      if (
        this.trialIndex <
        experiment[this.selectedList].trials.length
      ) {

        this.phase = "testVideo";

      } else {

        this.phase = "outro";

      }

    },


  }

};
</script>


<style>
html,
body {
  background-color: white;
  margin: 0;
}

#app {
  font-family: Arial, sans-serif;
  color: #222;
  background-color: white;
  min-height: 100vh;
}

.finished {
  margin: 80px auto;
  text-align: center;
}

.finished button {
  margin-top: 25px;
  padding: 12px 30px;
  font-size: 18px;
  cursor: pointer;
}
</style>
