import uploadApi from '@/api/upload';
import { MessageBox } from 'element-ui';
import constant from '@/common/js/constant';
/**
 * @description 获取类型
 * @author lvzhiyuan
 * @date 2019/10/29
 */
function getType (obj) {
  // tostring会返回对应不同的标签的构造函数
  const toString = Object.prototype.toString;
  const map = {
    '[object Boolean]': 'boolean',
    '[object Number]': 'number',
    '[object String]': 'string',
    '[object Function]': 'function',
    '[object Array]': 'array',
    '[object Date]': 'date',
    '[object RegExp]': 'regExp',
    '[object Undefined]': 'undefined',
    '[object Null]': 'null',
    '[object Object]': 'object'
  };
  if (obj instanceof Element) {
    return 'element';
  }
  return map[toString.call(obj)];
}

export function getReportUrl () {
  if (process.env.NODE_ENV !== 'development') {
    return process.env.PROD_FILE_API_URL;
  }
  return process.env.BASE_URL;
}

/**
 * @description 解决iframe加载会出现一片空白的问题
 * @author lizipei
 * @date 2020/2/14
 */
export function showIframeLoading (vm, iframe) {
  const loading = vm.$loading({
    lock: true,
    background: 'rgba(255, 255, 255 ,0)'
  });
  iframe.onload = () => {
    loading.close();
  };
}

// 深度克隆
export function deepClone (data) {
  const type = getType(data);
  let obj;
  if (type === 'array') {
    obj = [];
  } else if (type === 'object') {
    obj = {};
  } else {
    // 不再具有下一层次
    return data;
  }
  if (type === 'array') {
    for (let i = 0, len = data.length; i < len; i++) {
      obj.push(deepClone(data[i]));
    }
  } else if (type === 'object') {
    for (const key in data) {
      obj[key] = deepClone(data[key]);
    }
  }
  return obj;
}

/**
 * 把后台拍平了的数据转为带children的数据
 * @param data—— 需要进行处理的数组
 * @param root—— 根节点的名称，本系统默认为root
 * @returns {*}
 */
export function dataToChildren (data, root = 'root') {
  function dataToTree (datas, parentData) {
    parentData.forEach(item => {
      const parentId = item.id;
      const childrenData = [];
      data.forEach(innerItem => {
        if (parentId === innerItem.parentId) {
          childrenData.push(innerItem);
        }
      });
      item.children = childrenData;
      if (childrenData.length >= 0) {
        dataToTree(datas, childrenData);
      }
    });
    return parentData;
  }
  const parentData = [];
  data.forEach(item => {
    if (root === item.id) {
      parentData.push(item);
    }
  });
  return dataToTree(data, parentData);
}

/**
 * @description 生成随机数
 * @author lvzhiyuan
 * @date 2019/9/11
 */
export function gengerateRandom () {
  let d = new Date().getTime();
  const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}

/**
 *@Description: 生成指定数量的随机字符(默认5位)
 *@MethodAuthor:  liuzhaojun
 *@Date: 2020/08/05
*/
export function generateChar (n = 5) {
  var chars = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
  let res = '';
  for (let i = 0; i < n; i++) {
    var id = Math.ceil(Math.random() * 35);
    res += chars[id];
  }
  return res;
}
/**
 * @description 设置table高度
 * @author lvzhiyuan
 * @date 2019/9/11
 */
export function getTableHeight (tableName, domHeight1 = 0, domHeight2 = 0, domHeight3 = 0, domHeight4 = 0) {
  const windowHeight = window.innerHeight;
  this.$refs[tableName].$el.style.height = windowHeight - domHeight1 - domHeight2 - domHeight3 - domHeight4 - 200;
}

/**
 * @description 重置对象属性为空
 * @author lvzhiyuan
 * @date 2019/10/24
 */
export function resetObj (obj) {
  Object.keys(obj).forEach(item => {
    obj[item] = '';
  });
}
/**
 * @description
 * @author lizipei
 * @date 2019/10/28
 */
