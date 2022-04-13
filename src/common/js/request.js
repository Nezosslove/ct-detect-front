import axios from 'axios';
import { Message } from 'element-ui';
import constant from '@/common/js/constant';
import {
  getToken,
  getRefreshToken,
  setRefreshToken,
  setTokenInCookie,
  removeToken
} from './auth';
/* 无权访问code */
/* 定义一个全局刷新标志 */
window.isRefreshing = false;
axios.defaults.withCredentials = false; // 不携带cookies
// const developMentUrl = 'http://192.1.40.173:39060'; // 侯晓辉
const developMentUrl = 'http://192.1.80.36:30701/api';
const axiosBaseUrl = process.env.NODE_ENV === 'development' ? developMentUrl : process.env.VUE_APP_BASE_URL;
/* 定义一个token过期之后发来的请求收集数组 */
let refreshAPI = [];
/**
 *创建axios实例
 *@author chenguang
 *@date 2020/12/24 8:50
 */
const service = axios.create({
  baseURL: axiosBaseUrl, // api base_url
  timeout: 40000 // 请求超时时间
});
/**
 * access_token过期后通过refresh_token获取新的access_token
 * @author   lvzhiyuan
 * @date     2018/7/26
 * @return   返回Promise对象
 */
function getTokenByRefreshToken () {
  const refreshSevice = axios.create({
    baseURL: axiosBaseUrl, // api base_url
    timeout: 40000 // 请求超时时间
  });
  return refreshSevice.post(`/${constant.systemCode.authority}/oauth/token?grant_type=refresh_token&client_id=browser&client_secret=browser&refresh_token=${getRefreshToken()}`);
}
/**
 * 把token过期后的请求截取并放到refreshAPI中缓存
 * @author   lvzhiyuan
 * @date     2018/7/26
 * @param    cb——token过期后被截取的请求
 */
function subscribeTokenRefresh (cb) {
  refreshAPI.push(cb);
}
/**
 *重新请求验证令牌
 *@author chenguang
 *@date 2020/12/24 9:01
 */
function reGetToken () {
  if (!window.isRefreshing) { // 如果正在刷新验证令牌，则不在执行刷新令牌的操作
    window.isRefreshing = true;
    getTokenByRefreshToken().then(res => {
      if (res.data.error_description !== undefined) { // 有错误，通常是刷新令牌过期
        if (res.data.error_description === 'Invalid refresh token') {
          Message({
            message: '刷新令牌已过期,请重新登录',
            type: 'warning',
            duration: 3 * 1000
          });
          removeToken();
          window.open('/login/', '_self'); // 跳转到登录页
        }
      } else {
        setTokenInCookie(res.data.data); // 将token存入cookie
        setRefreshToken(res.data.data.refresh_token);
        onRrefreshed(`zltoken ${res.data.data.access_token}`);
      }
    }).catch(e => {
      removeToken();
      window.open('/login/', '_self'); // 跳转到登录页
    });
  }
}
/**
 *请求挂起
 *@author chenguang
 *@date 2020/12/24 8:50
 */
function suspendRequest (config) {
  const retry = new Promise((resolve, reject) => {
    /* (token) => {...}这个函数就是cb */
    subscribeTokenRefresh((token) => {
      config.headers.zltoken = token;
      /* 将请求挂起 */
      resolve(config);
    });
  });
  return retry;
}
/**
 * 重新执行token过期后发起的请求
 * @author   lvzhiyuan
 * @date     2018/7/26
 * @param    token——access_token
 * @return   返回token过期后发起的请求
 */
function onRrefreshed (token) {
  refreshAPI.map(cb => cb(token));
  refreshAPI = [];
}
/**
 *请求全局拦截
 *@author chenguang
 *@date 2019/7/16
 */
service.interceptors.request.use(config => {
  if (constant.whiteRequestList.includes(config.url.split('?')[0])) {
    return config;
  }
  if (getToken() !== undefined) { // 携带access_token
    config.headers.CTtoken = `CTtoken ${getToken()}`;
  } else { // token已过期或者未登录
    if (getRefreshToken() !== undefined) { // 刷新令牌还未过期
      const retry = suspendRequest(config); // 刷新验证令牌期间所有请求都挂起
      reGetToken(); // 重新请求令牌数据
      return retry;
    } else { // 刷新令牌已过期,直接跳转至登录页
      window.open('/login/', '_self'); // 跳转到登录页
    }
  }
  return config;
}, error => {
  Promise.reject(error);
});

/**
 *响应全局拦截
 *@author chenguang
 *@date 2019/7/16
 */
service.interceptors.response.use(
  response => {
    const url = response.config.url;
    window.isRefreshing = false;
    if (url.indexOf('oauth/token') !== -1 || url.endsWith('/attachment/download')) { // 登录链接
      return response;
    } else { // 只要不是因为权限原因被拦截，都跳转
      return response;
    }
  }, error => {
    console.log(error.response);
    if (error.response.data !== undefined) {
      const data = error.response.data;
      if (data.code === constant.responseCode.UNLOGIN || data.code === constant.responseCode.INVALID_TOKEN) {
        Message({
          message: '会话超时，请重新登录',
          type: 'error',
          duration: 3 * 1000
        });
        if (data.code === constant.responseCode.INVALID_TOKEN) { // 无效令牌的情况下，移除前端cookie中的无效令牌
          removeToken();
        }
        window.open('/login/', '_self'); // 跳转到登录页
      } else if (data.code === constant.responseCode.UNAUTHORIZED || data.code === constant.responseCode.FORBIDDEN) {
        // 权限相关的状态码，不进行跳转
        Message({
          message: `${data.msg}`,
          type: 'error',
          duration: 3 * 1000
        });
      } else {
        Message({
          message: '请求服务器失败，请联系管理员！',
          type: 'error',
          duration: 3 * 1000
        });
      }
    }
    return Promise.reject(error);
  });

export default service;
