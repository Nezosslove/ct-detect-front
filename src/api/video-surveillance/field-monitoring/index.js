import { postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/testdetect/fieldmonitoring`;

export class FieldMonitoringService {
  static list (obj) {
    return postAsRequestBody(`${prefix}/list`, obj, true);
  }
}
