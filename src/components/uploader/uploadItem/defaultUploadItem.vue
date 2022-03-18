<template>
  <li class="upload-list-item animate__animated animate__fadeInLeftBig">
    <div class="upload-list-item-div">
      <div class="upload-list-item-status"
           :style="{color: item.status === uploadStatus.wait || item.status === uploadStatus.pause || item.status === uploadStatus.calcMd5 || item.status === uploadStatus.readyToUpload
            ? '#FFB16C' : item.status === uploadStatus.uploading
             ? '#3393FC' : item.status === uploadStatus.success
              ? '#33C367' : '#FF6161'}">
        {{item.status === uploadStatus.calcMd5 ? `${item.status}${item.calcMd5Progress}%` : item.status === uploadStatus.uploading ? `${item.uploadSpeed}${item.speedUnit}` : item.status}}
      </div><!-- 状态栏 -->
      <label class="label-close">
        <svg-icon v-if="!disabled" class="btn-file-delete" :size=18 fill="#ffffff" icon-class="close" @click="deleteFile()"></svg-icon>
        <svg-icon v-if="disabled" class="btn-file-download" :size=18 fill="#ffffff" icon-class="download" @click="download(item)"></svg-icon>
      </label>
      <div v-if="!item.hasUploaded" @mouseover="mouseOver()" @mouseleave="mouseLeave()">
        <div class="upload-list-item-pause-start">
          <svg-icon v-show="item.showPause" class="btn-pause-start" v-if="item.status === uploadStatus.uploading" icon-class="upload-pause" @click="pause()"></svg-icon>
          <svg-icon class="btn-pause-start" v-if="item.status === uploadStatus.pause" icon-class="upload-start" @click="start()"></svg-icon>
        </div>
        <wave-progress
          style="top: 15px;"
          class="ball"
          :key="item.uniqueId"
          :rate="item.uploadedProgress"
          :status="item.status"
          :bSize="100"
          :fontSize="28"
        ></wave-progress>
      </div>
      <div v-else-if="!imageType.includes(item.fileType)" :style="{backgroundImage: 'url(' + fileSvg + ')' }" class="success-file-svg"></div><!-- 之前已上传或上传成功的文件样式 -->
      <el-image
        v-else
        ref="imagePreview"
        :src="defaultImageurl"
        :preview-src-list="srcList">
        <div slot="error" class="image-slot">
          <i class="el-icon-picture-outline"></i>
        </div>
      </el-image>
      <div class="upload-file-name" :title="item.fileName" @click="openPreview(item)">{{item.fileName}}</div>
    </div>
  </li>
</template>

<script>
/**
   *默认的上传文件item
   *@author chenguang
   *@date 2021/1/18 14:21
   */
import fileSvg from '../image/file.svg';
import file from '../mixin/file';
import waveProgress from '@/components/progress/index';
export default {
  name: 'uploadItem',
  components: {
    waveProgress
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
    overflow: hidden;
    background-color: #fff;
    border: 1px solid #c0ccda;
    border-radius: 6px;
    position: relative;
    box-sizing: border-box;
    width: 148px;
    height: 148px;
    margin-left: 8px;
    display: inline-block;
  }
  .upload-list-item-div {
    text-align: center;
    position: relative;
    width: inherit;
    height: inherit;
  }
  .upload-list-item-status {
    top: -11px;
    position: absolute;
    width: 100%;
    font-size: 14px;
    text-align: left;
    text-indent: 4px;
  }
  .upload-list-item-pause-start {
    position: absolute;
    top: 55px;
    left: 63px;
    z-index: 100;
  }
  .upload-list-item-pause-start:hover {
    cursor: pointer;
  }
  .btn-pause-start {
    fill: rgb(132,219,163);
  }
  .btn-file-delete,.btn-file-download {
    transform: rotate(
        -45deg
    );
    border-radius: 50%;
    left: 14px;
    top: 8px;
    position: absolute;
  }
  .btn-file-delete:hover {
    cursor: pointer;
    background-color: #ff6161;
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  }
  .btn-file-download:hover {
    cursor: pointer;
    background-color: #3d9cd0;
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  }
  .success-file-svg {
    background-size: 124px 124px;
    position: absolute;
    text-align: center;
    height: 124px;
    width: 124px;
    left: 12px;
    top: 11px;
  }
  .upload-file-name {
    transition: all .3s;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    bottom: -6px;
    position: absolute;
    width: 143px;
    cursor: pointer;
    &:hover {
      color: #3a8ee6;
    }
  }
  ::v-deep.el-image {
    margin-top: 24px;
    width: 130px;
    height: 100px;
  }
  .label-close {
    display: block;
    position: absolute;
    right: -17px;
    top: -7px;
    width: 46px;
    height: 26px;
    background: #33c367;
    text-align: center;
    transform: rotate(
        45deg
    );
    box-shadow: 0 1px 1px #ccc;
  }
  ::v-deep.el-image {
    .image-slot {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      background: #f5f7fa;
      color: #909399;
      font-size: 30px;
    }
  }
</style>
