import { fetchBlob, get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/taskregister`;

export default {
  /** 导入任务 */
  importTask: obj => postAsRequestBody(`${prefix}/importTask`, obj, true),

  /** 导入桥梁基本信息 */
  importBridge: obj => postAsRequestBody(`${prefix}/importBridge`, obj, true),

  /** 导出桥梁基本信息 */
  exportBridge: obj => fetchBlob(`${prefix}/exportBridge`, obj, true),

  /** 获取任务信息列表 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 查看任务信息 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 编辑任务信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 新增任务信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 删除任务信息 */
  remove: obj => postAsFormData(`${prefix}/remove`, obj, true),

  /** 保存任务信息 */
  save: obj => postAsRequestBody(`${prefix}/web/save`, obj, true)
};
