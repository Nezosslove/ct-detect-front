const isDev = process.env.NODE_ENV === 'development';

const IPS = {
  侯晓辉: 'http://192.1.40.173:39060',
  林健辉: 'http://192.1.40.44:39060',
  钱星辉: 'http://192.1.40.19:38060',
  叶冠宏: 'http://192.1.40.28:39060',
  叶坤财: 'http://192.1.40.74:39060',
  刘旭鑫: 'http://192.1.40.23:39060',
  雷云洪: 'http://192.1.40.152:39060'
};

function getURL (user) {
  if (isDev) {
    return IPS[user] || 'http://192.1.80.36:30701/api';
  }

  return process.env.VUE_APP_BASE_URL;
}

export const baseURL = getURL();

export default baseURL;
