import { postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

export default {
  // token
  token: obj => postAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/token`, obj, true),
  /** ios */
  getErWeiMa: obj => postAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/getErWeiMa`, obj, true),

  /** 安卓 */
  androidDownloadLink: obj => postAsFormData(`${constant.systemCode.back}/sys/bs/version/android/open/androidDownloadLink`, obj, true),
  /** 安卓 附件 */
  getPreviewUrl: obj => postAsFormData(`${constant.systemCode.upload}/file/open/getPreviewUrl`, obj, true)
};
