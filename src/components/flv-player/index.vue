<template>
  <div class="flv-player">
    <div class="flv-player__wrapper">
      <div id="glplayer" class="flv-player__video" ref="container"></div>
      <div class="flv-player__operations">
      <span v-if="!playing" title="播放" @click="play">
        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M783.74 401.86L372.23 155.28c-85.88-51.46-195.08 10.41-195.08 110.53v493.16c0 100.12 109.2 161.99 195.08 110.53l411.51-246.58c83.5-50.04 83.5-171.03 0-221.06z" fill="#fff"></path></svg>
      </span>
        <span v-else title="暂停" @click="pause">
        <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M332.26 853.89c-49.71 0-90-40.29-90-90v-503c0-49.71 40.29-90 90-90s90 40.29 90 90v503c0 49.7-40.3 90-90 90zM691.26 853.89c-49.71 0-90-40.29-90-90v-503c0-49.71 40.29-90 90-90s90 40.29 90 90v503c0 49.7-40.3 90-90 90z" fill="#fff"></path></svg>
      </span>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'FlvPlayer',
  props: {
    url: String,
    options: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      playing: false
    };
  },
  watch: {
    url () {
      this.createPlayer();
    }
  },
  mounted () {
    this.createPlayer();
  },
  beforeDestroy () {
    this.destroyPlayer();
  },
  methods: {
    createPlayer (options) {
      options = options || {};

      this.destroyPlayer();

      const player = this.player = window.new265webjs(this.url, {
        player: 'glplayer',
        width: 460,
        height: 260,
        token: 'base64:QXV0aG9yOmNoYW5neWFubG9uZ3xudW1iZXJ3b2xmLEdpdGh1YjpodHRwczovL2dpdGh1Yi5jb20vbnVtYmVyd29sZixFbWFpbDpwb3JzY2hlZ3QyM0Bmb3htYWlsLmNvbSxRUTo1MzEzNjU4NzIsSG9tZVBhZ2U6aHR0cDovL3h2aWRlby52aWRlbyxEaXNjb3JkOm51bWJlcndvbGYjODY5NCx3ZWNoYXI6bnVtYmVyd29sZjExLEJlaWppbmcsV29ya0luOkJhaWR1',
        extInfo: {
          probeSize: 8192,
          ignoreAudio: 0,
          coreProbePart: 0.1,
          autoPlay: true,
          cacheLength: 50,
          rawFps: 24
        }
      });

      player.do();

      player.play();

      /** true: playing / false: paused */
      player.onPlayState = state => {
        this.playing = state;
      };
    },

    fullScreen () {
      this.player.fullScreen();
    },

    destroyPlayer () {
      if (this.player) {
        this.player.release();
        this.playing = false;
        this.player = null;
      }
    },

    play () {
      if (this.player && this.url) {
        this.player.play();
        this.fullScreen();
      }
    },

    pause () {
      if (this.player) {
        this.player.pause();
      }
      this.playing = false;
    }
  }
};
</script>

<style lang="scss">
.flv-player {
  display: flex;
  flex-direction: column;
  user-select: none;

  &__wrapper {
    position: relative;
    flex-grow: 1;
    min-width: 320px;
    min-height: 240px;

    &:hover {
      .flv-player__operations {
        display: block;
      }
    }
  }

  &__video {
    width: 100%;
    height: 100%;
  }

  &__operations {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 999;
    cursor: pointer;
  }
}
</style>
