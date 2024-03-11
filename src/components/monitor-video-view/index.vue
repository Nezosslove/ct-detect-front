<template>
  <ct-dialog
    title="查看监控"
    :visible.sync="showVideoDialog"
    :close-on-click-modal="false"
    :resizable="false"
    class="iPlayer-dialog"
    width="960px"
    height="650px"
    @close="onDialogClose"
  >
    <div style="display: flex; flex-direction: column; height: 100%; padding: 8px 20px 20px; box-sizing: border-box; background-color: #fff;">
      <div v-if="showTabs" style="flex-shrink: 0;">
        <el-tabs v-model="activeName" @tab-click="onTabClick">
          <el-tab-pane label="直播" name="live"></el-tab-pane>
          <el-tab-pane label="回放" name="playback"></el-tab-pane>
        </el-tabs>
      </div>
      <div style="flex-grow: 1; min-height: 0;">
        <Player ref="iPlayer" :live="activeName === 'live'" :videoInfoList="videoInfoList" style="height: 100%;" />
      </div>
    </div>
  </ct-dialog>
</template>

<script>
import Player from '@/components/player';

export default {
  name: 'index',
  components: {
    Player
  },
  props: {
    showTabs: {
      type: Boolean,
      default: true
    }
  },
  data () {
    return {
      showVideoDialog: false,
      activeName: 'live',
      videoInfoList: []
    };
  },
  beforeDestroy () {
    //
  },
  methods: {
    open (videoInfoList, live = true) {
      this.videoInfoList = [];
      this.activeName = live ? 'live' : 'playback';

      Promise.resolve().then(() => {
        this.videoInfoList = videoInfoList || [];
        this.showVideoDialog = true;
      });
    },

    onTabClick () {
      const videoInfoList = this.videoInfoList.slice();

      this.videoInfoList = [];

      setTimeout(() => {
        this.videoInfoList = videoInfoList;
      }, 200);
    },

    onDialogClose () {
      setTimeout(() => {
        this.showVideoDialog = false;
        this.$emit('close');
      });
    }
  }
};
</script>

<style lang="scss" scoped>
table {
  width: 100%;
  border-collapse: collapse;

  td {
    padding: 8px;
    font-size: 14px;
    color: #646464;
    border: 1px solid #646464;
  }
}
</style>
