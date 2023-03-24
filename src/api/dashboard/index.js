import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/instrument`;

export default {
  /** 母体信息总览 */
  getMaternal: obj => get(`${constant.systemCode.back}/testdetect/boardset/maternal`, obj, false),

  /** 管理部门 */
  getWeather: obj => get(`${constant.systemCode.back}/testdetect/boardset/weather`, obj, false),

  /** 查看角色信息 */
  show: obj => get(`${constant.systemCode.back}/testdetect/boardset/maternal`, obj, false),

  /** 编辑角色信息 */
  edit: obj => get(`${constant.systemCode.back}/testdetect/boardset/maternal`, obj, false),

  /** 新增角色信息 */
  add: obj => get(`${prefix}/add`, obj, false),

  /** 删除角色信息 */
  remove: obj => postAsRequestBody(`${prefix}/remove`, obj, false),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, false)
};
