import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/videorecordermanager`;

export class CameraManagementService {
  static list (obj) {
    return postAsFormData(`${prefix}/listJson`, obj, true);
  }

  /** 获取录像机及其通道树 */
  static getChannelTree (obj) {
    return postAsFormData(`${prefix}/common/getChannelTree`, obj, true);
  }

  static add (obj) {
    return postAsFormData(`${prefix}/add`, obj, true);
  }

  static remove (obj) {
    return postAsRequestBody(`${prefix}/remove`, obj, true);
  }

  static show (obj) {
    return postAsFormData(`${prefix}/show`, obj, true);
  }

  static edit (obj) {
    return postAsFormData(`${prefix}/edit`, obj, true);
  }

  static save (obj) {
    return postAsRequestBody(`${prefix}/save`, obj, true);
  }
}
