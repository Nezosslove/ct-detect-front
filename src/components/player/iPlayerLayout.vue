<template>
  <div :class="rootClassName">
    <div
      v-for="windowInfo in windowInfoList"
      :key="windowInfo.index"
      :class="[
        'iPlayer-layout',
        windowInfo.index === activeWindow && 'is-selected'
      ]"
      @mousedown="onWindowMousedown(windowInfo)"
    >
      <iPlayerControl
        v-if="videoInfoList[windowInfo.index]"
        :windowIndex="windowInfo.index"
        :live="live"
        :showCloseButton="playerCount > 1"
        :videoInfo="videoInfoList[windowInfo.index]"
        @player-created="player => onPlayerCreated(windowInfo.index, player)"
        @player-destroyed="() => onPlayerDestroyed(windowInfo.index)"
      />
    </div>
  </div>
</template>

<script>
import iPlayerControl from './iPlayerControl.vue';

export default {
  name: 'iPlayerLayout',

  inheritAttrs: false,

  components: {
    iPlayerControl
  },

  props: {
    /** 是否直播 */
    live: {
      type: Boolean,
      default: true
    },

    /** 窗口类型 1x1,2x2,3x3,... */
    windowType: {
      type: Number,
      default: 1
    },

    /** 视频信息列表 */
    videoInfoList: {
      type: Array,
      default: () => []
    }
  },

  data () {
    const playerCount = Math.max(1, Math.pow(this.windowType, 2));

    this.playerInstanceList = [];

    return {
      playerCount,

      /** 窗口信息列表 */
      windowInfoList: Array.from({ length: playerCount }).map((_, index) => {
        return {
          index,
          hasInstance: false
        };
      }),

      /** 当前活跃窗口 */
      activeWindow: 0
    };
  },

  computed: {
    rootClassName ({ playerCount }) {
      return [
        'iPlayer-root',
        `iPlayer-grid--${playerCount}`
      ];
    }
  },

  mounted () {
    this.$nextTick(() => {
      this.onWindowResize();
    });
    window.addEventListener('resize', this.onWindowResize);
  },

  beforeDestroy () {
    window.removeEventListener('resize', this.onWindowResize);
  },

  methods: {
    /** 激活窗口 */
    onWindowMousedown (windowInfo) {
      this.activeWindow = windowInfo.index;
    },

    /** 监听窗口变化 */
    onWindowResize () {
      //
    },

    onPlayerCreated (windowIndex, playerInstance) {
      this.windowInfoList[windowIndex].hasInstance = true;
      this.playerInstanceList[windowIndex] = playerInstance;
    },

    onPlayerDestroyed (windowIndex) {
      this.windowInfoList[windowIndex].hasInstance = false;
      this.playerInstanceList[windowIndex] = null;
      this.$emit('player-destroyed', windowIndex);
    }
  }
};
</script>

<style scoped>

</style>
