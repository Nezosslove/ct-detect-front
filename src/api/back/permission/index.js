import { postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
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
  getTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/permission/getTree`, obj, permissionFlag),
  /**
   *获取角色树
   *@author chenguang
   *@date 2021-07-05
   */
  getRoleTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/permission/getRoleTree`, obj, permissionFlag),
  /**
   *保存角色信息
   *@author wenruihuan
   *@date 2021-06-17
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/permission/save`, obj, permissionFlag),
  /**
   *添加角色成员
   *@author chenguang
   *@date 2021-07-13
   */
  addMember: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/permission/addMember`, obj, permissionFlag),
  /**
   *移除成员
   *@author chenguang
   *@date 2021-07-21
   */
  removeMember: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/permission/removeMember`, obj, permissionFlag),
  /**
   *获取角色绑定的所有用户
   *@author chenguang
   *@date 2021-07-05
   */
  listUser: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/permission/listUser`, obj, permissionFlag),
  /**
   *获取用户树
   *@author chenguang
   *@date 2021-07-13
   */
  getUserTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/permission/getUserTree`, obj, permissionFlag)
};