export function formatDate (date, format) {
  if (date) {
    let result;
    const times = new Date(date);
    const YYYY = times.getFullYear();
    const MM = times.getMonth() + 1 < 10 ? '0' + (times.getMonth() + 1) : times.getMonth() + 1;
    const DD = times.getDate() < 10 ? '0' + times.getDate() : times.getDate();
    const hh = times.getHours() < 10 ? '0' + times.getHours() : times.getHours();
    const mm = times.getMinutes() < 10 ? '0' + times.getMinutes() : times.getMinutes();
    const ss = times.getSeconds() < 10 ? '0' + times.getSeconds() : times.getSeconds();
    result = `${YYYY}-${MM}-${DD}`;
    if (format) {
      const formatList = format.split('');
      formatList.forEach(m => {
        switch (m) {
          case 'Y':
            result = result + `${YYYY}`;
            break;
          case 'M':
            result = result + `${MM}`;
            break;
          case 'D':
            result = result + `${DD}`;
            break;
          case 'h':
            result = result + `${hh}`;
            break;
          case 'm':
            result = result + `${mm}`;
            break;
          case 's':
            result = result + `${ss}`;
            break;
          default:
            result = result + m;
        }
      });
    }
    return result;
  }
  return '';
}

/**
   *@Description: 转换成时间格式
    *@MethodAuthor:  liuzhaojun
    *@Date: 2020/07/09
  */
export function formatDateL (val) {
  const date = new Date((val + '').replace(/-/g, '/'));
  var y = date.getFullYear();
  var m = date.getMonth() + 1;
  var d = date.getDate();
  var h = date.getHours();
  var min = date.getMinutes();
  var s = date.getSeconds();
  return `${y}-${m < 10 ? '0' + m : m}-${d < 10 ? '0' + d : d} ${h < 10 ? '0' + h : h}:${min < 10 ? '0' + min : min}:${s < 10 ? '0' + s : s}`;
}
/**
 * @description 处理列表不同需求时，操作按钮显示不同的风格的函数（包括是否显示，是否高亮）
 * @author lvzhiyuan
 * @date 2019/11/21
 */
export function handleOperateBtns (obj, input) {
  const output = [];
  input.forEach(map => {
    for (const [mapKey, mapVal] of map) {
      const flag = Object.keys(mapKey).every(innnerItem => obj[innnerItem] === mapKey[innnerItem]);
      if (flag) {
        output.push(mapVal);
        break;
      }
    }
  });
  return output;
}

/**
 * @description 裁剪数组array，从 start 位置开始到end结束，但不包括 end 本身的位置。
 * @author lizipei
 * @date 2020/1/7
 */
export function arraySlice (array, start, end) {
  let length = array == null ? 0 : array.length;
  if (!length) {
    return [];
  }
  start = start == null ? 0 : start;
  end = end === undefined ? length : end;

  if (start < 0) {
    start = -start > length ? 0 : (length + start);
  }
  end = end > length ? length : end;
  if (end < 0) {
    end += length;
  }
  length = start > end ? 0 : ((end - start) >>> 0);
  start >>>= 0;

  let index = -1;
  const result = new Array(length);
  while (++index < length) {
    result[index] = array[index + start];
  }
  return result;
}

/**
 * @description 将数组（array）拆分成多个 size 长度的区块，并将这些区块组成一个新数组。 如果array 无法被分割成全部等长的区块，那么最后剩余的元素将组成一个区块。
 * @author lizipei
 * @date 2020/1/7
 */
export function arrayChunk (array, size = 1) {
  size = Math.max(parseInt(size), 0);
  const length = array == null ? 0 : array.length;
  if (!length || size < 1) {
    return [];
  }
  let index = 0;
  let resIndex = 0;
  const result = new Array(Math.ceil(length / size));

  while (index < length) {
    result[resIndex++] = arraySlice(array, index, (index += size));
  }
  return result;
}
/**
 * @Description 判断浏览器类型
 * @author wangkangzhang
 * @date 2021/1/15
*/
export function browserType () {
  var userAgent = navigator.userAgent; // 取得浏览器的userAgent字符串
  var isOpera = userAgent.indexOf('Opera') > -1;
  // 判断是否Opera浏览器
  if (isOpera) {
    return 'isOpera';
  }
  // 判断是否Firefox浏览器
  if (userAgent.indexOf('Firefox') > -1) {
    return 'Firefox';
  }
  // 判断是否Chrome浏览器
  if (userAgent.indexOf('Chrome') > -1) {
    return 'Chrome';
  }
  // 判断是否Safari浏览器
  if (userAgent.indexOf('Safari') > -1) {
    return 'Safari';
  }
  // 判断是否IE浏览器
  if (!!window.ActiveXObject || 'ActiveXObject' in window) {
    return 'isIE';
  }
}
/**
 * @Description 判断浏览器类型
 * @author wangkangzhang
 * @date 2021/1/15
 */
