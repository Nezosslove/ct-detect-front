import { postHeaderAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

export default {
  // token
  token: (obj, permissionFlag, headers = {}) => postHeaderAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/token`, obj, permissionFlag, headers),
  /** ios */
  getErWeiMa: (obj, permissionFlag, headers = {}) => postHeaderAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/getErWeiMa`, obj, permissionFlag, headers),

  removeCode: (obj, permissionFlag, headers = {}) => postHeaderAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/removeCode`, obj, permissionFlag, headers),

  /** 安卓 */
  androidDownloadLink: (obj, permissionFlag, headers = {}) => postHeaderAsFormData(`${constant.systemCode.back}/sys/bs/version/android/open/androidDownloadLink`, obj, permissionFlag, headers),
  /** 安卓 附件 */
  getPreviewUrl: (obj, permissionFlag, headers = {}) => postHeaderAsFormData(`${constant.systemCode.upload}/file/open/getPreviewUrl`, obj, permissionFlag, headers)
};
