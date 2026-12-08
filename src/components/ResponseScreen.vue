<template>
  <div class="response-screen">
    <div class="options">
      <div
        v-for="(option, index) in visibleOptions"
        :key="option.label"
        class="image-option"
        :class="'option-' + index"
      >
        <button
          class="image-button"
          :disabled="!allOptionsVisible || answered"
          @click="selectImage(option)"
        >
          <img :src="option.src" :alt="option.label" />
        </button>
      </div>

      <div v-if="allOptionsVisible" class="audio-options">
        <button
          v-for="option in visibleOptions"
          :key="option.label"
          class="audio-button"
          :disabled="answered"
          @click="playAudio(option)"
          aria-label="Audio wiederholen"
        >
          🔊
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ResponseScreen",

  props: {
    images: {
      type: Array,
      required: true
    },
    feedbackAudio: {
      type: String,
      default: ""
    }
  },

  data() {
    return {
      visibleOptions: [],
      allOptionsVisible: false,
      answered: false,
      audio: null,
      feedbackAudioElement: null,
      feedbackFinished: false
    };
  },

  watch: {
    feedbackAudio(newValue) {
      if (newValue) {
        this.playFeedback(newValue);
      }
    }
  },

  mounted() {
    this.showNextOption(0);
  },

  beforeDestroy() {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }

    if (this.feedbackAudioElement) {
      this.feedbackAudioElement.pause();
      this.feedbackAudioElement = null;
    }
  },

  methods: {
    showNextOption(index) {
      if (index >= this.images.length) {
        this.allOptionsVisible = true;
        return;
      }

      const option = this.images[index];

      this.visibleOptions.push(option);

      this.playAudio(option, () => {
        this.showNextOption(index + 1);
      });
    },

    playAudio(option, onEnded = null) {
      if (this.audio) {
        this.audio.pause();
      }

      this.audio = new Audio(option.audio);

      if (onEnded) {
        this.audio.addEventListener("ended", onEnded, { once: true });
      }

      this.audio.play().catch(error => {
        console.warn("Audio konnte nicht abgespielt werden:", error);

        if (onEnded) {
          onEnded();
        }
      });
    },

    selectImage(option) {
      if (!this.allOptionsVisible || this.answered) return;

      this.answered = true;

      if (this.audio) {
        this.audio.pause();
      }

      this.$emit("answer", option.label);
    },

    playFeedback(src) {
      if (this.audio) {
        this.audio.pause();
      }

      this.feedbackFinished = false;
      this.feedbackAudioElement = new Audio(src);

      this.feedbackAudioElement.addEventListener(
        "ended",
        () => this.finishFeedback(),
        { once: true }
      );

      this.feedbackAudioElement.addEventListener(
        "error",
        () => this.finishFeedback(),
        { once: true }
      );

      this.feedbackAudioElement.play().catch(error => {
        console.warn("Feedback konnte nicht abgespielt werden:", error);
        this.finishFeedback();
      });
    },

    finishFeedback() {
      if (this.feedbackFinished) return;

      console.log("Feedback beendet");
      this.feedbackFinished = true;
      console.log("feedback-finished wird gesendet");
      this.$emit("feedback-finished");
    }
  }
};
</script>

<style scoped>
.response-screen {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: black;
  overflow: hidden;
}

.options {
  position: relative;
  width: min(75vw, 133.333vh);
  aspect-ratio: 4 / 3;
  background: white;
}

.image-option {
  position: absolute;
  top: 5%;
  width: 44%;
  height: 68%;
}

.option-0 { left: 3%; }
.option-1 { right: 3%; }

.image-button {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-button:disabled {
  cursor: default;
}

.image-button img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
}

.audio-options {
  position: absolute;
  top: 80%;
  left: 3%;
  width: 94%;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.audio-button {
  width: 52px;
  height: 52px;
  border: none;
  border-radius: 50%;
  background: #eeeeee;
  font-size: 26px;
  cursor: pointer;
  caret-color: transparent;
  outline: none;
}

.audio-button:disabled {
  opacity: 0.5;
  cursor: default;
}

.image-button:focus,
.audio-button:focus {
  outline: none;
}
</style>