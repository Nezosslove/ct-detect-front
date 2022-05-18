import api from '@/api/back/dept-authority';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      setting: {},
      staticDataSource: [],
      dataSource: [],
      showAuthDialog: false,
      selectedNodes: []
    };
  },
  computed: {
    parentDeptId ({ params }) {
      return params.record ? params.record.id : 'root';
    }
  },
  created () {
    this.init();
  },
  methods: {
    init (parentDeptId) {
      this.getTree(parentDeptId);
    },
    onChange (nodes) {
      this.selectedNodes = Object.freeze(nodes);
    },
    fmtRequest () {
      const { parentDeptId, selectedNodes } = this;

      return {
        parentDeptId,
        deptIds: selectedNodes.map(item => item.id)
      };
    },
    async doSave () {
      if (this.selectedNodes.length) {
        try {
          const { data } = await api.save(this.fmtRequest());

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.init();
            this.showAuthDialog = false;
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        } catch (e) {
          console.log(e);
        }
      } else {
        this.showAuthDialog = false;
      }
    },
    async getTree (parentDeptId) {
      try {
        const { data } = await api.getSubTree({ parentDeptId: parentDeptId || this.parentDeptId });

        if (data.code === 200) {
          const { list } = data.data;

          this.staticDataSource = JSON.parse(JSON.stringify(list));
          this.dataSource = Object.freeze(list);
        }
      } catch (e) {}
    },
    openAuthDialog () {
      this.showAuthDialog = true;
    },
    onRegister (zTreeObj) {
      const node = zTreeObj.getNodeByParam('id', 'root');
      if (node) {
        zTreeObj.setChkDisabled(node, true, true, true);
      }
    }
  }
};
