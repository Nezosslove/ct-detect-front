import { isPlainObject } from '@/common/js/shared';

const FunctionalComponent = 'proxy-table-column';

export default {
  name: FunctionalComponent,
  functional: true,
  render (h, { data, props, parent }) {
    const { align = 'center' } = props;
    let children = [];

    if (Array.isArray(props.columns)) {
      children = props.columns.map(column =>
        h(FunctionalComponent, {
          props: { align, ...column }
        })
      );
    }

    if (props.useSlot === true) {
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
