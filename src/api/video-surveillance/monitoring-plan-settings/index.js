import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/monitoringplansettings`;

export class MonitoringPlanSettingService {
  /** 获取左侧场所楼层区域 */
  static getTree (obj) {
    return postAsRequestBody(`${prefix}/getTree`, obj, true);
  }

  /** 获取场所录像机和通道 */
  static getVideoRecorderManager (obj) {
    return postAsFormData(`${prefix}/getVideoRecorderManager`, obj, true);
  }

  static remove (obj) {
    return postAsRequestBody(`${prefix}/remove`, obj, true);
  }

  /** 获取已经配置的摄像机通道 */
  static getCameraChannelListSet (obj) {
    return postAsFormData(`${prefix}/list`, obj, true);
  }

  static save (obj) {
    return postAsRequestBody(`${prefix}/save`, obj, true);
  }
}
