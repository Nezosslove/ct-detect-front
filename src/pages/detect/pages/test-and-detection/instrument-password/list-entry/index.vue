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
          <div class="t-layout" style="gap: 10px">
            <div class="t-layout--auto">
              <Authorized include="add" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.ADD" @click="(action) => handleActions(action, {})" />
              </Authorized>
              <Authorized include="remove" :canIAccess="actionButtons">
                <ProxyButton :code="$ActionTypes.REMOVE" :disabled="disabledRemoveButton" @click="(action) => handleActions(action, null)" />
              </Authorized>
            </div>
            <el-form
              ref="search"
              :model="searchForm"
              size="small"
              inline
            >
              <el-form-item class="mb--0" prop="instrumentCode">
                <el-input v-model="searchForm.code" placeholder="设备编号" />
              </el-form-item>
              <el-form-item class="mb--0" prop="deptName">
                <el-input v-model="searchForm.deptName" placeholder="所属机构" />
              </el-form-item>
              <el-form-item class="mb--0">
                <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
              </el-form-item>
            </el-form>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <Authorized include="show" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
          </Authorized>
          <Authorized include="edit" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
          </Authorized>
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import InstrumentPasswordAPI from '@/api/test-and-detection/instrument-passwaord';

import { transformArrayToMap } from '@/common/js/shared';

export default {
  name: 'index',
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection'
        },
        {
          type: 'index',
          label: '序号'
        },
        {
          prop: 'code',
          label: '设备编号'
        },
        {
          prop: 'name',
          label: '设备名称'
        },
        {
          prop: 'brandModel',
          label: 'cron表达式'
        },
        {
          prop: 'deptName',
          label: '所属机构'
        },
        {
          prop: 'passwordNumber',
          label: '密码数量'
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
          width: 200,
          align: 'right',
          useSlot: true
        }
      ]),
      selection: [],
      disabledRemoveButton: true,
      actionButtons: [],

      searchForm: {
        code: '',
        deptName: ''
      }
    };
  },
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    init (params) {
      if (this.isUpdate && !params) {
        params = { currentPage: 1 };
      }
      this.isUpdate = false;
      this.$refs.proxyTable.fetch(params);
    },

    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn,
        sortOrder
      } = query;
      try {
        const { data } = await InstrumentPasswordAPI.listJson({
          pageNum,
          pageSize,
          sort: sortColumn || 'createTime',
          direction: sortOrder || 'DESC',
          ...this.searchForm
        });
        if (data.code === 200) {
          const { operateBtn, statusList, beanNameList, tableList } = data.data;
          const statusMap = transformArrayToMap(statusList, v => v.displayValue, v => v.displayName);
          const beanNameMap = transformArrayToMap(beanNameList, v => v.displayValue, v => v.displayName);

          this.actionButtons = Object.freeze(operateBtn);

          tableList.forEach(row => {
            row._status = statusMap[row.status];
            row._beanName = beanNameMap[row.beanName];
          });
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },

    handleActions (action, record) {
      this.isUpdate = action === 'add';

      switch (action) {
        case 'remove':
          this.remove();
          break;
        default:
          this.$emit('dispatch', { action, record });
      }
    },

    onSelectionChange (data) {
      this.selection = data;
      this.disabledRemoveButton = data.length === 0;
    },

    remove () {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const ids = this.selection.map(v => v.jobId).join(',');
        const { data } = await InstrumentPasswordAPI.remove({ ids });

        if (data.code === 201) {
          this.$message.success('删除成功!');
          this.isUpdate = true;
          this.init();
          this.selection = [];
        }
      }).catch((e) => {
        console.error(e);
      });
    }
  }
};
</script>

<style scoped></style>
