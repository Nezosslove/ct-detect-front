import { postAsFormData } from '@/common/js/httpMethods';

export default {
  /** 列表 */
  list: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/listJson', obj, permissionFlag),

  /** 查看 */
  show: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/show', obj, permissionFlag),

  /** 编辑 */
  edit: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/edit', obj, permissionFlag),

  /** 新增 */
  add: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/add', obj, permissionFlag),

  /** 保存 */
  save: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/save', obj, permissionFlag),

  /** 删除 */
  remove: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/remove', obj, permissionFlag),

  /** 暂停 */
  pause: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/pause', obj, permissionFlag),

  /** 重启 */
  resume: (obj, permissionFlag = true) => postAsFormData('task/sys/job/schedulejob/resume', obj, permissionFlag)
};
