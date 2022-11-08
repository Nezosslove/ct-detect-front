import { get, postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/componentmanager`;

export default {
  /** 获取构件管理树 */
  getTree: obj => get(`${prefix}/getTree`, obj, true),

  /** 编辑角色信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 新增角色信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 删除角色信息 */
  remove: obj => postAsFormData(`${prefix}/remove`, obj, true),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 验证编号唯一性 */
  dragDrop: obj => postAsRequestBody(`${prefix}/dragDrop`, obj, true),

  /** 导入 */
  import: obj => postAsRequestBody(`${prefix}/import`, obj, true),

  getPublicURL: obj => get('/upload/file/getPublicUrl', obj, true)
};
