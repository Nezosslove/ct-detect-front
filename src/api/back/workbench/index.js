import { get, postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/mobile/appDesk`;

export default {
  /** 获取app工作台 */
  getTree: (params, config = {}) => get(`${prefix}/getTree`, params, config),

  /** 新增 */
  add: (params, config = {}) => get(`${prefix}/add`, params, config),

  /** 编辑 */
  edit: (params, config = {}) => get(`${prefix}/edit`, params, config),

  /** 保存 */
  save: (params, config = {}) => postAsRequestBody(`${prefix}/save`, params, config),

  /** 拖拽 */
  dragDrop: (obj, requestParams = {}) => postAsRequestBody(`${prefix}/dragDrop`, obj, requestParams),

  /** 删除 */
  remove: (params, config = {}) => postAsFormData(`${prefix}/remove`, params, config),

  /** 验证编码 */
  validateCode: obj => get(`${prefix}/validate/code`, obj, true),

  /** 验证名称 */
  validateName: obj => get(`${prefix}/validate/name`, obj, true)
};
