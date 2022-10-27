<template>
  <ProxyTable
    ref="proxyTable"
    :columns="columns"
    :dataSource="fetchData"
    row-key="id"
    :checkStrictly="false"
    :tree-props="{ children: 'children' }"
    @selection-change="onSelectionChange"
  >
    <!--  ProxyTable Header  -->
    <template v-slot:header>
      <el-input v-model="search" placeholder="搜索" @input="onSearch" />
    </template>
    <!--  useSlot  -->
    <template v-slot:actions="{ row }">
      <el-button type="text" @click="doAction(row, 1)">查 看</el-button>
      <el-button type="text" @click="doAction(row, 2)">编 辑</el-button>
      <el-button v-if="row.type === 1" type="text" @click="doAction(row, 3)">{{ row.status === 0 ? '激 活' : '冻 结' }}</el-button>
    </template>
  </ProxyTable>
</template>

<script>
import ProxyTable from '@/components/proxy-table';

/**
 * =================================================  使用须知  =======================================================
 * ProxyTable Attributes or Events or Methods
 * 请参考el-table https://element.eleme.cn/#/zh-CN/component/table 【Table Attributes or Events or Methods】
 * or element-ui/packages/table/src/table.js
 * 请通过ProxyTable组件实例方法getTableRef获取el-table Methods
 * ==================================================================================================================
 *
 * Table-column Attributes
 * 具体请参考el-table-column https://element.eleme.cn/#/zh-CN/component/table 【Table-column Attributes】
 * or element-ui/packages/table/src/table-column.js
 * ColumnProps = {
 *   label: String
 *   prop: String
 *   width: {}
 *   minWidth: {}
 *   ...etc
 * }
 * ==================================================================================================================
 *
 * Pagination Attributes
 * 具体请参考el-pagination https://element.eleme.cn/#/zh-CN/component/pagination
 * or element-ui/packages/pagination/src/pagination.js
 * PaginationProps = {
 *   currentPage: Number
 *   pageSize: Number
 *   total: Number
 *   ...etc
 * }
 * ==================================================================================================================
 *
 * ProxyTable Props 说明：
 * ------------------------------------------------------------------------------------------------------------------
 * | PropName    |    Type                                 |    Desc                                   |    Required
 * ------------------------------------------------------------------------------------------------------------------
 * | columns     |    Array<ColumnProps>                   |    数据列                                  |     ***
 * ------------------------------------------------------------------------------------------------------------------
 * | pagination  |    Object<PaginationProps>, Boolean     |    分页 如果不显示分页则设置为 false 即可       |
 * ------------------------------------------------------------------------------------------------------------------
 * | dataSource  |    Array, Function                      |    数据列                                  |     ***
 *    dataSource类型为Function时，
 *    (query, resolve) => {}
 *       query为内置查询参数， { currentPage?, pageSize?, sortOrder?, sortColumn? }
 *       resolve方法为ProxyTable组件对外数据接收通道 resolve({ data, total? })
 * ------------------------------------------------------------------------------------------------------------------
 * ==================================================================================================================
 */

function mockRequest () {
  function makeData () {
    let id = 0;
    let uid = Date.now();

    const deptNames = ['诚安公司', '诚泰公司', '诚信公司', '交正公司'];
    const subDeptNames = ['技术部', '工程部', '合约部'];
    const subDeptNames2 = ['张三', '王三'];

    return Array.from({ length: 4 }, (_, i) => {
      return {
        id: ++id,
        deptNames: deptNames[i],
        loginName: '--',
        status: uid % 2,
        type: 0,
        children: Array.from({ length: 3 }, (_, i) => {
          return {
            id: ++id,
            deptNames: subDeptNames[i],
            loginName: '--',
            status: uid % 2,
            type: 0,
            children: Array.from({ length: 2 }, (_, i) => {
              return {
                id: ++id,
                deptNames: subDeptNames2[i],
                loginName: 'ct_' + (++uid),
                status: uid % 2,
                type: 1
              };
            })
          };
        })
      };
    });
  }
  return new Promise((resolve) => {
    setTimeout(function () {
      resolve({
        data: {
          code: 200,
          data: makeData(),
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
          prop: 'deptNames',
          label: '部门',
          width: 180
        },
        {
          prop: 'loginName',
          label: '账号',
          width: 180
        },
        {
          prop: 'phone',
          label: '手机号'
        },
        {
          prop: 'status',
          label: '账号状态',
          /**
           * render渲染 https://v2.cn.vuejs.org/v2/guide/render-function.html
           */
          render (h, { row }) {
            return h('span', {
              class: `is--${row.status === '启用' ? 'on' : 'off'}`
            }, row.status);
          }
        },
        {
          prop: 'roleNames',
          label: '角色'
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
          width: 160,
          /**
           * 自定义插槽
           * type useSlot
           * Boolean => slotName = column.prop
           * String => 'slot:[slotName]'
           */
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
          /**
           * 将数据传给组件内部处理函数的方法：
           * 1.通过调用 resolve 方法 => resolve({ data, total? })
           * 2.直接返回数据 => return { data, total? }
           */
          resolve({ data: data.data, total: data.total });
        }
      } catch (e) {}
    },
    onSelectionChange () {
      //
    },
    onSearch () {
      this.init();
    },
    doAction (row, action) {
      // 激活/冻结
      if (action === 3) {
        row.status = row.status === 0 ? 1 : 0;
      }
    }
  }
};
</script>
