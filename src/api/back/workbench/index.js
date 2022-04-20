import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/mobile/appDesk`;

export default {
  /** 获取app工作台 */
  getTree: (params, config = {}) => get(`${prefix}/getTree`, params, config),

  /** 新增 */
  add: (params, config = {}) => postAsRequestBody(`${prefix}/add`, params, config),

  /** 编辑 */
  edit: (params, config = {}) => get(`${prefix}/edit`, params, config),

  /** 保存 */
  save: (params, config = {}) => postAsRequestBody(`${prefix}/save`, params, config),

  /** 拖拽 */
  dragDrop: (obj, requestParams = {}) => postAsRequestBody(`${prefix}/dragDrop`, obj, requestParams),

  /** 删除 */
  remove: (params, config = {}) => get(`${prefix}/remove`, params, config),

  /** 人员 */
  getUserTree: (params, config = {}) => postAsRequestBody('backstage/sys/bs/user/getTree', params, config),

  /** 角色 */
  getRoleTree: (params, config = {}) => postAsRequestBody('backstage/sys/bs/role/getTree', params, config),

  /** 获取字典 */
  getDictionary: (params, config = {}) => get('backstage/sys/bs/dictionary/listByValue', params, config)
};
