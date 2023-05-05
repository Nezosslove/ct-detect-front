import { fetchBlob, get } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/recordreviewview`;

export default {
  /** 记录表查询模块列表 */
  listJson: obj => get(`${prefix}/recordReviewListJsonTable`, obj, true),

  /** 查看和导出操作校验 */
  check: obj => get(`${prefix}/check`, obj, true),

  /** 查看记录表 */
  show: obj => get(`${prefix}/show`, obj, true),

  /** 导出记录表 */
  export: obj => fetchBlob(`${prefix}/export`, obj, false)
};
