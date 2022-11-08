<template>
  <div class="upload-box" style="width: 100%;">
    <div class="upload-card" @click="clickUpload" v-if="!listShow && !disabled">
      <i class="upload-add el-icon-plus"></i>
    </div>
    <template v-else>
      <div v-if="!disabled" class="upload-button">
        <el-button class="list-upload-btn" type="primary" @click="clickUpload">点击上传</el-button>
      </div>
    </template>
    <input v-if="multiple" style="display: none;" type="file" ref="uploadBtn" id="uploadFile" @change="fileAdd" :accept="accept" multiple/>
    <input v-else style="display: none;" type="file" ref="uploadBtn" id="uploadFile" @change="fileAdd" :accept="accept"/>
    <div style="width: 100%;max-height: 152px;overflow-y: auto;" v-if="listShow">
      <ul class="file-list2">
        <list-upload-item v-for="item in fileList"
                          :ref="'uploadItem' + item.uniqueId"
                          :item="item"
                          :key="item.uniqueId"
                          :bucket="bucket"
                          :disabled="disabled"
                          :sessionId="sessionId"
                          :needToConfirm="needToConfirm"
                          @MD5ComputedComplete="MD5ComputedCompleteFn"
                          @uploadStatusChange="uploadStatusChangeFn"
                          @removeFromUploadList="removeFromUploadListFn"
                          @item-upload-success="handleItemUploadSuccess"
                          @addRemoveFileIdList="addRemoveFileIdList"
                          @remove-prepare-to-upload-list="removeFromPrepareToUploadList"
                          @openPreview="openPreview"
        />
      </ul>
    </div>
    <scrollpane v-if="!listShow" :style="{height: '148px'}">
      <ul class="file-list" >
        <upload-item v-for="item in fileList"
                     :title="item.uniqueId"
                     :ref="`uploadItem${item.uniqueId}`"
                     :item="item"
                     :key="item.uniqueId"
                     :bucket="bucket"
                     :disabled="disabled"
                     :sessionId="sessionId"
                     :needToConfirm="needToConfirm"
                     @MD5ComputedComplete="MD5ComputedCompleteFn"
                     @uploadStatusChange="uploadStatusChangeFn"
                     @removeFromUploadList="removeFromUploadListFn"
                     @item-upload-success="handleItemUploadSuccess"
                     @addRemoveFileIdList="addRemoveFileIdList"
                     @remove-prepare-to-upload-list="removeFromPrepareToUploadList"
                     @openPreview="openPreview"
        />
      </ul>
    </scrollpane>
    <preview-p-d-f v-if="showPreviewPdf" :attachment-id="previewPdfId" @dialogClose="closePreviewPdfDialog"/>
    <preview-video v-if="showPreviewVideo" :attachment-id="previewVideoId" @dialogClose="closePreviewVideoDialog"/>
  </div>
</template>

<script>
import uploadItem from './uploadItem/defaultUploadItem';
import listUploadItem from './uploadItem/listUploadItem';
import fileSvg from './image/file.svg';
import uploadApi from '@/api/upload';
import validate from './mixin/validate';
import { uploadStatus } from './constant';
import scrollpane from '@/components/scrollpane/index';
import previewPDF from '@/components/previewPDF/index';
import previewVideo from '@/components/previewVideo/index';
/**
   *分片上传组件，默认类型
   *@author chenguang
   *@date 2020/9/10 23:09
   */
