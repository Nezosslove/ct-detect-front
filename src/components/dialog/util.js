const floatRegexp = '[-+]?[0-9]*.?[0-9]+';
const types = [
  {
    name: 'px',
    regexp: new RegExp(`^${floatRegexp}px$`)
  },
  {
    name: '%',
    regexp: new RegExp(`^${floatRegexp}%$`)
  },
  /**
   * Fallback optopn
   * If no suffix specified, assigning "px"
   */
  {
    name: 'px',
    regexp: new RegExp(`^${floatRegexp}$`)
  }
];

/**
 *判断是%还是px作为结尾
 *@author chenguang
 *@date 2021-07-15
 */
const getType = value => {
  for (let i = 0; i < types.length; i++) {
    const type = types[i];
    if (type.regexp.test(value)) {
      return {
        type: type.name,
        value: parseFloat(value)
      };
    }
  }
  console.error('无效的数值');
};

/**
 *将宽高进行转化
 *@author chenguang
 *@date 2021-07-15
 */
export const transformNumber = value => {
  switch (typeof value) {
    case 'number': return { type: 'px', value }; // 数字则为px
    case 'string': return getType(value); // string则为百分比
    default: return { type: '', value };
  }
};

/* 取值为最小值和最大值之间 */
export const inRange = (from, to, value) => {
  if (value < from) {
    return from;
  }
  if (value > to) {
    return to;
  }
  return value;
};
