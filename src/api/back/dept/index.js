import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/dept`;

export default {
  /** 保存 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 添加 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 编辑 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 获取树的信息 */
  getTree: obj => postAsFormData(`${prefix}/getTree`, obj, true),

  /** 删除 */
  remove: obj => postAsFormData(`${prefix}/remove`, obj, true),

  /** 拖拽 */
  dragDrop: obj => postAsFormData(`${prefix}/dragDrop`, obj, true),

  /** 验证部门名称唯一性 */
  validateDeptName: obj => postAsFormData(`${prefix}/validate/name`, obj, true)
};
