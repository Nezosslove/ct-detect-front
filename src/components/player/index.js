import { getToken } from '@/common/js/auth';
import baseURL from '@/common/js/ip';

const obj2Str = obj => {
  const array = [];

  Object.keys(obj).forEach(key => {
    array.push(`${key}=${obj[key]}`);
  });

  return array.join('&');
};

export default {
  name: 'iPlayer',

  props: {
    live: {
      type: Boolean,
      default: true
    },
    showHeader: {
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
    const dev = process.env.NODE_ENV === 'development';
    const obj = {
      dev: Number(dev),
      token: `CTtoken ${getToken()}`,
      baseURL,
      windowType: this.iWndowType,
      playback: Number(!this.live),
      showHeader: Number(this.showHeader),
      timestamp: this.timestamp
    };
    const params = obj2Str(obj);
    const url = dev ? `/iplayer/index.html?${params}` : `/detect/iplayer/index.html?${params}`;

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
