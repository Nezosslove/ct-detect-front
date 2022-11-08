import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/role`;

export default {
  /** 获取用户列表 */
  listUserJson: obj => get(`${prefix}/listUserJson`, obj, true),

  /** 获取角色信息列表 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 查看角色信息 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 编辑角色信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 新增角色信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 删除角色信息 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 验证角色名称唯一性 */
  validateRoleName: obj => get(`${prefix}/validate/name`, obj, true)
};
