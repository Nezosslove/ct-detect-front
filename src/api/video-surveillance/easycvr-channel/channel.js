import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/videorecordermanager/channelmanager`;

export class ChannelManagementService {
  static list (obj) {
    return postAsFormData(`${prefix}/list`, obj, true);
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
