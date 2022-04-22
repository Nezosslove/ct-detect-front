<script>
export default {
  name: 'ProxySplitter',
  props: {
    width: {
      type: Number,
      default: 320
    },
    minWidth: {
      type: Number,
      default: 0
    },
    maxWidth: Number
  },
  data () {
    return {
      asideWidth: this.width,
      dragging: false,
      run: true
    };
  },
  computed: {
    classes () {
      return {
        't-splitter': true,
        'is-resizer': this.dragging
      };
    },
    asideStyles () {
      return {
        width: `${this.asideWidth}px`
      };
    }
  },
  watch: {
    width (newVal) {
      this.asideWidth = newVal;
    },
    dragging (newVal) {
      const body = document.body;

      if (newVal) {
        Object.assign(body.style, {
          cursor: 'col-resize',
          userSelect: 'none'
        });
      } else {
        Object.assign(body.style, {
          cursor: '',
          userSelect: ''
        });
      }
    }
  },
  mounted () {
    document.body.addEventListener('mouseleave', () => {
      this.dragging = false;
    });
  },
  methods: {
    onDrag (evt) {
      evt.preventDefault();

      this.dragging = true;

      const { minWidth, maxWidth } = this;
      const parent = evt.target.parentElement;
      const offsetWidth = parent.offsetWidth;
      const _maxWidth = maxWidth || offsetWidth * 0.6;
      const startX = evt.clientX;
      const initialWidth = this.asideWidth;

      document.onmousemove = evt => {
        if (!this.run || !this.dragging) return;

        this.run = false;

        if (this.timer) {
          clearTimeout(this.timer);
        }

        this.asideWidth = Math.max(minWidth, Math.min(initialWidth + (evt.clientX - startX), _maxWidth));

        this.timer = setTimeout(() => {
          this.run = true;
          this.timer = null;
        }, 1000 / 25);

        this.$emit('resize', this.asideWidth);
      };

      document.onmouseup = () => {
        document.onmousemove = null;
        document.onmouseup = null;
        this.dragging = false;
      };

      return false;
    }
  },
  render (h) {
    const { classes, $slots, asideStyles } = this;

    return (
      <div class={classes}>
        <div class="t-splitter-pane" style={asideStyles}>{$slots.aside}</div>
        {$slots.aside && <div class="t-splitter-divider" onMousedown={this.onDrag} />}
        <div class="t-splitter-pane">{$slots.default}</div>
      </div>
    );
  }
};
</script>
