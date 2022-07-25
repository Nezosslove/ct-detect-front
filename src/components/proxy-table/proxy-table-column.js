import { isPlainObject } from '@/common/js/shared';

export default {
  name: 'proxy-table-column',
  functional: true,
  render (h, { data, props, parent }) {
    const { align = 'center' } = props;
    let children = [];

    if (Array.isArray(props.columns)) {
      children = props.columns.map(column =>
        h('proxy-table-column', {
          props: { align, ...column }
        })
      );
    }

    if (props.useSlot && props.prop) {
      if (!isPlainObject(data.scopedSlots)) {
        data.scopedSlots = {};
      }
      data.scopedSlots.default = args => parent.$scopedSlots[props.prop](args);
    }

    data.props = {
      align,
      ...data.props
    };

    return h('el-table-column', data, children);
  }
};
