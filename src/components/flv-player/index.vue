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

      const isDev = process.env.NODE_ENV === 'development';

      Promise.resolve().then(() => {
        this.player = new window.Jessibuca(
          Object.assign(
            {
              container: this.$refs.container,
              videoBuffer: 0.8,
              decoder: '/static/plugin/jessibuca/decoder.js',
              loadingText: '加载中',
              debug: isDev,
              supportDblclickFullscreen: true
            },
            options
          )
        );

        this.play();

        this.player.on('play', () => {
          this.playing = true;
        });

        this.player.on('pause', () => {
          this.playing = false;
        });
      });
    },

    destroyPlayer () {
      if (this.player) {
        this.player.destroy();
        this.playing = false;
        this.player = null;
      }
    },

    play () {
      if (this.player && this.url) {
        this.player.play(this.url);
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
