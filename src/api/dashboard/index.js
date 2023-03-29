import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/instrument`;

export default {
  /** 母体信息总览 */
  getMaternal: obj => get(`${constant.systemCode.back}/testdetect/boardset/maternal`, obj, false),

  /** 管理部门 */
  getWeather: obj => get(`${constant.systemCode.back}/testdetect/boardset/weather`, obj, false),

  /** 视频列表 */
  getVideoList: obj => get(`${constant.systemCode.back}/monitormanager/listJson`, obj, false),

  /** 观看监控 */
  showVideo: obj => get(`${constant.systemCode.back}/monitormanager/showVideo`, obj, false),

  /** 实验室信息 */
  getLaboratoryInfo: obj => get(`${constant.systemCode.back}/laboratorymanager/listJson`, obj, false),

  /** 删除角色信息 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, false),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, false)
};
