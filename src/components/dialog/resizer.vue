<template>
  <div :class="className"></div>
</template>

<script>
import { inRange } from './util';
export default {
  name: 'resizer',
  props: {
    minHeight: {
      type: Number,
      default: 0
    },
    minWidth: {
      type: Number,
      default: 0
    },
    windowWidth: {
      type: Number,
      default: 0
    },
    windowHeight: {
      type: Number,
      default: 0
    }
  },
  data () {
    return {
      /* 是否点击了clicked */
      clicked: false,
      size: {}
    };
  },
  computed: {
    className () {
      return { 'vue-modal-resizer': true, clicked: this.clicked };
    }
  },
  mounted () {
    this.$el.addEventListener('mousedown', this.start, false);
  },
  methods: {
    /* 开始拖拽 */
    start (e) {
      this.clicked = true;
      window.addEventListener('mousemove', this.move, false);
      window.addEventListener('mouseup', this.stopMove, false);
      e.stopPropagation();
      e.preventDefault();
    },
    /* 拖拽使得放大缩小 */
    move (e) {
      this.resize(e);
    },
    /* 放大缩小 */
    resize (e) {
      const parentEl = this.$el.parentElement;
      if (parentEl) {
        let width = e.clientX - parentEl.offsetLeft;
        let height = e.clientY - parentEl.offsetTop;
        width = inRange(this.minWidth, this.windowWidth, width);
        height = inRange(this.minHeight, this.windowHeight, height);
        this.size = { width, height };
        parentEl.style.width = width + 'px';
        parentEl.style.height = height + 'px';
        this.$emit('resize', {
          element: parentEl,
          size: this.size
        });
      }
    },
    /* 停止拖拽 */
    stopMove () {
      this.clicked = false;
      window.removeEventListener('mousemove', this.move, false);
      window.removeEventListener('mouseup', this.stopMove, false);
      this.$emit('resize-stop', {
        element: this.$el.parentElement,
        size: this.size
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.vue-modal-resizer {
  display: block;
  overflow: hidden;
  position: absolute;
  width: 12px;
  height: 12px;
  right: 0;
  bottom: 0;
  z-index: auto;
  background: transparent;
  cursor: se-resize;
}
.vue-modal-resizer::after {
  display: block;
  position: absolute;
  content: '';
  background: transparent;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  border-bottom: 10px solid #ddd;
  border-left: 10px solid transparent;
}
.vue-modal-resizer.clicked::after {
  border-bottom: 10px solid #369be9;
}
</style>
