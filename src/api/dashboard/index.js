import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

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
  edit: obj => get(`${constant.systemCode.back}/testdetect/boardset/edit`, obj, true),

  /** 保存 */
  save: obj => postAsRequestBody(`${constant.systemCode.back}/testdetect/boardset/save`, obj, true),

  /** 实验任务统计 */
  getDataReturnRecord: obj => get(`${constant.systemCode.back}/testdetect/boardset/getDataReturnRecord`, obj, true),

  /** 实验数据展示 */
  getDetectMdbData: obj => get(`${constant.systemCode.back}/testdetect/boardset/getDetectMdbData`, obj, true),

  /** 获取场所信息 */
  getLaboratoryManager: obj => get(`${constant.systemCode.back}/testdetect/boardset/getLaboratoryManager`, obj, true),

  /** 获取录像机通道信息 */
  getVideoRecorderManager: obj => get(`${constant.systemCode.back}/testdetect/boardset/getVideoRecorderManager`, obj, true)
};
