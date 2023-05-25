import { get, postAsRequestBody } from '@/common/js/httpMethods';
import constant from '@/common/js/constant';

const prefix = `${constant.systemCode.back}/floorareasetting`;

export default {
  listJson (obj) {
    return get(`${prefix}/listJson`, obj, true);
  },

  add (obj) {
    return get(`${prefix}/add`, obj, true);
  },

  remove (obj) {
    return postAsRequestBody(`${prefix}/remove`, obj, true);
  },

  show (obj) {
    return get(`${prefix}/show`, obj, true);
  },

  edit (obj) {
    return get(`${prefix}/edit`, obj, true);
  },

  save (obj) {
    return postAsRequestBody(`${prefix}/save`, obj, true);
  }
};
