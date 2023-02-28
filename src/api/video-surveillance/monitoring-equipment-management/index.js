import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/monitormanager`;

export class MonitoringEquipmentService {
  static list (obj) {
    return get(`${prefix}/listJson`, obj, true);
  }

  static add (obj) {
    return get(`${prefix}/add`, obj, true);
  }

  static remove (obj) {
    return postAsRequestBody(`${prefix}/remove`, obj, true);
  }

  static show (obj) {
    return get(`${prefix}/show`, obj, true);
  }

  static edit (obj) {
    return get(`${prefix}/edit`, obj, true);
  }

  static save (obj) {
    return postAsRequestBody(`${prefix}/save`, obj, true);
  }

  static showVideo (obj) {
    return get(`${prefix}/showVideo`, obj, true);
  }
}
