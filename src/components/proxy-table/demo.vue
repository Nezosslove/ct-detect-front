<template>
  <ProxyTable
    ref="proxyTable"
    :columns="columns"
    :dataSource="fetchData"
    @selection-change="onSelectionChange"
  >
    <template v-slot:header>
      <el-input v-model="search" placeholder="搜索" @input="onSearch" />
    </template>
    <template v-slot:actions="{ row }">
      <el-button type="text" @click="onShow(row)">查 看</el-button>
      <el-button type="text" @click="onModify(row)">编 辑</el-button>
    </template>
  </ProxyTable>
</template>

<script>
import ProxyTable from '@/components/proxy-table';

function mockRequest (params) {
  return new Promise((resolve) => {
    setTimeout(function () {
      resolve({
        data: {
          code: 200,
          data: {
            list: []
          },
          total: 0
        }
      });
    }, 1000);
  });
}

export default {
  name: 'demo',
  components: {
    ProxyTable
  },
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
          prop: 'username',
          label: '姓名'
        },
        {
          prop: 'loginName',
          label: '账号'
        },
        {
          prop: 'phone',
          label: '手机号'
        },
        {
          prop: 'status',
          label: '账号状态',
          render (h, { row }) {
            return h('span', {
              class: `is--${row.status === '启用' ? 'on' : 'off'}`
            }, row.status);
          }
        },
        {
          prop: 'deptNames',
          label: '所属机构'
        },
        {
          prop: 'roleNames',
          label: '所属角色'
        },
        {
          prop: 'createBy',
          label: '创建人'
        },
        {
          prop: 'createDate',
          label: '创建时间',
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人'
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          sortable: true
        },
        {
          prop: 'actions',
          label: '操作',
          fixed: 'right',
          align: 'right',
          useSlot: true
        }
      ]),
      search: ''
    };
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum,
        pageSize,
        sortColumn: sort,
        sortOrder: direction
      } = query;

      try {
        const { data } = await mockRequest({
          pageNum,
          pageSize,
          sort,
          direction,
          search: this.search
        });

        if (data.code === 200) {
          const { list } = data.data;

          /**
           * 将数据传给组件内部处理函数的方法：
           * 1.通过调用 resolve 方法 => resolve({ data, total? })
           * 2.直接返回数据 => return { data, total? }
           */
          resolve({ data: Object.freeze(list), total: data.total });
        }
      } catch (e) {}
    },
    onSelectionChange () {
      //
    },
    onSearch () {
      this.init();
    },
    onShow () {
      //
    },
    onModify () {
      //
    }
  }
};
</script>
