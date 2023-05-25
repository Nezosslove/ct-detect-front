import { postAsRequestBody, postAsFormData, get, del } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/version/android`;

export default {
  /** 获取列表数据 */
  listPage: obj => postAsFormData(`${prefix}/listPage`, obj, true),

  /** 保存 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 查看 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 添加 */
  add: obj => postAsFormData(`${prefix}/add`, obj, true),

  /** 编辑 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 删除 */
  remove: obj => del(`${prefix}/remove`, obj, true),
  // 上传兑换码
  batchUpload: obj => postAsRequestBody(`${prefix}/batchUpload`, obj, true),
  // token
  token: (obj, permissionFlag) => postAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/token`, obj, permissionFlag),
  /** 安卓 */
  androidDownloadLink: (obj, permissionFlag) => postAsFormData(`${constant.systemCode.back}/sys/bs/version/android/open/androidDownloadLink`, obj, permissionFlag),
  /** 安卓 附件 */
  getPreviewUrl: (obj, permissionFlag) => postAsFormData(`${constant.systemCode.upload}/file/open/getPreviewUrl`, obj, permissionFlag)
};
