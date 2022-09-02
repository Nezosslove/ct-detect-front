export default {
  name: 'proxy-table-column',
  functional: true,
  render (h, { data, props }) {
    const { columns, scopedSlots } = props;
    let children = null;

    if (columns) {
      children = columns.map(column =>
        h('proxy-table-column', {
          props: column
        })
      );
    }

    return h('el-table-column', { ...data, scopedSlots }, children);
  }
};
