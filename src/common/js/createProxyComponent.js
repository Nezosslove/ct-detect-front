export const isDef = val => {
  return val !== undefined && val !== null;
};

export const isUnDef = val => {
  return val === undefined || val === null;
};

export function isFunction (obj) {
  return typeof obj === 'function';
}

export function isNumber (val) {
  return typeof val === 'number' && !Number.isNaN(val);
}

export function isObject (obj) {
  return obj !== null && typeof obj === 'object';
}

export function isPromise (val) {
  return !!val && typeof val.then === 'function';
}

const _toString = Object.prototype.toString;
export function isPlainObject (obj) {
  return _toString.call(obj) === '[object Object]';
}

export const isArray = Array.isArray;

export const extend = Object.assign;

export const createObj = Object.create;

export function genUID (prefix, start = 0) {
  let uid = start;
  return function () {
    return `${prefix}_${++uid}`;
  };
}

/** 解决抖动 */
export function useDebounce (callback, delay = 100) {
  let timeoutID = null;

  return function () {
    const self = this;

    if (timeoutID) {
      clearTimeout(timeoutID);
    }

    timeoutID = setTimeout(() => {
      callback.apply(self, arguments);
    }, delay);
  };
}

export default function (name) {
  const componentName = 'proxy-' + name;

  return {
    componentName,
    create (component) {
      component.baseName = name;
      component.name = componentName;
      component.install = (vue) => {
        vue.component(component.name, component);
      };
      return component;
    }
  };
}

export function addResizeListener (resize, vm) {
  window.addEventListener('resize', resize, false);

  vm && vm.$once('hook:beforeDestroy', () => {
    window.removeEventListener('resize', resize, false);
  });
}

export function cached (fn) {
  const cache = Object.create(null);
  return function cachedFn (str) {
    const hit = cache[str];
    return hit || (cache[str] = fn(str));
  };
}

const camelizeRE = /-(\w)/g;
export const camelize = cached((str) => {
  return str.replace(camelizeRE, (_, c) => c ? c.toUpperCase() : '');
});

export function getAttrValue (obj, attr) {
  if (!obj) {
    return null;
  }
  return obj[attr] || obj[camelize(attr)];
}