export default {
  name: 'index',
  components: {
    scrollpane,
    uploadItem,
    listUploadItem,
    previewPDF,
    previewVideo
  },
  mixins: [validate],
  data () {
    const md5ComputedResult = {
      computing: '计算中',
      completed: '计算完毕'
    };
    const ACCEPT_CONFIG = {
      image: ['.png', '.jpg', '.jpeg', '.gif', '.bmp'],
      video: ['.mp4', '.rmvb', '.mkv', '.wmv', '.flv'],
      document: ['.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.pdf', '.txt', '.tif', '.tiff', '.ceb'],
      getAll () {
        return [...this.image, ...this.video, ...this.document];
      }
    };
    return {
      showPreviewPdf: false, // 是否显示预览pdf文件的弹窗
      showPreviewVideo: false, // 是否显示预览视频文件的弹窗
      removeEmptyFlag: false, // 移除文件导致的文件列表为空的标志位
      previewPdfId: '', // pdf文件id
      previewVideoId: '', // 视频文件id
      fileSvg: fileSvg,
      removeFileIdList: [], // 需要删除的文件attachmentId列表
      newUploadedFileIdList: [], // 刚刚上传的文件的attachmentId列表
      md5ComputedResult: md5ComputedResult,
      uploadStatus: uploadStatus,
      sessionId: '', // 附件sessionId
      uploadIngItemId: '', // 正在上传中的附件id
      acceptType: ACCEPT_CONFIG.getAll(), // 允许上传的文件类型
      fileList: [], // 文件列表(包括已上传的、等待上传的、正在上传的)
      prepareToUploadList: [], // 准备上传的文件列表(不包括已经上传完成的文件)
      startUploadFlag: false // 开始上传(即所有文件是否都以上传完毕)
    };
  },
  props: {
    /* sessionId */
    value: {
      type: String
    },
    /* 后台minio文件服务器存储的桶名 */
    bucket: {
      type: String,
      default: 'detect'
    },
    /* 是否开启多文件上传,单文件上传的情况下会直接覆盖原文件 */
    multiple: {
      type: Boolean,
      default: true
    },
    /* 文件列表显示卡片/列表 */
    listShow: {
      type: Boolean,
      default: false
    },
    /* 文件上传类型限制,以点开头,多个以逗号隔开 */
    accept: {
      type: String,
      default: '*.*'
    },
    /* 限制上传文件的大小 必须以数字开头,以GiB MiB KiB结尾 */
    sizeLimit: {
      type: String,
      default: 'none'
    },
    /* 上传文件的数量限制 */
    numberLimit: {
      type: Number,
      default: 0
    },
    /* 是否只读 */
    disabled: {
      type: Boolean,
      default: false
    },
    /* 是否需要确认,默认为true,表明上传的文件需要经过保存确认后才会生效，如果为false，则不需要确认直接生效 */
    needToConfirm: {
      type: Boolean,
      default: true
    }
  },
  watch: {
    accept: {
      handler (val) {
        this.acceptType = val.split(',');
      },
      immediate: true
    },
    value: {
      handler (val) {
        if (this.removeEmptyFlag) { // 因删除文件导致附件列表长度为0，触发sessionId为null的情况，详见removeFromUploadListFn()方法，主要用于处理附件必填
          this.removeEmptyFlag = false;
          return;
        }
        if (val !== '' && val && val !== this.sessionId) {
          this.sessionId = this.value;
          this.fileList = [];
          this.removeFileIdList = [];
          this.getFileList(); // sessionId已存在的情况下查询是否有已上传的文件
        } else if (val === '' || !val) { // sessionId为空的情况下文件列表置空
          this.fileList = [];
          this.removeFileIdList = [];
        }
      },
      immediate: true
    }
  },
  methods: {
    /**
       *点击开始上传 step-1
       *@author chenguang
       *@date 2020-09-11
       */
    clickUpload () {
      this.$refs.uploadBtn.click();
      if (this.value === '' || this.sessionId === '' || !this.value) {
        this.sessionId = this.generateUUID();
      }
    },
    /**
       *上传文件已添加调用，分片上传的开始 step-2
       *@author chenguang
       *@date 2020/9/10 23:18
       */
    async fileAdd (evt) {
      const uploadFileList = this.$refs.uploadBtn.files; // 获取选中的文件
      if (this.validateFile(uploadFileList)) { // 文件校验判断，校验通过才进入上传队列
        if (this.fileList.length === 0) { // 没有已存在文件下新增上传采用push方法推送至上传队列
          this.pushToQueue(uploadFileList);
        } else {
          if (this.startUploadFlag) { // 仍有文件在上传中
            const hasUploadedNum = this.fileList.filter(item => item.hasUploaded).length;
            if (hasUploadedNum === 0) { // 从后台返回的文件数量
              this.pushToQueue(uploadFileList);
            } else {
              this.spliceToQueue(this.fileList.length - hasUploadedNum, uploadFileList);
            }
          } else { // 已存在文件下新增上传,采用unshift方法推送至上传队列
            this.spliceToQueue(0, uploadFileList);
          }
        }
      }
      evt.target.value = '';
    },
    /**
       *将文件推送至上传队列等待上传(添加至指定位置) step-4-1
       *@author chenguang
       *@date 2021/2/2 16:23
       */
    spliceToQueue (index, files) {
      const list = [];
      for (const item of files) { // 循环遍历需要上传的文件列表
        const blob = item; // 获取文件
        const filesize = blob.size; // 获取文件大小
        const filename = blob.name; // 获取文件名
        const fileType = blob.name.substring(blob.name.lastIndexOf('.') + 1).toLocaleLowerCase(); // 获取文件类型
        const uploadFile = this.packageFile(filename, filesize, fileType, blob);
        list.push(uploadFile);
      }
      this.coverOriginalFile();
      this.fileList.splice(index, 0, ...list);
      this.startUploadFlag = true; // 开始上传标识设置为true
    },
    /**
       *将文件推送至上传队列等待上传 step-4-2
       *@author chenguang
       *@date 2021/1/28 16:42
       */
    pushToQueue (files) {
      for (const item of files) { // 循环遍历需要上传的文件列表
        const blob = item; // 获取文件
        const filesize = blob.size; // 获取文件大小
        const filename = blob.name; // 获取文件名
        const fileType = blob.name.substring(blob.name.lastIndexOf('.') + 1).toLocaleLowerCase(); // 获取文件类型(全部转换为小写)
        const uploadFile = this.packageFile(filename, filesize, fileType, blob);
        this.coverOriginalFile();
        this.fileList.push(uploadFile); // 入文件上传队列
        this.startUploadFlag = true; // 开始上传标识设置为true
      }
    },
    /**
     *是否覆盖原文件
     *@author chenguang
     *@date 2021-08-25
     */
    coverOriginalFile () {
      if (!this.multiple) { // 单文件上传为覆盖上传,需要移除之前的文件
        if (this.fileList.length === 1) {
          const originalFile = this.fileList[0]; // 原先上传的文件
          if (originalFile.status === this.uploadStatus.uploading) { // 文件在上传中
            this.$refs['uploadItem' + originalFile.uniqueId][0].deleteFile();
          } else { // 已经上传成功的文件
            this.$refs['uploadItem' + originalFile.uniqueId][0].remove();
            this.addRemoveFileIdList(originalFile.id);
            this.fileList.pop();
          }
        }
      }
    },
    /**
       *校验文件类型是否符合规则 step-3
       *@author chenguang
       *@date 2021/1/28 15:45
       */
    validateFile (files) {
      if (this.validateFileType(this.acceptType, files)) { // 文件类型验证
        if (this.validateFileSize(this.sizeLimit, files)) { // 文件大小验证
          if (this.validateFileNum(this.numberLimit, files.length, this.fileList.length)) { // 文件数量验证
            return true;
          } else {
            return false;
          }
        } else {
          return false;
        }
      } else {
        return false;
      }
    },
    /**
       *md5计算完毕后的回调
       *@author chenguang
       *@date 2021/3/5 13:48
       */
    MD5ComputedCompleteFn (uniqueId) {
      if (this.uploadIngItemId === '') {
        this.uploadIngItemId = uniqueId;
        this.$refs['uploadItem' + uniqueId][0].startUpload();
      }
    },
    /**
       *文件状态改变后的回调
       *@author chenguang
       *@date 2021/3/5 14:34
       */
    uploadStatusChangeFn ({ uniqueId, status }) {
      switch (status) {
        case this.uploadStatus.wait: { // 等待中
          this.prepareToUploadList.forEach(item => {
            if (item.uniqueId === uniqueId) {
              item.status = status;
            }
          });
          break;
        }
        case this.uploadStatus.uploading: { // 上传中
          if (this.uploadIngItemId === '') {
            this.prepareToUploadList.forEach(item => {
              if (item.uniqueId === uniqueId) {
                item.status = status;
              }
            });
            this.startUploadItem(uniqueId);
          } else if (this.uploadIngItemId !== uniqueId) { // 有其他文件正在上传,文件状态设置为等待中
            this.$refs['uploadItem' + uniqueId][0].setStatus(this.uploadStatus.wait);
          }
          break;
        }
        case this.uploadStatus.pause: { // 暂停
          this.prepareToUploadList.forEach(item => {
            if (item.uniqueId === uniqueId) {
              item.speedUnit = 'b/s';
              item.uploadSpeed = 0;
              item.status = status;
              if (this.uploadIngItemId === uniqueId) {
                this.uploadIngItemId = '';
              }
            }
          });
          // 上传下一个满足上传条件的文件
          const item = this.prepareToUploadList.find(item => item.status === this.uploadStatus.wait);
          if (item) { // 查询到满足上传条件的文件
            this.startUploadItem(item.uniqueId);
          }
          break;
        }
        case this.uploadStatus.success: { // 成功
          this.uploadIngItemId = ''; // 正在上传的文件id置空
          this.prepareToUploadList.forEach(item => {
            if (item.uniqueId === uniqueId) {
              item.status = status;
            }
          });
          // 上传下一个满足上传条件的文件
          const item = this.prepareToUploadList.find(item => item.status === this.uploadStatus.wait);
          if (item) { // 查询到满足上传条件的文件
            this.startUploadItem(item.uniqueId);
          }
          break;
        }
        case this.uploadStatus.damage: { // 损坏 暂时先这样处理 后续待定
          this.uploadIngItemId = ''; // 正在上传的文件id置空
          this.prepareToUploadList = this.prepareToUploadList.filter(item => item.uniqueId !== uniqueId); // 从准备上传的文件列表中移除损坏的文件
          // 上传下一个满足上传条件的文件
          const item = this.prepareToUploadList.find(item => item.status === this.uploadStatus.wait);
          if (item) { // 查询到满足上传条件的文件
            this.startUploadItem(item.uniqueId);
          }
          break;
        }
        default:
          break;
      }
    },
    /**
     *将对应id的文件移除出上传队列
     *@author chenguang
     *@date 2021-08-14
     */
    removeFromPrepareToUploadList ({ uniqueId }) {
      this.prepareToUploadList = this.prepareToUploadList.filter(item => item.uniqueId !== uniqueId); // 从准备上传的文件列表中移除已上传成功的文件
    },
    /**
       *根据id开启文件的上传
       *@author chenguang
       *@date 2021/3/6 14:04
       */
    startUploadItem (uniqueId) {
      this.uploadIngItemId = uniqueId;
      this.$refs['uploadItem' + uniqueId][0].startUpload(); // 开始上传
    },
    /**
       *获取已上传的文件列表
       *@author chenguang
       *@date 2021/2/2 11:02
       */
    getFileList () {
      uploadApi.findBySessionId({ sessionId: this.sessionId }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          for (const item of data.data) {
            const file = {
              fileName: item.originalFileName,
              id: item.id,
              uniqueId: item.id,
              identifier: item.identifier,
              fileType: item.fileType, // 原文件类型
              hasUploaded: true // 是否从后台查询的数据，此处为true
            };
            this.fileList.push(file);
          }
        }
      });
    },
    /**
     *获取文件长度
     *@author chenguang
     *@date 2021-07-22
     */
    getFileListLength () {
      return this.fileList.length;
    },
    /**
     *从上传队列中移除该文件
     *@author chenguang
     *@date 2021/3/7 9:18
     */
    removeFromUploadListFn (uniqueId) {
      const index = this.fileList.findIndex(item => item.uniqueId === uniqueId);
      this.fileList.splice(index, 1);
      if (this.fileList.length === 0) { // 文件列表为空后,将sessionId置空
        this.removeEmptyFlag = true;
        this.sessionId = null;
        this.$emit('input', this.sessionId);
      }
    },
    /**
       *打包封装上传文件对象
       *@author chenguang
       *@date 2021/2/2 15:57
       */
    packageFile (filename, filesize, fileType, blob) {
      const uploadFile = {
        id: '',
        uniqueId: this.generateUUID(), // 前端上传的唯一id
        fileName: filename, // 文件名
        serverFilename: '', // 上传成功后的文件服务器中的文件名
        fileSize: filesize, // 文件大小
        fileType: fileType, // 文件类型
        identifier: '', // 文件md5值
        file: blob, // 文件
        status: this.uploadStatus.wait, // 文件上传状态
        chunks: [], // 分块列表
        uploadSpeed: 0, // 上传速度
        speedUnit: 'b/s', // 上传速度单位
        uploadedChunks: 0, // 已上传的分块数
        uploadedChunkNumbers: [], // 已上传的分片索引列表
        computedMd5Result: this.md5ComputedResult.computing, // 计算文件md5的结果1.计算中;2.计算完毕
        calcMd5Progress: 0, // 文件md5的计算进度
        uploadedProgress: 0, // 文件的上传进度
        showPause: false, // 是否显示暂停按钮
        hasUploaded: false // 是否从后台查询的数据，此处为false
      };
      this.prepareToUploadList.push({ uniqueId: uploadFile.uniqueId, status: '' });
      return uploadFile;
    },
    /**
     *预览文件
     *@author chenguang
     *@date 2021-08-10
     */
    openPreview (item) {
      const vieoType = ['mp4', 'rmvb', 'mkv', 'wmv', 'flv'];
      item.fileType = item.fileType.toLocaleLowerCase();
      if (item.fileType === 'pdf') { // 预览pdf文件
        this.showPreviewPdf = true;
        this.$nextTick(() => {
          this.previewPdfId = item.id;
        });
      } else if (vieoType.includes(item.fileType)) {
        this.showPreviewVideo = true;
        this.$nextTick(() => {
          this.previewVideoId = item.id;
        });
      } else {
        this.$confirm(`${item.fileType}类型的文件暂不支持在线预览，请下载后查看`, '文件预览提示', {
          showCancelButton: false,
          confirmButtonText: '确定',
          type: 'warning'
        }).then(() => {
        }).catch(() => {
        });
      }
    },
    /**
     *关闭pdf预览窗口回调
     *@author chenguang
     *@date 2021-08-25
     */
    closePreviewPdfDialog () {
      this.showPreviewPdf = false;
      this.previewPdfId = '';
    },
    /**
     *关闭视频预览回调
     *@author chenguang
     *@date 2021-08-25
     */
    closePreviewVideoDialog () {
      this.showPreviewVideo = false;
      this.previewVideoId = '';
    },
    generateUUID () {
      let d = new Date().getTime();
      let uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      uuid = uuid.replace(/-/g, '');
      return uuid;
    },
    /**
     *记录上传成功的文件的id
     *@author chenguang
     *@date 2021-08-24
     */
    handleItemUploadSuccess (data) {
      this.newUploadedFileIdList.push(data.id);
      this.$emit('item-upload-success', data);
      this.$emit('input', this.sessionId);
    },
    /**
     *添加记录移除文件的id
     *@author chenguang
     *@date 2021-08-21
     */
    addRemoveFileIdList (id) {
      this.removeFileIdList.push(id);
      this.$emit('item-removed', id);
    },
    /**
     *进行文件的删除及保存确认
     *@author chenguang
     *@date 2021-08-21
     */
    handleConfirm () {
      if (this.needToConfirm) {
        if (this.removeFileIdList.length !== 0) { // 文件删除
          uploadApi.deleteByIds(this.removeFileIdList);
          this.removeFileIdList = [];
        }
        if (this.newUploadedFileIdList.length !== 0) { // 文件确认
          uploadApi.confirmAttachment(this.newUploadedFileIdList);
          this.newUploadedFileIdList = [];
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
$width: 148px;
$height: $width;
  .upload-box{
    /*display: flex;*/
  }
  .upload-card{
    background-color: #fbfdff;
    border: 1px dashed #c0ccda;
    border-radius: 8px;
    box-sizing: border-box;
    width: $width;
    height: $height;
    cursor: pointer;
    line-height: 146px;
    vertical-align: top;
    text-align: center;
    float: left;
    margin-right: 8px;
  }
  .upload-card:hover {
    border-color: #409EFF
  }
  .upload-add {
    font-size: 28px;
    color: #8c939d;
  }
  .file-list {
    margin: 0;
    vertical-align: top;
    padding-left: 0px;
    height: $height;
  }
  .upload-button {
    margin-bottom: 2px;
    .list-upload-btn {
      background-color: #409EFF;
      padding: 8px 8px;
    }
  }
  .file-list2 {
    vertical-align: top;
    padding-left: 0px;
    margin: 0;
  }
</style>
