import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

export default {
  /** ios */
  getErWeiMa: obj => postAsFormData(`${constant.systemCode.back}/sys/bs/version/ios/open/getErWeiMa`, obj, true),

  /** 安卓 */
  androidDownloadLink: obj => postAsRequestBody(`${constant.systemCode.back}/sys/bs/version/android/open/androidDownloadLink`, obj, true)
};
