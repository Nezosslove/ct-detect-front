<template>
  <div :class="rootClassName">
    <div
      v-for="windowInfo in windowInfoList"
      :key="windowInfo.index"
      :class="[
        'iPlayer-layout',
        windowInfo.index === activeWindow && 'is-selected'
      ]"
      :style="windowStyle"
      @mousedown="onWindowMousedown(windowInfo)"
    >
      <iPlayerControl
        v-if="videoInfoList[windowInfo.index]"
        :windowIndex="windowInfo.index"
        :live="live"
        :showCloseButton="isMultiWindow"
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
    this.playerInstanceList = [];

    return {
      /** 窗口信息列表 */
      windowInfoList: Array.from({ length: Math.pow(this.windowType, 2) }).map((_, index) => {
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
    isMultiWindow ({ windowType }) {
      return windowType > 1;
    },

    rootClassName ({ isMultiWindow }) {
      return [
        'iPlayer-root',
        isMultiWindow && 'iPlayer-multi-window'
      ];
    },

    windowStyle ({ windowType }) {
      return {
        width: `${100 / windowType}%`,
        height: `${100 / windowType}%`
      };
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
.iPlayer-root {
  display: flex;
  flex-wrap: wrap;
  background-color: rgb(0, 0, 0);
}

.iPlayer-layout {
  box-sizing: border-box;
}

.iPlayer-multi-window .iPlayer-layout {
  border: 1px solid #595959;
}

.iPlayer-multi-window .iPlayer-layout.is-selected {
  border-color: #1788F1;
}
</style>
