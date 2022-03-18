import { postAsRequestBody, postAsFormData } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';
/**
 *数据字典模块api
 *@author chenguang
 *@date 2021-06-15
 */
export default {
  /**
   *获取角色信息列表
   *@author chenguang
   *@date 2021-06-15
   */
  list: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/list`, obj, permissionFlag),
  /**
   *保存
   *@author chenguang
   *@date 2021-07-14
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/role/save`, obj, permissionFlag),
  /**
   *编辑角色信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  edit: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/edit`, obj, permissionFlag),
  /**
   *新增角色信息
   *@author chenguang
   *@date 2021-07-14
   */
  add: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/add`, obj, permissionFlag),
  /**
   *删除
   *@author chenguang
   *@date 2021-07-22
   */
  remove: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/remove`, obj, permissionFlag),
  /**
   *校验角色名称唯一性
   *@author chenguang
   *@date 2021-07-14
   */
  validateName: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/validate/name`, obj, permissionFlag),
  /**
   *校验角色编码唯一性
   *@author chenguang
   *@date 2021-07-14
   */
  validateCode: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/validate/code`, obj, permissionFlag)
};
