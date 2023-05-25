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
      <iframe src="/monitor/index.html" style="width: 100%; height: 100%; border: 0;"></iframe>
    );
  }
};
