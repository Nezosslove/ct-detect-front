import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/company/info`;

export default {
  /** 查看 */
  show: obj => get(`${prefix}/show`, obj, true),
  /** 编辑 */
  edit: obj => get(`${prefix}/edit`, obj, true),
  /** 保存 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true)
};
