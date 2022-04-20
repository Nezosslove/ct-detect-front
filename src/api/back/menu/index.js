import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/menu`;

export default {
  /** 获取树的信息 */
  getTree: obj => get(`${prefix}/getTree`, obj, true),

  /** 添加 */
  add: obj => get(`${constant.systemCode.back}/sys/bs/menu/add`, obj, true),

  /** 编辑 */
  edit: obj => get(`${constant.systemCode.back}/sys/bs/menu/edit`, obj, true),

  /**
   *获取菜单(根据用户权限获取其可以访问的菜单数据)
   *@author chenguang
   *@date 2021-06-21
   */
  listMenu: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/menu/listMenu`, obj, permissionFlag),
  /**
   *菜单保存
   *@author chenguang
   *@date 2021-07-06
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/menu/save`, obj, permissionFlag),
  /**
   * @Description 删除
   * @author wangkangzhang
   * @date 2021/6/16
  */
  remove: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/menu/remove`, obj, permissionFlag),
  /**
   *拖拽
   *@author chenguang
   *@date 2021-07-20
   */
  dragDrop: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/menu/dragDrop`, obj, permissionFlag),
  /**
   *校验菜单编码唯一性
   *@author chenguang
   *@date 2021-11-10
   */
  validateMenuCode: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/menu/validate/code`, obj, permissionFlag)
};
