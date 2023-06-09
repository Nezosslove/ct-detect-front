const iPlayerCtrl = window.iPlayerCtrl = {
  checkFullScreen () {
    return document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen || false;
  },
  setCallback (callback) {
    this.callback = callback;
  },
  watchFullScreen () {
    this.callback && this.callback(this.checkFullScreen());
  },
  fullScreen (iframeId) {
    if (this.checkFullScreen()) {
      return new Promise((resolve) => {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        }
        resolve();
      });
    }

    const el = document.querySelector(`iframe[data-id="${iframeId}"]`);

    if (!el) {
      return;
    }

    return new Promise((resolve) => {
      if (el.requestFullScreen) {
        el.requestFullScreen();
      } else if (el.webkitRequestFullScreen) {
        el.webkitRequestFullScreen();
      } else if (el.mozRequestFullScreen) {
        el.mozRequestFullScreen();
      }
      resolve();
    });
  }
};

export default {
  name: 'iPlayer',

  props: {
    live: {
      type: Boolean,
      default: true
    }
  },

  data () {
    return {
      iframeId: 'iframe_' + Date.now()
    };
  },

  mounted () {
    window.addEventListener('resize', this.resize, false);
  },

  beforeDestroy () {
    window.removeEventListener('resize', this.resize, false);
  },

  methods: {
    onLoad () {
      this.loaded = true;
      console.log('onLoad');
    },

    play (list) {
      if (!list) {
        return;
      }

      setTimeout(() => {
        if (!this.loaded) {
          return;
        }
        const contentWindow = this.$refs.iframe.contentWindow;

        if (list && !Array.isArray(list)) {
          list = [list];
        }

        console.log(this.loaded, 'list', list);

        contentWindow.postMessage({
          command: 'play',
          params: list
        });
      }, 500);
    },

    resize () {
      iPlayerCtrl.watchFullScreen();
    }
  },

  render (h) {
    const params = `?iframeId=${this.iframeId}&live=${Number(this.live)}`;
    const url = process.env.NODE_ENV === 'development' ? `/monitor/index.html${params}` : `/detect/monitor/index.html${params}`;

    return (
      <iframe
        ref="iframe"
        data-id={this.iframeId}
        src={url}
        allowFullScreen
        style="width: 100%; height: 100%; border: 0;"
        onLoad={this.onLoad}
      ></iframe>
    );
  }
};
