import api from '@/api/test-and-detection/detection-cource';

export default {
  data () {
    return {
      setting: {},
      dataSource: [],
      search: ''
    };
  },
  created () {
    this.init();
  },
  methods: {
    async init () {
      const { data } = await api.getTree({});

      if (data.code === 200) {
        this.dataSource = Object.freeze(data.data.tableList || []);
      }
    },
    onNodeClick (event, treeId, treeNode) {
      this.$emit('dispatch', { action: this.$ActionTypes.LIST, record: treeNode });
    },
    onRegister (zTreeObj) {
      const node = zTreeObj.getNodeByParam('id', 'root');
      if (node) {
        zTreeObj.selectNode(node);
      }
    },
    beforeClick (treeId, treeNode) {
      return !!treeNode.type;
    },
    onSearch () {
      if (this.timer) {
        clearTimeout(this.timer);
      }

      this.timer = setTimeout(() => {
        const treeRef = this.$refs.proxyTree;

        if (treeRef) {
          treeRef.search(this.search);
        }
      }, 100);
    }
  }
};
