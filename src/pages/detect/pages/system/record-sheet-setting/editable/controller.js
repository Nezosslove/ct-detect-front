import api from '@/api/back/record-sheet-setting';
import { validateRequired } from '@/common/js/shared';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      disabled: false,
      formData: {},
      tableCodeList: [],
      dataSource: [],
      isOfflineList: []
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    isResetPasswordAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.RESET_PASSWORD;
    },
    rules () {
      return {
        tableName: [
          validateRequired()
        ],
        classifyIds: [
          validateRequired()
        ],
        sortOrder: [
          validateRequired()
        ],
        isOffline: [
          validateRequired('change')
        ],
        isExport: [
          validateRequired('change')
        ]
      };
    }
  },
  async created () {
    await this.getTree();
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    fmtResult (result) {
      const { isOfflineList, entity } = result;
      const { tableCodeList } = entity;

      this.isOfflineList = Object.freeze(isOfflineList || []);
      this.tableCodeList = (tableCodeList || []).map(item => {
        return {
          code: item
        };
      });

      const { params, $ActionTypes } = this;

      if (params.action !== $ActionTypes.SHOW) {
        this.tableCodeList.push({
          code: null,
          isAddAction: true
        });
      }

      this.formData = entity;
    },
    fmtRequest (formData) {
      const { tableCodeList } = this;
      const _formData = {
        ...formData
      };

      _formData.tableCodeList = tableCodeList.filter(item => item.code).map(item => item.code);

      return _formData;
    },
    async getTree () {
      try {
        const { data } = await api.getTree();

        if (data.code === 200) {
          this.dataSource = (data.data.ztreeList || []).map(item => {
            /** 只能选择二级节点 */
            item.nocheck = true;
            return item;
          });
        }
      } catch (e) {}
    },
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.fmtRequest(this.formData));

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },
    filterTreeNode (treeNode) {
      return treeNode.grade === 2;
    },
    insertRow () {
      const len = this.tableCodeList.length;

      this.tableCodeList.splice(len - 1, 0, { code: '' });
    },
    removeRow (index) {
      this.tableCodeList.splice(index, 1);
    }
  }
};
