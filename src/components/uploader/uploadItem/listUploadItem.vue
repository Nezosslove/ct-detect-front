<template>
  <li class="upload-list-item">
    <div class="upload-progress" style="width: 100%;">
        <svg-icon class="btn-pause-start" title="暂停" v-if="item.status === uploadStatus.uploading" icon-class="up-pause" @click="pause()"></svg-icon>
        <svg-icon class="btn-pause-start" title="开始"  v-if="item.status === uploadStatus.pause" icon-class="up-play" @click="start()"></svg-icon>
        <svg-icon class="btn-pause-start" title="下载" v-if="item.hasUploaded" icon-class="download" @click="download(item)"></svg-icon>
      <span class="upload-file-name" @click="openPreview(item)">{{item.fileName}}</span>
      <el-image
        ref="imagePreview"
        style="display: none;"
        :src="defaultImageurl"
        :preview-src-list="srcList">
      </el-image>
      <div class="progress-bar" v-if="!item.hasUploaded">
        <div style="height: 28px;background: rgba(175,209,246,.3);" :style="{'width':+item.uploadedProgress+'%'}"></div>
      </div>
      <span class="label-close">
        <i v-if="!disabled" class="el-icon-close" @click="deleteFile"></i>
      </span>
      <div class="upload-list-item-status"
           :style="{color: item.status === uploadStatus.wait || item.status === uploadStatus.pause || item.status === uploadStatus.calcMd5 || item.status === uploadStatus.readyToUpload
            ? '#FFB16C' : item.status === uploadStatus.uploading
             ? '#3393FC' : item.status === uploadStatus.success
              ? '#33C367' : '#FF6161'}">
        {{item.status === uploadStatus.calcMd5 ? `${item.status}${item.calcMd5Progress}%` : item.status === uploadStatus.uploading ? `${item.uploadedProgress}%` : item.status}}
      </div>
      <div v-if="!item.hasUploaded" class="upload-list-item-speed">
        {{item.uploadSpeed}}{{item.speedUnit}}
      </div>
    </div>
  </li>
</template>

<script>
/**
   *默认的上传文件item
   *@author chenguang :style="{'background':item.uploadedProgress?'#afd1f6':'','width':+item.uploadedProgress+'%'}"
   *@date 2021/1/18 14:21
   */
import fileSvg from '../image/file.svg';
import file from '../mixin/file';
// import waveProgress from '@/components/progress/index'
export default {
  name: 'listUploadItem',
  components: {
    // waveProgress
  },
  mixins: [file],
  data () {
    return {
      fileSvg: fileSvg // 文件图标
    };
  }
};
</script>
<style lang="scss" scoped>
  .upload-list-item {
    transition: background-color .3s;
    margin-top: 2px;
    position: relative;
    border-bottom: 1px solid #e6e7ea;
    .upload-file-name {
      margin-left: 5px;
      line-height: 20px;
    }
    .preview-image {
      display: none;
    }
    &:hover {
      background-color: #ecf5ff;
      .upload-file-name {
        color: #3a8ee6;
        font-size: 16px;
        cursor: pointer;
      }
    }
  }
  .upload-progress {
    height: 28px;
    position: relative;
    line-height: 24px;
    * {
      vertical-align: middle;
    }
  }
  .upload-list-item-status, .upload-list-item-speed {
    float: right;
    margin-right: 4px;
  }
  .label-close {
    float: right;
    line-height: 24px;
    .el-icon-close {
      transition: font-size .3s;
      font-size: 18px;
      color: red;
      font-weight: bold;
      &:hover {
        cursor: pointer;
        font-size: 20px;
      }
    }
  }
  .btn-pause-start {
    margin-right: 8px;
    font-size: 29px !important;
    cursor: pointer;
  }
  .progress-bar {
    position: absolute;
    height: 28px;
    width: calc(100% - 46px);
    top: 0;
    left: 28px;
  }
</style>
