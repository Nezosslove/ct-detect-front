import { get, postAsRequestBody, postAsFormData, fetchBlob } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/projectregister`;

export default {
  /** 获取树 */
  listProjectRegister: obj => get(`${prefix}/listProjectRegister`, obj, true),

  /** 获取项目信息列表 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 查看项目信息 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 编辑项目信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 新增项目信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 模糊搜索委托单位 */
  searchTrustDept: obj => get(`${prefix}/searchTrustDept`, obj, true),

  /** 删除项目信息 */
  remove: obj => postAsFormData(`${prefix}/remove`, obj, true),

  /** 导出任务 */
  exportTask: obj => fetchBlob(`${prefix}/exportTask`, obj, true),

  /** 保存项目信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true)
};
