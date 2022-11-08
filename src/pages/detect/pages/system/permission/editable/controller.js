import api from '@/api/back/permission';

export default {
  data () {
    return {
      roleList: [],
      roleId: '',
      setting: {},
      dataSource: []
    };
  },
  created () {
    this.getRoleTree();
  },
  methods: {
    async getRoleTree () {
      try {
        const { data } = await api.getRoleTree();

        if (data.code === 200) {
          const { list } = data.data;

          this.roleList = Object.freeze(list);

          if (list[0]) {
            this.roleId = list[0].id;
            await this.getPermissionTree(this.roleId);
          }
        }
      } catch (e) {}
    },
    async getPermissionTree (roleId) {
      try {
        const { data } = await api.getTree({ roleId }, true);

        if (data.code === 200) {
          this.dataSource = data.data.list;
        }
      } catch (e) {}
    },
    onRoleChange (value) {
      this.getPermissionTree(value);
    },
    onPermissionChange (nodes) {
      this.selectedNodes = Object.freeze(nodes);
    },
    async doSave () {
      const permitList = (this.selectedNodes || []).map(({ id, type, actionUrl }) => {
        return { id, type, url: actionUrl };
      });

      try {
        const { data } = await api.save({ roleId: this.roleId, list: permitList });
        if (data.code === 200) {
          this.$message.success('保存成功');
          await this.getPermissionTree(this.roleId);
        } else {
          this.$message.error(data.msg);
        }
      } catch (e) {}
    }
  }
};
