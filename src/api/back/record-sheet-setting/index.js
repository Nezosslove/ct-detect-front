import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/recordchartconfig`;

export default {
  /** 获取列表数据 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 保存 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 查看 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 添加 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 编辑 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 获取树的信息 */
  getTree: obj => get(`${prefix}/getTree`, obj, true),

  /** 删除 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true)
};
