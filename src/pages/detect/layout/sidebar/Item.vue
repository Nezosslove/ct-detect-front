<script>
export default {
  name: 'MenuItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  },
  render (h, context) {
    const { icon, title } = context.props;
    const vnodes = [];

    if (icon) {
      if (icon.includes('zlback')) {
        vnodes.push(<i class={[icon]} />);
      } else {
        vnodes.push(<svg-icon icon-class={icon} size={16} fill="#fff"/>);
      }
    }

    if (title) {
      vnodes.push(<span slot='title' class="custom-el-submenu__title">{(title)}</span>);
    }
    return vnodes;
  }
};
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
</style>
