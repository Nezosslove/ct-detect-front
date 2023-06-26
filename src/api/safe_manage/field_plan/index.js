import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/fieldplan`;

export default {
  /** 获取列表数据 */
  listPage: obj => postAsFormData(`${prefix}/listPage`, obj, true),

  /** 保存 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 查看 */
  show: obj => postAsFormData(`${prefix}/show`, obj, true),

  /** 添加 */
  add: obj => postAsFormData(`${prefix}/add`, obj, true),

  /** 编辑 */
  edit: obj => postAsFormData(`${prefix}/edit`, obj, true),

  /** 删除 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true),

  /** 获取外业 */
  getChannelTree: obj => postAsFormData(`${constant.systemCode.back}/testdetect/fieldplan/common/getChannelTree`, obj, true)
};
