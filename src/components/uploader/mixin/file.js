/**
 *文件上传mixin
 *@author chenguang
 *@date 2021/1/30 9:42
 */
import uploadApi from '@/api/upload';
import { uploadStatus, requestCode } from '../constant';
import SparkMD5 from 'spark-md5';
import { downloadFile } from '@/common/js/utils';
export default {
  data () {
    const md5ComputedResult = {
      computing: '计算中',
      completed: '计算完毕'
    };
    return {
      defaultImageurl: '', // 图片预览
      imageType: ['png', 'jpg', 'jpeg', 'gif', 'bmp'],
      srcList: [], // 图片预览
      uploadStatus: uploadStatus,
      requestCode: requestCode,
      md5ComputedResult: md5ComputedResult,
      totalChunks: 0, // 总文件分片数
      uploadItem: {},
      showPause: false,
      lastTimeUploadedSize: 0, // 用于记录上一次上传速度计算时上传了多少字节
      startTime: new Date().getTime(), // 记录上传速度时的开始时间
      startFlag: false // 文件上传开始标识(用于暂停和开始)
    };
  },
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    needToConfirm: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: true
    },
    index: {
      type: Number,
      default: 0
    },
    /* 分片大小(默认2MB) */
    chunkSize: {
      type: Number,
      default: 2 * 1024 * 1024
    },
    /* 是否开启分片上传 */
    splitUpload: {
      type: Boolean,
      default: true
    },
    /* 后台minio桶名 */
    bucket: {
      type: String,
      default: ''
    },
    /* 对应的文件sessionId */
    sessionId: {
      type: String,
      default: ''
    },
    retry: {
      type: Number,
      default: 3
    }
  },
  async created () {
    if (!this.item.hasUploaded) {
      const identifier = await this.computeMD5(this.item); // 计算文件md5值
      this.item.identifier = identifier;
      this.setStatus(this.uploadStatus.wait); // 文件状态设为"等待上传"
      this.$emit('MD5ComputedComplete', this.item.uniqueId);
    } else { // 已上传的文件
      if (this.imageType.includes(this.item.fileType)) { // 图片类型的文件
        this.previewChange();
      }
    }
  },
  methods: {
    /**
     *计算文件md5(分片计算，以追加的方式计算md5值，防止计算大文件的md5值消耗浏览器性能，导致浏览器卡死)
     *@author chenguang
     *@date 2020/9/10 23:25
     *@param 自定义封装的文件对象 -> packageFile()
     */
    computeMD5 (uploadFile) {
      const that = this;
      const file = uploadFile.file;
      const fileSuffix = uploadFile.fileName.substring(uploadFile.fileName.lastIndexOf('.')); // 原文件名后缀(即文件类型)
      let chunkIndex = 0; // 文件分块索引
      this.setStatus(this.uploadStatus.calcMd5); // 文件状态设为"计算md5"
      return new Promise(function (resolve, reject) {
        const fileReader = new FileReader();
        const blobSlice = File.prototype.slice || File.prototype.mozSlice || File.prototype.webkitSlice;
        let currentChunk = 0;
        let md5 = '';
        const chunks = Math.ceil(file.size / that.chunkSize);
        const spark = new SparkMD5.ArrayBuffer();
        loadNext();
        fileReader.onload = e => {
          spark.append(e.target.result);
          if (currentChunk < chunks) {
            const calcMd5Progress = currentChunk / chunks * 100;
            uploadFile.calcMd5Progress = calcMd5Progress.toFixed(2);
            currentChunk++; // 以分块追加读取的形式读取文件的md5，防止大型文件读取时浏览器端一次性读入大量数据造成浏览器崩溃
            loadNext();
          } else {
            md5 = spark.end();
            uploadFile.calcMd5Progress = 100;
            uploadFile.computedMd5Result = that.md5ComputedResult.completed; // md5计算结果设置为计算完毕
            uploadFile.identifier = md5;
            console.log(`${uploadFile.fileName}md5值计算完毕`);
            resolve(md5);
          }
        };
        fileReader.onerror = function () {
          reject(new Error(`文件${file.name}计算md5值失败`));
        };
        function loadNext () {
          const start = currentChunk * that.chunkSize;
          const end = ((start + that.chunkSize) >= file.size) ? file.size : start + that.chunkSize;
          const blobChunk = blobSlice.call(file, start, end); // 顺便获取文件切片(￣▽￣)"
          if (blobChunk.size > 0) {
            setChunks(chunkIndex++, blobChunk, end - start).then((chunk) => {
              uploadFile.chunks.push(chunk);
            });
          }
          fileReader.readAsArrayBuffer(blobChunk);
        }
        function setChunks (index, blobChunk, blobChunkSize) {
          return computedChunkMd5(blobChunk).then((chunkMd5) => {
            const chunk = {
              chunk: blobChunk, // 切割后的文件分块
              chunkName: `${uploadFile.identifier}${fileSuffix}-${index}`, // 切割后的当前文件分块名
              chunkSize: blobChunkSize, // 当前分块大小
              chunkIdentifier: chunkMd5, // 当前分片的md5值
              fileName: uploadFile.fileName, // 分块所属的文件的名称
              fileSize: uploadFile.fileSize, // 分块所属的文件的大小
              chunkNumber: index, // 当前分块的索引
              totalChunks: chunks // 总分块数量
            };
            return chunk;
          });
        }
        function computedChunkMd5 (chunk) {
          let md5 = '';
          return new Promise(function (resolve, reject) {
            const fileReader = new FileReader();
            const spark = new SparkMD5.ArrayBuffer();
            fileReader.readAsArrayBuffer(chunk);
            fileReader.onload = e => {
              spark.append(e.target.result);
              md5 = spark.end();
              resolve(md5);
            };
            fileReader.onerror = function () {
              console.error('分片计算md5值失败');
              reject(new Error('分片计算md5值失败'));
            };
          });
        }
      });
    },
    /**
     *开始上传
     *@author chenguang
     *@date 2021/3/5 13:57
     */
    async startUpload () {
      this.setStatus(this.uploadStatus.uploading); // 设置文件状态为上传中
      this.startFlag = true;
      const isExitData = await uploadApi.exist({ identifier: this.item.identifier });
      if (isExitData.data.code === this.requestCode.rapid_upload) { // 秒传判断
        const confirmFlag = this.needToConfirm ? '0' : '1';
        uploadApi.rapid({ sessionId: this.sessionId, identifier: this.item.identifier, filename: this.item.fileName, confirmFlag: confirmFlag }).then(({ data }) => {
          if (data.code === this.$constant.responseCode.OK) {
            this.item.uploadedProgress = 100;
            this.item.id = data.data.id;
            this.item.serverFilename = data.data.serverFilename;
            this.setStatus(this.uploadStatus.success); // 设置文件状态为上传成功
            if (this.imageType.includes(this.item.fileType)) { // 图片类型的文件
              this.previewChange();
            }
          }
        });
      } else {
        this.item.uploadedChunkNumbers = isExitData.data.data; // 记录当前文件已上传的分片索引
        this.totalChunks = Math.ceil(this.item.fileSize / this.chunkSize); // 分片总数
        await this.uploadFile();
      }
    },
    /**
     *开始上传
     *@author chenguang
     *@date 2020-09-11
     */
    async uploadFile () {
      this.item.uploadedChunks = this.item.uploadedChunkNumbers.length; // 已上传的分块数
      const chunks = this.item.chunks;
      const length = chunks.length;
      for (const chunk of chunks) {
        if (this.startFlag === false) {
          break;
        }
        let result = false; // 分片上传标识
        let retryTimes = 1; // 分片上传尝试次数
        if (this.item.uploadedChunkNumbers.includes(chunk.chunkNumber)) { // 当前分片已上传
          this.caculateProgress(this.item, length);
        } else {
          while (!result && retryTimes <= this.retry) { // 上传结果为false或者上传重试次数不超过规定的重试次数时继续上传
            result = await this.uploadChunk(chunk);
            retryTimes++;
          }
          if (result) { // 上传进度计算
            this.item.uploadedChunkNumbers.push(chunk.chunkNumber);
            ++this.item.uploadedChunks;
            this.caculateProgress(this.item, length);
          } else {
            // 分片损坏,停止上传
            this.startFlag = false;
            this.setStatus(this.uploadStatus.damage);
            break;
          }
        }
      }
    },
    /**
     *实时计算上传进度
     *@author chenguang
     *@date 2021/1/29 11:30
     */
    caculateProgress (uploadFile, length) {
      const progress = parseInt(((uploadFile.uploadedChunkNumbers.length / length) * 100).toFixed(0));
      uploadFile.uploadedProgress = progress;
    },
    /**
     *上传分片
     *@author chenguang
     *@date 2020/9/11 21:53
     */
    async uploadChunk (chunk) {
      const that = this;
      const confirmFlag = this.needToConfirm ? '0' : '1';
      this.startTime = new Date().getTime();
      return new Promise(function (resolve, reject) { // 以formdata形式传输
        const obj = new FormData();
        obj.append('uniqueId', that.item.uniqueId);
        obj.append('confirmFlag', confirmFlag);
        obj.append('chunkName', chunk.chunkName);
        obj.append('fileName', chunk.fileName);
        obj.append('chunkNumber', chunk.chunkNumber);
        obj.append('chunkSize', chunk.chunkSize);
        obj.append('fileSize', chunk.fileSize);
        obj.append('totalChunks', chunk.totalChunks);
        obj.append('identifier', that.item.identifier);
        obj.append('chunkIdentifier', chunk.chunkIdentifier);
        obj.append('bucket', that.bucket);
        obj.append('sessionId', that.sessionId);
        obj.append('file', chunk.chunk);
        uploadApi.upload(obj, that.onUploadProgress).then(({ data }) => {
          if (data.code === that.requestCode.chunk_upload_success) {
            resolve(true);
          } else if (data.code === that.requestCode.upload_faild) { // 上传失败
            reject(new Error(data.msg));
          } else if (data.code === that.requestCode.upload_merge) { // 上传合并标识，说明已上传成功
            that.removeFromPrepareToUploadList(that.item.uniqueId);
            that.item.id = data.data.id;
            that.item.serverFilename = data.data.serverFilename;
            that.setStatus(that.uploadStatus.success); // 设置为上传成功
            if (that.imageType.includes(that.item.fileType)) { // 图片类型的文件
              that.previewChange();
            }
            resolve(true);
          } else if (data.code === that.requestCode.chunk_damage) { // 分片损坏
            resolve(false);
          }
        }).catch(e => {
          resolve(false);
        });
      });
    },
    /**
     *分片上传进度回调
     *@author chenguang
     *@date 2021-08-16
     */
    onUploadProgress (progressEvent) {
      let unit = 'b/s';
      const endDate = new Date().getTime(); // 结束时间
      const time = (endDate - this.startTime) / 1000; // 间隔时间,单位为秒
      this.startTime = endDate;
      const uploadedSize = progressEvent.loaded - this.lastTimeUploadedSize;
      if (progressEvent.loaded === progressEvent.total) { // 当前分片已上传完毕，重置为0，计算下一分片的速度
        this.lastTimeUploadedSize = 0;
      } else {
        this.lastTimeUploadedSize = progressEvent.loaded;
      }
      let speed = uploadedSize / time;
      if (speed / 1024 > 1) {
        unit = 'kb/s';
        speed = speed / 1024;
      }
      if (speed / 1024 > 1) {
        unit = 'mb/s';
        speed = speed / 1024;
      }
      this.item.uploadSpeed = speed.toFixed(2);
      this.item.speedUnit = unit;
    },
    /**
     *暂停
     *@author chenguang
     *@date 2021/1/29 9:37
     */
    pause () {
      this.setStatus(this.uploadStatus.pause); // 状态设置为暂停
      this.startFlag = false;
    },
    /**
     *开始
     *@author chenguang
     *@date 2021/1/29 9:37
     */
    async start () {
      this.startFlag = true;
      this.$emit('uploadStatusChange', { uniqueId: this.item.uniqueId, status: this.uploadStatus.uploading });
    },
    /**
     *文件上传成功后，通知父组件将此文件移除出上传队列中
     *@author chenguang
     *@date 2021-08-14
     */
    removeFromPrepareToUploadList (uniqueId) {
      this.$emit('remove-prepare-to-upload-list', { uniqueId: uniqueId });
    },
    mouseOver () {
      this.item.showPause = true;
    },
    mouseLeave () {
      this.item.showPause = false;
    },
    /**
     *设置文件状态并提交文件状态至父组件中
     *@author chenguang
     *@date 2021/3/5 14:30
     */
    setStatus (status) {
      this.item.status = status;
      if (status === this.uploadStatus.success) { // 上传成功后还需要将当前文件设置为已上传
        this.item.hasUploaded = true;
        this.$emit('item-upload-success', this.item);
      }
      this.$emit('uploadStatusChange', { uniqueId: this.item.uniqueId, status: status });
    },
    /**
     *删除上传中的文件
     *@author chenguang
     *@date 2021/2/1 9:37
     */
    deleteFile () {
      if (this.item.hasUploaded === false) { // 删除上传中或未上传的文件
        if (this.item.status === this.uploadStatus.uploading) { // 处于上传中的文件
          // 先暂停，再发送请求至后台删除分块
          this.pause();
          uploadApi.removeChunk({ identifier: this.item.identifier });
          this.$emit('removeFromUploadList', this.item.uniqueId);
        } else {
          if (this.item.uploadedChunks > 0) { // 上传了部分文件分块
            uploadApi.removeChunk({ identifier: this.item.identifier, uniqueId: this.item.uniqueId });
          }
          this.$emit('removeFromUploadList', this.item.uniqueId);
        }
      } else {
        if (this.needToConfirm) {
          this.$emit('addRemoveFileIdList', this.item.id);
          this.$emit('removeFromUploadList', this.item.uniqueId);
        } else {
          this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.remove();
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消删除'
            });
          });
        }
      }
    },
    /**
     *删除文件
     *@author chenguang
     *@date 2021-09-03
     */
    remove () {
      uploadApi.delete({ id: this.item.id }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          if (this.needToConfirm) {
            this.$message({
              type: 'success',
              message: '删除成功'
            });
          }
          this.$emit('removeFromUploadList', this.item.uniqueId);
        }
      }).catch((e) => {
        console.error('删除失败', e);
      });
    },
    /**
     *文件预览
     *@author chenguang
     *@date 2021-08-25
     */
    openPreview (item) {
      if (this.imageType.includes(item.fileType)) { // 图片预览在组件中处理
        this.$refs.imagePreview.$el.firstChild.click();
      } else {
        this.$emit('openPreview', item);
      }
    },
    /**
     *获取预览url
     *@author chenguang
     *@date 2021-09-06
     */
    previewChange (index = 0) {
      if (index < 5) { // 最多只循环5次
        uploadApi.getPreviewUrl({ attachmentId: this.item.id }).then(({ data }) => {
          if (data.code === this.$constant.responseCode.OK) {
            const attachment = data.data.item;
            this.title = attachment.originalFileName;
            this.defaultImageurl = data.data.url;
            this.srcList.push(data.data.url);
          } else if (data.code === this.$constant.responseCode.FILE_MERGE) {
            setTimeout(() => {
              this.previewChange(++index);
            }, 2000);
          } else if (data.code === this.$constant.responseCode.FILE_DAMAGE) {
            this.previewFailureTip(data.msg);
          }
        }).catch((error) => {
          console.error(error);
          this.file = '';
          this.$message({
            type: 'info',
            message: '预览失败，请重试!',
            duration: 1000
          });
        });
      }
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
    /**
     *下载文件
     *@author chenguang
     *@date 2021-08-26
     */
    download (item) {
      downloadFile(item);
    }
  }
};
