import { postAsRequestBody, postAsFormData, get } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/easycvr/channel`;

export class EasyCVRChannelService {
  /** 列表 */
  static list (obj) {
    return get(`${prefix}/listJson`, obj, true);
  }

  /** 列表 */
  static findList (obj) {
    return get(`${prefix}/findList`, obj, true);
  }

  /** 获取通道 */
  static getChannelConfig (obj) {
    return postAsFormData(`${prefix}/common/channelsconfig`, obj, true);
  }

  /** 直播 */
  static live (obj) {
    return postAsFormData(`${prefix}/common/channelstreamconfig`, obj, true);
  }

  /** 查询回放列表 */
  static queryPlaybackList (obj) {
    return postAsFormData(`${prefix}/common/querydailyApiconfig`, obj, true);
  }

  /** 回放 */
  static playback (obj) {
    return postAsFormData(`${prefix}/common/playbackApiconfig`, obj, true);
  }

  /** 停止回放 */
  static stopPlayback (obj) {
    return postAsFormData(`${prefix}/common/stopchannelstreamApiconfig`, obj, true);
  }

  /** 分组下设备包含的通道 */
  static getLabelDeviceOwnInfoConfig (obj) {
    return postAsFormData(`${prefix}/channel/common/labeldeviceowninfoconfig`, obj, true);
  }

  /** 分组列表 */
  static getLabelListConfig (obj) {
    return postAsFormData(`${prefix}/common/labellistconfig`, obj, true);
  }

  /** 分组包含的下级分组和设备 */
  static getLabelOwnInfoApiConfig (obj) {
    return postAsFormData(`${prefix}/common/labelowninfoApiconfig`, obj, true);
  }

  static remove (obj) {
    return postAsRequestBody(`${prefix}/remove`, obj, true);
  }

  static show (obj) {
    return postAsFormData(`${prefix}/show`, obj, true);
  }

  static edit (obj) {
    return get(`${prefix}/edit`, obj, true);
  }

  static save (obj) {
    return postAsRequestBody(`${prefix}/save`, obj, true);
  }

  /** 获取搜索树信息 */
  static getGroups (obj) {
    return postAsFormData(`${prefix}/common/searchApiconfig`, obj, true);
  }

  /** 获取通道Gps信息 */
  static getGPSConfig (obj) {
    return postAsFormData(`${prefix}/common/gpsApiconfig`, obj, true);
  }

  /** 获取通道Gps信息 */
  static ptzControl (obj) {
    return postAsFormData(`${prefix}/common/ptzcontrolstreamApiconfig`, obj, true);
  }

  /** 获取通道快照地址 */
  static getSnapURL (obj) {
    return postAsFormData(`${prefix}/common/getsnapurlApiconfig`, obj, true);
  }

  /** 录像回看控制 */
  static playbackControl (obj) {
    return postAsFormData(`${prefix}/common/playbackControlApiconfig`, obj, true);
  }
}
