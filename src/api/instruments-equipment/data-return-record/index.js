import { postAsRequestBody, get } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/datareturnrecord`;

export default {
  /** 获取列表数据 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 监控回复 */
  playback: obj => get(`${prefix}/playback`, obj, true),

  /** 查看 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true)
};
