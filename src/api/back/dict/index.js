import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/dictionary`;

export default {
  /** 获取数据字典树 */
  getTree: obj => get(`${prefix}/getTree`, obj, true),

  /** 新增数据字典信息 */
  add: obj => get(`${prefix}/add`, obj, true),

  /** 编辑数据字典信息 */
  edit: obj => get(`${prefix}/edit`, obj, true),

  /** 删除数据字典(列表/树)信息 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, true),

  /** 验证数据字典编码值唯一性(目录节点) */
  validateValue: obj => postAsFormData(`${prefix}/validate/value`, obj, true),

  /** 验证数据字典名称唯一性(目录节点) */
  validateName: obj => postAsFormData(`${prefix}/validate/name`, obj, true),

  /** 验证数据字典隐藏值唯一性(内容节点) */
  validateDisplayValue: obj => postAsFormData(`${prefix}/validate/displayValue`, obj, true),

  /** 验证数据字典显示值唯一性(内容节点) */
  validateDisplayName: obj => postAsFormData(`${prefix}/validate/displayName`, obj, true),

  /** 保存数据字典信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 保存数据字典信息 */
  list: obj => postAsFormData(`${prefix}/list`, obj, true),

  /** 拖拽 */
  dragDrop: obj => postAsFormData(`${prefix}/dragDrop`, obj, true)
};
