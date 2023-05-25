import request from '@/common/js/request';
import Qs from 'qs';

/**
 *url拼接
 *@author chenguang
 *@date 2020-09-10
 */
function joinUrlToParams (url, params) {
  Object.keys(params).forEach((item, index) => {
    if (index === 0) {
      url += `?${item}=${params[item]}`;
    } else {
      url += `&${item}=${params[item]}`;
    }
  });
  return url;
};
/**
 *设置请求权限标识参数
 *@author chenguang
 *@date 2021-07-13
 */
function setPermissionFlag (flag) {
  const config = {};
  let headers = {};
  // eslint-disable-next-line no-prototype-builtins
  if (flag) { // 设置请求需要获取权限按钮
    headers = { peda: 1 };
  }
  if (JSON.stringify(headers) !== '{}') { // 设置自定义请求头
    config.headers = headers;
  }
  return config;
};

/**
 *get
 *@author chenguang
 *@date 2020-09-10
 */
export const get = (url, params, permissionFlag) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  url = joinUrlToParams(url, params);
  return request.get(url, config);
};
/**
 *post(request payload方式)
 *@author chenguang
 *@date 2020-09-10
 */
export const postAsRequestBody = (url, params, permissionFlag) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  return request.post(url, params, config);
};
/**
 *post
 *@author chenguang
 *@date 2020-09-10
 */
export const postAsFormData = (url, params, permissionFlag) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  return request.post(url, Qs.stringify(params), config);
};
// 自定义 headers
export const postHeaderAsFormData = (url, params, permissionFlag, headers) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  const obj = permissionFlag ? { ...headers, ...config.headers } : { ...headers };
  return request.post(url, Qs.stringify(params), { headers: obj });
};
/**
 *上传文件(分片文件上传专用)
 *@author chenguang
 *@date 2021/1/18 17:25
 */
export const postAsUpload = (url, params, onUploadProgress) => {
  return request.post(url, params, { headers: { 'Content-Type': 'multipart/form-data' }, transformRequest: [function (data) { return data; }], onUploadProgress: onUploadProgress });
};
/**
 *put
 *@author chenguang
 *@date 2020-09-10
 */
export const put = (url, params, permissionFlag) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  return request.put(url, Qs.stringify(params), config);
};

/**
 *delete
 *@author chenguang
 *@date 2020-09-10
 */
export const del = (url, params, permissionFlag) => {
  params = params !== undefined ? params : {};
  const config = permissionFlag ? setPermissionFlag(permissionFlag) : {};
  return request.delete(url, { data: params }, config);
};

export function fetchBlob (url, params, headers = {}) {
  return request.post(url, Qs.stringify(params), {
    method: 'post',
    responseType: 'blob',
    timeout: 60 * 1000,
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      ...headers
    }
  });
}
