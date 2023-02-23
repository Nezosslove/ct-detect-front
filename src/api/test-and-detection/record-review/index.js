import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/recordreview`;

export default {

  /** 获取记录信息列表 */
  listJson: obj => get(`${prefix}/web/listJson`, obj, true),

  /** 我的任务列表 */
  getTaskRegisterList: obj => get(`${prefix}/web/getTaskRegisterList`, obj, true),

  /** 新增记录信息 */
  add: obj => get(`${prefix}/web/add`, obj, true),

  /** 编辑记录信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 删除记录信息 */
  remove: obj => get(`${prefix}/web/remove`, obj, true),

  /** 保存记录信息 */
  save: obj => postAsRequestBody(`${prefix}/web/save`, obj, true),

  /** 保存记录信息 */
  import: obj => postAsRequestBody(`${prefix}/web/import`, obj, true)
};
