import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/instrumentpassword`;

export default {
  /** 获取设备密码信息列表 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 查看设备密码信息 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 编辑设备密码信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 新增设备密码信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 删除设备密码信息 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true),

  /** 删除设备密码信息 */
  removePassword: obj => postAsFormData(`${prefix}/removePassword`, obj, true),

  /** 保存设备密码信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true)
};
