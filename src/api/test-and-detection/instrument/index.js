import { get, postAsRequestBody, fetchBlob } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/instrument`;

export default {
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

  /** 验证编号唯一性 */
  validateCode: obj => get(`${prefix}/validate/code`, obj, true),

  /** 导出 */
  export: obj => fetchBlob(`${prefix}/export`, obj, true),

  /** 导入 */
  import: obj => postAsRequestBody(`${prefix}/import`, obj, true),

  /** 模糊搜索名称 */
  searchName: obj => get(`${prefix}/searchName`, obj, true),

  getPublicURL: obj => get('/upload/file/getPublicUrl', obj, true)
};
