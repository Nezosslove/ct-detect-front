export default {
  name: 'Player',

  props: {
    //
  },

  data () {
    return {
      playerId: 'player_' + Date.now()
    };
  },

  mounted () {
    //
  },

  methods: {
    //
  },

  render (h) {
    return (
      <iframe src="/h5player/index.html" style="width: 800px; height: 800px; border: 0;"></iframe>
    );
  }
};
