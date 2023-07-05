export function isDef (v) {
  return v !== undefined && v !== null;
}

export function isString (obj) {
  return typeof obj === 'string';
}

const _toString = Object.prototype.toString;

export function isPlainObject (obj) {
  return _toString.call(obj) === '[object Object]';
}

export function isFunction (obj) {
  return typeof obj === 'function';
}

export function noop () {}

export function isEmptyArray (val) {
  return !Array.isArray(val) || val.length === 0;
}

export function dispatch (componentName, eventName, params) {
  let parent = this.$parent || this.$root;
  let name = parent.$options.componentName;

  while (parent && (!name || name !== componentName)) {
    parent = parent.$parent;

    if (parent) {
      name = parent.$options.componentName;
    }
  }
  if (parent) {
    parent.$emit.apply(parent, [eventName].concat(params));
  }
}

export const isArray = Array.isArray;

export const extend = Object.assign;

export function isEmptyValue (value) {
  if (value === undefined || value === null) {
    return true;
  }

  if (isArray(value) && !value.length) {
    return true;
  }

  return isString(value) && !value.trim().length;
}

function __required (rule, value, callback) {
  if (isEmptyValue(value)) {
    callback(new Error(rule.message));
  } else {
    callback();
  }
}

export function validateRequired (trigger = 'blur', messages = '* 非空选项') {
  return {
    required: true,
    validator: __required,
    message: messages,
    trigger
  };
}

export function validateNumeric (options) {
  let {
    allowDot,
    allowMinus,
    message
  } = extend({
    allowDot: false,
    allowMinus: false,
    message: '请输入数字'
  }, options || {});

  let re = (allowMinus ? '-?' : '') + '\\d+' + (allowDot ? '(\\.\\d+)?' : '');
  re = new RegExp('^' + re + '$');

  if (!allowDot && !allowMinus) {
    message = '请输入0或正整数';
  }

  return {
    validator (rule, value, callback) {
      if (re.test(value)) {
        callback();
      } else {
        callback(new Error(rule.message));
      }
    },
    message,
    trigger: 'blur'
  };
}

const RE = /^(?!.*\s)(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[\W_]).{8,20}$/;

export function validatePassword (rule, value, callback) {
  if (value && !RE.test(value)) {
    callback(new Error('8-20位字符，需包括大写字母、小写字母、数字、符号'));
  } else {
    callback();
  }
}

export function validatePositiveDoubleNumberFn (rule, value, callback) {
  function validate (num) {
    const reg = /^[1-9]\d*(\.\d{2})?$|^0(\.\d{2})?$/;
    return reg.test(num);
  }
  setTimeout(() => {
    if ((!validate(value) && value !== '' && value)) {
      callback(new Error('请输入正整数或两位小数'));
    } else {
      callback();
    }
  });
}

export function validateNonNegativeFn (rule, value, callback) {
  function validate (num) {
    const reg = /^(?:0|([1-9]\d*))$/;
    return reg.test(num);
  }
  setTimeout(() => {
    if (!validate(value) && value !== '' && value) {
      callback(new Error('请输入非负整数!'));
    } else {
      callback();
    }
  }, 500);
}
// android
export function validateVersionNumAndroidFn (rule, value, callback) {
  function validate (num) {
    const reg = /^(\d{8})$/;
    return reg.test(num);
  }
  setTimeout(() => {
    if (!validate(value) && value !== '' && value) {
      callback(new Error('请输入8位数字的版本号!'));
    } else {
      callback();
    }
  }, 500);
}
export function validateVersionNameAndroidFn (rule, value, callback) {
  function validate (num) {
    const reg = /^(\d+\.\d+\.\d+)$/;
    return reg.test(num);
  }
  setTimeout(() => {
    if (!validate(value) && value !== '' && value) {
      callback(new Error('请输入版本名称!'));
    } else {
      callback();
    }
  }, 500);
}
// ios
export function validateVersionNumIOSFn (rule, value, callback) {
  function validate (num) {
    const reg = /^(\d+\.\d+\.\d+)$/;
    return reg.test(num);
  }
  setTimeout(() => {
    if (!validate(value) && value !== '' && value) {
      callback(new Error('请输入版本号!'));
    } else {
      callback();
    }
  }, 500);
}
export function guid (prefix) {
  let uid = 0;

  return function () {
    return `${prefix}_${++uid}`;
  };
}

export function cached (fn) {
  const cache = Object.create(null);
  return function cachedFn (str) {
    const hit = cache[str];
    return hit || (cache[str] = fn(str));
  };
}

const camelizeRE = /_(\w)/g;
export const camelize = cached((str) => {
  return str.replace(camelizeRE, (_, c) => c ? c.toUpperCase() : '');
});

export function transformArrayToMap (array, key = null, value = null) {
  const obj = Object.create(null);
  const setKey = isFunction(key) ? key : v => (key || v);
  const setValue = isFunction(value) ? value : v => (value || v);

  forEach(array || [], v => {
    obj[setKey(v)] = setValue(v);
  });

  return obj;
}

export function forEach (array, iteratee = noop) {
  if (!isArray(array)) {
    return [];
  }

  const length = array.length;
  let index = -1;

  while (++index < length) {
    if (iteratee(array[index], index, array) === false) {
      break;
    }
  }

  return array;
}
