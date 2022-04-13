import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';
/**
 * @Description 基础设置-机构管理API
 * @author wangkangzhang
 * @date 2021/6/16
*/
export default {
  /**
   * @Description 保存
   * @author wangkangzhang
   * @date 2021/6/16
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/dept/save`, obj, permissionFlag),
  /**
   * @Description 添加
   * @author wangkangzhang
   * @date 2021/6/16
  */
  add: (obj, permissionFlag = false) => get(`${constant.systemCode.back}/sys/bs/dept/add`, obj, permissionFlag),
  /**
   * @Description 编辑
   * @author wangkangzhang
   * @date 2021/6/16
   */
  edit: (obj, permissionFlag = false) => get(`${constant.systemCode.back}/sys/bs/dept/edit`, obj, permissionFlag),
  /**
   * @Description 获取树的信息
   * @author wangkangzhang
   * @date 2021/6/15
  */
  getTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dept/getTree`, obj, permissionFlag),
  /**
   * @Description 删除
   * @author wangkangzhang
   * @date 2021/6/16
  */
  remove: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dept/remove`, obj, permissionFlag),
  /**
   *验证部门编码唯一性
   *@author chenguang
   *@date 2021-07-02
   */
  validateDeptCode: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dept/validate/code`, obj, permissionFlag),
  /**
   * @Description 拖拽
   * @author wangkangzhang
   * @date 2021/6/16
   */
  dragDrop: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dept/dragDrop`, obj, permissionFlag),
  /** 验证部门名称唯一性 */
  validateDeptName: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/dept/validate/name`, obj, permissionFlag)
};
