import { get } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}`;

export default {
  /** 原始记录查重列表 */
  listJsonTable: obj => get(`${prefix}/recordreviewview/listJsonTable`, obj, true),

  /** 查看 */
  showTable: obj => get(`${prefix}/recordreview/showTable`, obj, true)
};
