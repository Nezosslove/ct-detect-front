import Cookies from 'js-cookie';

const accessToken = 'ZLtoken'; // 认证令牌
const refreshToken = 'refresh_token'; // 刷新令牌
const refreshTokenExpireTime = 24 * 60 * 60 * 1000; // 刷新令牌的过期时间(默认24小时)

/**
 *获取认证token
 *@author chenguang
 *@date 2019/7/21
 */
export function getToken () {
  return Cookies.get(accessToken);
}

/**
 *获取刷新token
 *@author chenguang
 *@date 2019/7/21
 */
export function getRefreshToken () {
  return Cookies.get(refreshToken);
}

/**
 *设置token
 *@author chenguang
 *@date 2019/7/21
 */
export function setTokenInCookie (token) {
  const atExpireTime = new Date(new Date().getTime() + token.expires_in * 1000 - 300 * 1000); // 认证令牌的过期时间减去300秒
  Cookies.set(accessToken, `${token.access_token}`, { expires: atExpireTime }); // cookie设置认证令牌
}

/**
 *设置刷新令牌
 *@author chenguang
 *@date 2019/7/30
 */
export function setRefreshToken (Token) {
  const rfExpireTime = new Date(new Date().getTime() + refreshTokenExpireTime); // 刷新令牌的过期时间
  Cookies.set(refreshToken, Token, { expires: rfExpireTime }); // cookie设置刷新令牌
}

/**
 *移除token
 *@author chenguang
 *@date 2019/7/21
 */
export function removeToken () {
  Cookies.remove(refreshToken);
  Cookies.remove(accessToken);
}
