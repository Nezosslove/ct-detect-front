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
          <div class="flex justify-between">
            <span>
              <Authorized include="add" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
              </Authorized>
              <Authorized include="remove" :canIAccess="actionButtons">
                <ProxyButton
                  :code="$ActionTypes.REMOVE"
                  :disabled="hasSelection"
                  @click="(action) => handleActions(action)"
                />
              </Authorized>
            </span>
            <el-form ref="search" :model="searchForm" size="small" inline>
              <el-form-item class="mb--0" prop="name">
                <el-input
                  v-model="searchForm.name"
                  placeholder="场所名称"
                  clearable
                  @change="init"
                />
              </el-form-item>
            </el-form>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <Authorized include="edit" :canIAccess="actionButtons">
            <ProxyButton
              v-if="actionButtons.includes('edit')"
              :code="$ActionTypes.EDIT"
              type="text"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
          <Authorized include="show" :canIAccess="actionButtons">
            <ProxyButton
              v-if="actionButtons.includes('show')"
              :code="$ActionTypes.SHOW"
              type="text"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
<!--          <Authorized include="remove" :canIAccess="actionButtons">-->
<!--            <ProxyButton-->
<!--              v-if="actionButtons.includes('remove')"-->
<!--              :code="$ActionTypes.REMOVE"-->
<!--              type="text"-->
<!--              @click="(action) => handleActions(action, row)"-->
<!--            />-->
<!--          </Authorized>-->
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import api from '@/api/place-management/floor-area-setting';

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
          prop: 'laboratoryManagerName',
          label: '场所名称',
          minWidth: 160
        },
        {
          prop: 'floorArea',
          label: '楼层区域',
          minWidth: 160
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          sortable: true,
          minWidth: 180
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 160
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          sortable: true,
          minWidth: 180
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 110,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        name: ''
      },
      selection: [],
      dataSource: []
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
    },
    handleActions (action, record) {
      const { $ActionTypes } = this;
      switch (action) {
        case $ActionTypes.ADD:
        case $ActionTypes.SHOW:
        case $ActionTypes.EDIT:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.REMOVE:
          this.doRemove(record);
          break;
      }
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum = 1,
        pageSize = 20,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;
      const { name } = this.searchForm;
      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          name
        });

        if (data.code === 200) {
          const { operateBtn, tableList, list } = data.data;
          this.dataSource = list || [];
          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    onSelectionChange (val) {
      this.selection = val.map((item) => item.id);
    },
    doQuery () {
      this.init();
    },
    doSearch () {
      this.doQuery();
    },
    doReset () {
      this.$refs.search.resetFields();
      this.doQuery();
    },
    doRemove (record) {
      let ids = [];
      console.log(record);
      if (!record) {
        const { selection } = this;
        if (!selection || selection.length === 0) {
          return this.$message.info('请选择行数据');
        }
        // 表格header删除
        ids = selection;
        console.log(selection);
      } else {
        // 表格内操作列删除
        ids.push(record.id);
      }

      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          const { data } = await api.remove(ids);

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

    filterTreeNode (treeNode) {
      return treeNode.type;
    }
  }
};
</script>

<style scoped></style>
