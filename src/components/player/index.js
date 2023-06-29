export default {
  name: 'iPlayer',

  props: {
    live: {
      type: Boolean,
      default: true
    },
    showTitle: {
      type: Boolean,
      default: true
    },
    iWndowType: {
      type: Number,
      default: 1
    }
  },

  data () {
    return {
      timestamp: Date.now()
    };
  },

  mounted () {
    window.addEventListener('message', this.message, false);
  },

  beforeDestroy () {
    window.removeEventListener('message', this.message, false);
  },

  methods: {
    onLoad () {
      this.loaded = true;
    },

    message (e) {
      this.$emit('destroy-window-item', e.data);
    },

    play (list) {
      if (!list) {
        return;
      }

      if (+this.iWndowType === 1) {
        this.timestamp = Date.now();
      }

      setTimeout(() => {
        if (!this.loaded) {
          return;
        }
        const contentWindow = this.$refs.iframe.contentWindow;

        if (list && !Array.isArray(list)) {
          list = [list];
        }

        contentWindow.postMessage({
          command: 'play',
          params: list
        }, '*');
      }, 500);
    }
  },

  render (h) {
    const params = `?iWndowType=${this.iWndowType}&live=${Number(this.live)}&showTitle=${Number(this.showTitle)}&timestamp=${this.timestamp}`;
    const url = process.env.NODE_ENV === 'development' ? `http://192.1.40.233:80${params}` : `/detect/iplayer/index.html${params}`;

    return (
      <iframe
        ref="iframe"
        src={url}
        allowFullScreen
        style="width: 100%; height: 100%; border: 0;"
        onLoad={this.onLoad}
      />
    );
  }
};
