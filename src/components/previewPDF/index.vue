<template>
  <ct-dialog
    :title="title"
    v-loading="loading"
    :visible.sync="isShow"
    :close-on-click-modal="false"
    append-to-body
    :before-close="closeFn"
    height="90%"
    width="1000px"
  >
    <iframe class="previewIframe" style="width: 100%; height: 99%;" id="show-iframe"  frameborder=0 name="showHere" scrolling=auto :src.sync="url"></iframe>
  </ct-dialog>
</template>

<script>
/**
   *pdf文件预览
   *@author chenguang
   *@date 2021-08-10
   */
import uploadApi from '@/api/upload/index';
export default {
  name: 'index',
  data () {
    return {
      loading: false,
      title: '',
      url: '',
      baseUrl: '/static/plugin/pdfjs/web/viewer.html',
      filePath: '',
      isShow: false
    };
  },
  props: {
    attachmentId: {
      type: String
    }
  },
  methods: {
    previewChange () {
      this.loading = true;
      uploadApi.getPreviewUrl({ attachmentId: this.attachmentId }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.isShow = true;
          const item = data.data.item;
          this.title = item.originalFileName;
          this.filePath = data.data.url;
          this.url = this.baseUrl + '?file=' + encodeURIComponent(this.filePath);
          this.loading = false;
        } else if (data.code === this.$constant.responseCode.FILE_MERGE) {
          this.previewFailureTip(data.msg);
        } else if (data.code === this.$constant.responseCode.FILE_DAMAGE) {
          this.previewFailureTip(data.msg);
        }
      }).catch(() => {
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

<style lang="scss" scoped>

</style>
