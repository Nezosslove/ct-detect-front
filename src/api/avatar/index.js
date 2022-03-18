import { postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';
/**
 *头像上传
 *@author chenguang
 *@date 2021-08-02
 */
export default {
  /**
   *上传头像
   *@author chenguang
   *@date 2021-08-02
   */
  upload: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.upload}/avatar/upload`, obj, permissionFlag),
  /**
   *获取用户头像
   *@author chenguang
   *@date 2021-08-02
   */
  get: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.upload}/avatar/get`, obj, permissionFlag)
};
