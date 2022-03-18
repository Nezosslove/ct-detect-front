<template>
  <ct-dialog
    :title="title"
    v-loading="loading"
    :visible.sync="isShow"
    :close-on-click-modal="false"
    append-to-body
    :before-close="closeFn"
    height="527px"
    width="768px"
    :min-width=768
    :min-height=517
  >
    <div id="videoBox" style="text-align: center; height: 100%" :style="{maxHeight: maxHeight}">
      <video id="myvideo" @click="click" :width="width" :height="height" autoplay controls></video>
    </div>
  </ct-dialog>
</template>
<script>
/**
   *视频播放
   *@author chenguang
   *@date 2021/2/14 10:26
   */
import flv from 'flv.js';
import uploadApi from '@/api/upload';
import elementResizeDetectorMaker from 'element-resize-detector';
export default {
  name: 'index',
  data () {
    return {
      loading: false,
      title: '',
      videoUrl: '',
      videoType: '',
      filePath: '',
      isShow: false,
      player: null,
      playing: false,
      width: '720px',
      height: '405px',
      erd: null
    };
  },
  props: {
    attachmentId: {
      type: String
    }
  },
  created () {
    if (flv.isSupported()) {
    }
    this.erd = elementResizeDetectorMaker();
  },
  computed: {
    maxHeight () {
      return `${document.body.clientHeight - 122}px`;
    }
  },
  methods: {
    click () {
      if (this.playing) {
        this.player.pause();
        this.playing = false;
      } else {
        this.player.play();
        this.playing = true;
      }
    },
    previewChange () {
      this.loading = true;
      uploadApi.getPreviewUrl({ attachmentId: this.attachmentId }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.isShow = true;
          const item = data.data.item;
          this.title = item.originalFileName;
          this.videoUrl = data.data.url;
          this.videoType = item.fileType;
          this.$nextTick(() => {
            this.erd.listenTo(document.getElementById('videoBox'), this.resizeVideo);
            this.initVideo();
          });
          this.loading = false;
        } else if (data.code === this.$constant.responseCode.FILE_MERGE) {
          this.previewFailureTip(data.msg);
        } else if (data.code === this.$constant.responseCode.FILE_DAMAGE) {
          this.previewFailureTip(data.msg);
        }
      }).catch((error) => {
        console.error(error);
        this.file = '';
        this.loading = false;
        this.$message({
          type: 'info',
          message: '预览失败，请重试!',
          duration: 1000
        });
      });
    },
    /**
     *重新设置视频框大小
     *@author chenguang
     *@date 2021-08-19
     */
    resizeVideo (element) {
      const height = element.offsetHeight;
      const width = (height / 9) * 16;
      this.height = `${height}px`;
      this.width = `${width.toFixed(0)}px`;
    },
    /**
     *初始化video播放器
     *@author chenguang
     *@date 2021-08-19
     */
    initVideo () {
      this.player = flv.createPlayer({
        type: 'mp4',
        url: this.videoUrl
      });
      this.$nextTick(() => {
        const video = document.querySelector('#myvideo');
        this.player.attachMediaElement(video);
        this.player.load();
      });
    },
    /**
     *因文件损坏或仍在合并时的导致无法预览时的提示
     *@author chenguang
     *@date 2021-08-13
     */
    previewFailureTip (msg, type = 'info') {
      this.$confirm(msg, '文件预览提示', {
        showCancelButton: false,
        confirmButtonText: '确定',
        type: type
      }).then(() => {
        this.closeFn();
      }).catch(() => {
      });
    },
    closeFn () {
      this.$emit('dialogClose');
      this.isShow = false;
    }
  },
  watch: {
    attachmentId: {
      handler (value) {
        this.url = '';
        if (value && value !== '') {
          this.previewChange();
        }
      },
      immediate: true
    }
  }
};
</script>

<style scoped>
</style>
