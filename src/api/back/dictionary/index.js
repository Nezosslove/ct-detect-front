import { postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';
/**
 *数据字典模块api
 *@author chenguang
 *@date 2021-06-15
 */
export default {
  /**
   *获取数据字典树
   *@author chenguang
   *@date 2021-06-15
   */
  getTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/getTree`, obj, permissionFlag),
  /**
   *删除数据字典(列表/树)信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  remove: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/dictionary/remove`, obj, permissionFlag),
  /**
   *编辑数据字典信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  edit: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/edit`, obj, permissionFlag),
  /**
   *保存数据字典信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/dictionary/save`, obj, permissionFlag),
  /**
   *新增数据字典信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  add: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/add`, obj, permissionFlag),
  /**
   *保存数据字典信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  list: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/list`, obj, permissionFlag),
  /**
   *拖拽
   *@author chenguang
   *@date 2021-08-03
   */
  dragDrop: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/dragDrop`, obj, permissionFlag),
  /**
   *判断是否已经存在编码
   *@author wenruihuan
   *@date 2021-06-17
   */
  checkValue: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/checkValue`, obj, permissionFlag),
  /**
   *验证数据字典编码值唯一性(目录节点)
   *@author chenguang
   *@date 2021-07-01
   */
  validateDictionaryValue: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/validate/value`, obj, permissionFlag),
  /**
   *验证数据字典名称唯一性(目录节点)
   *@author chenguang
   *@date 2021-07-01
   */
  validateDictionaryName: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/validate/name`, obj, permissionFlag),
  /**
   *验证数据字典隐藏值唯一性(内容节点)
   *@author chenguang
   *@date 2021-07-01
   */
  validateDictionaryDisplayValue: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dictionary/validate/displayValue`, obj, permissionFlag),
  /**
   *验证数据字典显示值唯一性(内容节点)
   *@author chenguang
   *@date 2021-07-01
   */
  validateDictionaryDisplayName: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/validate/displayName`, obj, permissionFlag)
};
