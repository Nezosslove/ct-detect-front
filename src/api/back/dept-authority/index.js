import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/dept/authority`;

export default {
  /** 获取部门树 */
  getTree: obj => get(`${prefix}/getTree`, obj, true),

  /** 获取子部门树 */
  getSubTree: obj => get(`${prefix}/getSubTree`, obj, true),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true)
};
