import { postAsFormData, postAsUpload, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';
/**
 *文件上传api
 *@author chenguang
 *@date 2020-09-11
 */
export default {
  /**
   *检查文件是否存在
   *@author chenguang
   *@date 2020-09-11
   *@return 如果文件已存在,则返回602(秒传)状态码;否则返回一串数组(该文件如果已上传部分,则返回已上传的分块索引,否则为空数组)
   */
  exist: (obj) => postAsFormData(`${constant.systemCode.upload}/file/exist`, obj),
  /**
   *文件上传
   *@author chenguang
   *@date 2020/9/11 21:47
   */
  upload: (obj, onUploadProgress) => postAsUpload(`${constant.systemCode.upload}/file/upload`, obj, onUploadProgress),
  /**
   *秒传信息保存
   *@author chenguang
   *@date 2021/1/21 11:12
   */
  rapid: (obj) => postAsFormData(`${constant.systemCode.upload}/file/rapid`, obj),
  /**
   *删除上传中的文件分块
   *@author chenguang
   *@date 2021/2/1 10:56
   */
  removeChunk: (obj) => postAsFormData(`${constant.systemCode.upload}/file/removeChunk`, obj),
  /**
   *删除文件
   *@author chenguang
   *@date 2021/2/3 10:10
   */
  delete: (obj) => postAsFormData(`${constant.systemCode.upload}/file/delete`, obj),
  /**
   *删除文件列表
   *@author chenguang
   *@date 2021-09-22
   */
  deleteByIds: (obj) => postAsRequestBody(`${constant.systemCode.upload}/file/deleteByIds`, obj),
  /**
   *查询文件
   *@author chenguang
   *@date 2021/2/2 11:03
   */
  findBySessionId: (obj) => postAsFormData(`${constant.systemCode.upload}/file/findBySessionId`, obj),
  /**
   *上传头像
   *@author chenguang
   *@date 2020/12/25 13:52
   */
  uploadAvator: (obj) => postAsFormData(`${constant.systemCode.upload}/avator/upload`, obj),
  /**
   *获取用户个人头像
   *@author chenguang
   *@date 2020/12/26 10:38
   */
  getAvator: (obj) => postAsFormData(`${constant.systemCode.upload}/avator/get`, obj),
  /**
   *文件确认
   *@author chenguang
   *@date 2021-08-24
   */
  confirmAttachment: (obj) => postAsRequestBody(`${constant.systemCode.upload}/file/confirmAttachment`, obj),
  /**
   *获取文件预览路径
   *@author chenguang
   *@date 2021-08-26
   */
  getPreviewUrl: (obj) => postAsFormData(`${constant.systemCode.upload}/file/getPreviewUrl`, obj),
  /**
   *检查文件状态
   *@author chenguang
   *@date 2021-08-26
   */
  check: (obj) => postAsFormData(`${constant.systemCode.upload}/file/check`, obj),
  /**
   *获取下载令牌
   *@author chenguang
   *@date 2021-08-26
   */
  token: (obj) => postAsFormData(`${constant.systemCode.upload}/file/token`, obj)
};
