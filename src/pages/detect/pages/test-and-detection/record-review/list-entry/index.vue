<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :columns="columns"
        pagination
        :dataSource="fetchData"
        @selection-change="onSelectionChange"
      >
        <template v-slot:header>
          <h3 style="margin-bottom: 16px;">记录表</h3>
          <div class="t-layout-inline">
            <div class="t-layout--auto">
              <Authorized include="add" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.ADD" @click="handleActions"
              /></Authorized>
              <Authorized include="remove" :canIAccess="actionButtons">
                <ProxyButton
                  :code="$ActionTypes.REMOVE"
                  :disabled="!hasSelection"
                  @click="handleActions"
              /></Authorized>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <template v-if="row.showTableBtns.includes('edit')">
          <Authorized include="edit" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.EDIT"
              type="text"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
          </template>
          <template v-if="row.showTableBtns.includes('import')">
            <Authorized include="import" :canIAccess="actionButtons">
              <label
                style="color: #2849BB; cursor: pointer"
                @click="handleImport(row)"
              >
                导入数据
                <input
                  :value="fileValue"
                  ref="file"
                  type="file"
                  hidden
                  @change="(val) => handleFileChange(val, row)"
                  accept=".xls,.xlsx"
                />
              </label>
            </Authorized>
          </template>

        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/record-review';

export default {
  name: 'list',
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection',
          fixed: 'left'
        },
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'projectName',
          label: '项目名称',
          minWidth: 160
        },
        {
          prop: 'taskRegisterName',
          label: '任务名称',
          minWidth: 160
        },
        {
          prop: 'tableName',
          label: '表名称',
          minWidth: 180
        },
        {
          prop: 'recordCode',
          label: '使用的表编号',
          minWidth: 160
        },
        {
          prop: 'recordDate',
          label: '试验检测日期',
          minWidth: 180
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          minWidth: 180,
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 160
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          minWidth: 180,
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 130,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        search: ''
      },
      selection: [],
      taskRegisterId: '',

      file: null,
      fileValue: '',
      importResult: null
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length > 0;
    }
  },
  // mounted () {
  //   this.init();
  // },
  methods: {
    init (taskRegisterId) {
      this.taskRegisterId = taskRegisterId ?? this.taskRegisterId;
      this.$refs.proxyTable.fetch({ taskRegisterId });
    },
    handleActions (action, record = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.EDIT:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.ADD:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove();
          break;
        // case $ActionTypes.IMPORT:
        //   break;
      }
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum = 1,
        pageSize = 10000,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;
      const { taskRegisterId, searchForm } = this;

      if (!taskRegisterId) {
        this.actionButtons = [];
        resolve({ data: [], total: 0 });
        return;
      }

      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'name',
          taskRegisterId,
          ...searchForm
        });

        if (data.code === 200) {
          const { operateBtn, tableList } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    onSelectionChange (val) {
      this.selection = val.map((item) => item.id);
    },
    doRemove () {
      const { selection } = this;

      if (!selection || selection.length === 0) {
        return this.$message.info('请选择行数据');
      }

      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          const { data } = await api.remove({ ids: selection.join(',') });

          if (data.code === 200) {
            this.$message.success('删除成功!');
            this.selection = [];
            this.init();
          } else {
            this.$message.error(data.msg);
          }
        })
        .catch((e) => {});
    },

    async handleImport (row) {
      console.log(row);
    },

    async handleFileChange (e, row) {
      const file = e.target.files[0];

      if (!/.(xls|xlsx)$/.test(file.name)) {
        return this.$message.warning('请上传.xls或.xlsx格式文件！');
      }
      this.file = e.target.files[0];

      if (!this.file) {
        return this.$message.warning('请上传文件！');
      }

      const formData = new FormData();
      formData.append('multipartFile', this.file);
      formData.append('recordReviewId', row.id);

      const { data } = await api.import(formData);
      if (data.code === 200) {
        this.onFileDelete();
        this.dialogTitle = '导入结果';
        this.importResult = Object.freeze(data.data.entity);
        this.$message.success('保存成功！');
        this.init();
      } else {
        this.$message.error(data.msg);
      }
    },
    onFileDelete () {
      this.file = null;
      this.fileValue = '';
    }
  }
};
</script>

<style scoped></style>
