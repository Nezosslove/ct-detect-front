import { get, postAsFormData, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/sys/bs/user`;

export default {
  /** 获取用户列表数据 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 重置密码 */
  resetPwd: obj => postAsRequestBody(`${prefix}/resetPwd`, obj, true),

  /** 修改密码 */
  changePwd: obj => postAsRequestBody(`${prefix}/changePwd`, obj, true),

  /** 验证员工号唯一性 */
  validateEmployeeNumber: (obj, permissionFlag = false) => get(`${prefix}/validate/employeeNumber`, obj, permissionFlag),

  /** 验证用户名唯一性 */
  validateLoginName: (obj, permissionFlag = false) => get(`${prefix}/validate/loginname`, obj, permissionFlag),

  /** 验证手机号码唯一性 */
  validatePhone: (obj, permissionFlag = false) => get(`${prefix}/validate/phone`, obj, permissionFlag),

  /**
   *登录
   *@author chenguang
   *@date 2020/12/1 9:46
   */
  login: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.authority}/oauth/token`, obj, permissionFlag),
  /**
   *登出
   *@author chenguang
   *@date 2021/1/22 8:39
   */
  logout: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.authority}/user/logout`, obj, permissionFlag),
  /**
   *保存
   *@author chenguang
   *@date 2021-07-19
   */
  save: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/user/save`, obj, permissionFlag),
  /**
   * @Description 添加
   * @author wangkangzhang
   * @date 2021/6/16
   */
  add: (obj, permissionFlag = false) => get(`${constant.systemCode.back}/sys/bs/user/add`, obj, permissionFlag),
  /**
   * @Description 编辑
   * @author wangkangzhang
   * @date 2021/6/16
   */
  edit: (obj, permissionFlag = false) => get(`${constant.systemCode.back}/sys/bs/user/edit`, obj, permissionFlag),
  /**
   *获取用户个人信息
   *@author chenguang
   *@date 2021-07-05
   */
  userMsg: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/userMsg`, obj, permissionFlag),
  /** 查看 */
  show: (obj, permissionFlag = false) => get(`${constant.systemCode.back}/sys/bs/user/show`, obj, permissionFlag),
  /**
   *获取部门树
   *@author chenguang
   *@date 2021-07-06
   */
  getDeptTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/getDeptTree`, obj, permissionFlag),
  /**
   *获取用户树
   *@author chenguang
   *@date 2022-01-05
   */
  getUserTree: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/getUserTree`, obj, permissionFlag),
  /**
   * @Description 删除
   * @author wangkangzhang
   * @date 2021/6/16
   */
  remove: (obj, permissionFlag = false) => postAsRequestBody(`${constant.systemCode.back}/sys/bs/user/remove`, obj, permissionFlag),
  /**
   * @Description 获取列表数据
   * @author wangkangzhang
   * @date 2021/6/18
   */
  list: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/list`, obj, permissionFlag),
  /**
   *验证用户账号是否唯一
   *@author chenguang
   *@date 2021-07-19
   */
  validateLoginname: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/user/validate/loginname`, obj, permissionFlag),
  /**
   * @Description 获取用户类型
   * @author wangkangzhang
   * @date 2021/6/18
   */
  listAllJson: (obj, permissionFlag = false) => postAsFormData(`${constant.systemCode.back}/sys/bs/role/listAllJson`, obj, permissionFlag)
};
