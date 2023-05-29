export default {
  name: 'iPlayer',

  props: {
    //
  },

  data () {
    return {
      //
    };
  },

  mounted () {
    //
  },

  methods: {
    //
  },

  render (h) {
    const url = process.env.NODE_ENV === 'development' ? '/monitor/index.html' : '/detect/monitor/index.html';

    return (
      <iframe src={url} style="width: 100%; height: 100%; border: 0;"></iframe>
    );
  }
};
