import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/originalrecordexport`;
// 2023/3 新任务管理模块使用此处api
export default {
  /** 获取角色信息列表 */
  listJson: obj => get(`${prefix}/listJson`, obj, true),

  /** 项目分页列表查询 */
  listProjectRegister: obj => get('back/projectregister/listProjectRegister', obj, true),

  /** 任务列表查询 */
  listTaskRegister: obj => get('back/taskregister/listTaskRegister', obj, true),

  /** 编辑角色信息 */
  edit: obj => get(`${prefix}/findByTaskRegisterId`, obj, true),

  /** 保存角色信息 */
  save: obj => postAsRequestBody(`${prefix}/save`, obj, true),

  /** 导出 */
  export: obj => get(`${prefix}/export`, obj, true)
};
