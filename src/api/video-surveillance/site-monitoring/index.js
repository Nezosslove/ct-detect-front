import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/sitemonitoring`;

export class SiteMonitoringService {
  /** 获取左侧场所楼层区域 */
  static getTree (obj) {
    return postAsRequestBody(`${prefix}/getTree`, obj, true);
  }

  /** 获取已经配置的摄像机通道 */
  static getCameraChannelListSet (obj) {
    return postAsFormData(`${prefix}/list`, obj, true);
  }

  static getAppList (obj) {
    return postAsRequestBody(`${prefix}/getAppList`, obj, true);
  }
}