export function determineBrowserType () {
  var userAgent = navigator.userAgent; // 取得浏览器的userAgent字符串
  var isOpera = userAgent.indexOf('Opera') > -1; // 判断是否Opera浏览器
  var isIE = userAgent.indexOf('compatible') > -1 &&
    userAgent.indexOf('MSIE') > -1 && !isOpera; // 判断是否IE浏览器
  var isEdge = userAgent.indexOf('Edge') > -1; // 判断是否IE的Edge浏览器
  var isFF = userAgent.indexOf('Firefox') > -1; // 判断是否Firefox浏览器
  var isSafari = userAgent.indexOf('Safari') > -1 &&
    userAgent.indexOf('Chrome') === -1; // 判断是否Safari浏览器
  var isChrome = userAgent.indexOf('Chrome') > -1 &&
    userAgent.indexOf('Safari') > -1; // 判断Chrome浏览器

  if (isIE) {
    var reIE = new RegExp('MSIE (\\d+\\.\\d+);');
    reIE.test(userAgent);
    var fIEVersion = parseFloat(RegExp.$1);
    if (fIEVersion === 7) {
      return 'IE7';
    } else if (fIEVersion === 8) {
      return 'IE8';
    } else if (fIEVersion === 9) {
      return 'IE9';
    } else if (fIEVersion === 10) {
      return 'IE10';
    } else if (fIEVersion === 11) {
      return 'IE11';
    } else {
      return '0';
    }// IE版本过低
    // return 'IE';
  }
  if (isOpera) {
    return 'Opera';
  }
  if (isEdge) {
    return 'Edge';
  }
  if (isFF) {
    return 'Firefox';
  }
  if (isSafari) {
    return 'Safari';
  }
  if (isChrome) {
    return 'Chrome';
  }
}

/**
 *因文件损坏或仍在合并时的导致无法下载时的提示
 *@author chenguang
 *@date 2021-08-13
 */
function downloadFailureTip (msg, type = 'info') {
  MessageBox.confirm(msg, '文件下载提示', {
    showCancelButton: false,
    confirmButtonText: '确定',
    type: type
  }).then(() => {
  }).catch(() => {
  });
}
/**
 *下载文件
 *@author chenguang
 *@date 2021-08-26
 */
export function downloadFile (item) {
  uploadApi.check({ id: item.id }).then(({ data }) => {
    if (data.code === constant.responseCode.OK) {
      uploadApi.token().then((res) => {
        if (res.data.code === constant.responseCode.OK) {
          const token = res.data.data;
          const url = process.env.NODE_ENV !== 'development' ? process.env.VUE_APP_BASE_URL : `http://${process.env.VUE_APP_BASE_URL}`;
          window.open(`${url}/${constant.systemCode.upload}/file/download?id=${item.id}&dt=${token}`, '_blank');
        }
      });
    } else if (data.code === constant.responseCode.FILE_MERGE) {
      downloadFailureTip(data.msg);
    } else if (data.code === constant.responseCode.FILE_DAMAGE) {
      downloadFailureTip(data.msg);
    }
  });
}

export function downloadByURL (url, filename) {
  const link = document.createElement('a');

  link.style.display = 'none';
  link.href = url;
  link.setAttribute('download', decodeURI(filename));
  document.body.appendChild(link);

  if (document.all) {
    link.click();
  } else {
    const evt = document.createEvent('MouseEvents');
    evt.initEvent('click', true, true);
    link.dispatchEvent(evt);
  }

  document.body.removeChild(link);
}

export function downloadBlob (filename, blob) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.style.display = 'none';
  link.href = url;
  link.setAttribute('download', decodeURI(filename));
  document.body.appendChild(link);

  if (document.all) {
    link.click();
  } else {
    const evt = document.createEvent('MouseEvents');
    evt.initEvent('click', true, true);
    link.dispatchEvent(evt);
  }

  document.body.removeChild(link);
}

export const transformTree = list => {
  if (!Array.isArray(list)) {
    return [];
  }

  const map = {};
  const treeList = [];

  list.forEach((item) => {
    map[item.id] = item;
  });

  list.forEach((item) => {
    const parent = map[item.parentId];

    if (!parent || item === parent) {
      treeList.push(item);
    } else {
      (parent.children || (parent.children = [])).push(item);
    }
  });

  return treeList;
};
