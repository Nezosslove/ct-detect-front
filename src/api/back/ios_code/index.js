import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/version/ios`;

export default {
  /** ios */
  getErWeiMa: obj => postAsFormData(`${prefix}/getErWeiMa`, obj, true),

  /** 安卓 */
  androidDownloadLink: obj => postAsRequestBody(`${prefix}/androidDownloadLink`, obj, true)
};
