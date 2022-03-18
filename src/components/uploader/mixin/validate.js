/**
 *文件上传mixin
 *@author chenguang
 *@date 2021/1/30 9:42
 */
export default {
  data () {
    return {
    };
  },
  watch: {},
  computed: {},
  methods: {
    /**
     *验证文件类型 step-3-1
     *@author chenguang
     *@date 2021/2/3 11:08
     */
    validateFileType (accept, files) {
      if (accept.includes('*.*')) { // 所有文件类型
        return true;
      } else {
        for (const item of files) {
          const fileType = item.name.substring(item.name.lastIndexOf('.')).toLocaleLowerCase();
          if (!accept.includes(fileType)) {
            this.uploadTip('所选文件与上传类型不匹配，请重新上传');
            return false;
          }
        }
        return true;
      }
    },
    /**
     *验证文件大小 step-3-2
     *@author chenguang
     *@date 2021/2/3 11:09
     */
    validateFileSize (limitSize, files) {
      if (limitSize === 'none') { // 未作大小限制
        return true;
      } else {
        let size = 0;
        if (limitSize.lastIndexOf('GiB') !== -1) {
          size = limitSize.substring(0, limitSize.length - 3) * 1024 * 1024 * 1024;
        } else if (limitSize.lastIndexOf('MiB') !== -1) {
          size = limitSize.substring(0, limitSize.length - 3) * 1024 * 1024;
        } else if (limitSize.lastIndexOf('KiB') !== -1) {
          size = limitSize.substring(0, limitSize.length - 3) * 1024;
        }
        for (const item of files) {
          const fileSize = item.size;
          if (fileSize > size) {
            this.uploadTip(`文件"${item.name}"大小超过${limitSize},请重新选择文件`);
            return false;
          }
        }
        return true;
      }
    },
    /**
     *验证上传文件数量是否超过指定数量 step-3-3
     *@author chenguang
     *@date 2021/2/3 11:10
     */
    validateFileNum (limitNumber, uploadLength, exitFileLength) {
      if (limitNumber === 0) { // 未作数量限制
        return true;
      } else {
        if (limitNumber < (uploadLength + exitFileLength)) {
          this.uploadTip(`文件上传数量超过当前上传数量限制,文件上传数量不得超过${limitNumber}个`);
          return false;
        }
        return true;
      }
    },
    /**
     *上传提示
     *@author chenguang
     *@date 2021/1/28 15:22
     */
    uploadTip (msg, type = 'warning') {
      this.$confirm(msg, '文件上传提示', {
        showCancelButton: false,
        confirmButtonText: '确定',
        type: type
      }).then(() => {
      }).catch(() => {
      });
    }
  }
};
