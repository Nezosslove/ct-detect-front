const isArray = Array.isArray;

const isFunction = obj => typeof obj === 'function';

const match = (val, array) => array.includes(val);

const canIAccess = props => {
  let { canIAccess: fn, include, exclude } = props;

  if (isFunction(fn)) {
    fn = fn(include, props);
  }

  if (isArray(fn)) {
    fn = match(exclude || include, fn);
  }

  return exclude ? !fn : Boolean(fn);
};

const render = (props, slot) => {
  return canIAccess(props) && isFunction(slot) ? slot() : null;
};

export default {
  name: 'Authorized',
  functional: true,
  render (h, ctx) {
    return render(ctx.data.attrs || {}, ctx.scopedSlots.default);
  }
};
