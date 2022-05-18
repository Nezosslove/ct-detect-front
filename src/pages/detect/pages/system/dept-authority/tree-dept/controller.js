import api from '@/api/back/dept-authority';

export default {
  data () {
    return {
      setting: {},
      dataSource: []
    };
  },
  created () {
    this.init();
  },
  methods: {
    async init () {
      const { data } = await api.getTree({});

      if (data.code === 200) {
        this.dataSource = Object.freeze(data.data.list || []);
      }
    },
    onNodeClick (event, treeId, treeNode) {
      this.$emit('dispatch', { action: this.$ActionTypes.SHOW, record: treeNode });
    },
    onRegister (zTreeObj) {
      const node = zTreeObj.getNodeByParam('id', 'root');
      if (node) {
        zTreeObj.selectNode(node);
      }
    }
  }
};
