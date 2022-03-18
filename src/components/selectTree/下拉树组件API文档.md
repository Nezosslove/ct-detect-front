# 下拉选择树组件API文档

## 参数

| 参数            | 说明                                                         | 类型          | 可选值         | 默认值     |
| --------------- | ------------------------------------------------------------ | ------------- | -------------- | ---------- |
| value/v-model   | 绑定值                                                       | string, array | ——             |            |
| chkStyle        | 勾选类型,默认**checkbox**,可选值：默认**checkbox**(多选)、**radio**(单选) | string        | checkbox/radio | 'checkbox' |
| linkCheck       | 是否联动选择,比如点击部门节点时,是否勾选下面的所有用户子节点, 默认不联动 | boolean       | ——             | false      |
| radioType       | **chkStyle**为**radio**时,**radio**的分组范围,默认**all**,可选值：默认**all**(在整棵树范围内当做一个分组)、**level**(在每一级节点范围内当做一个分组) | string        | all/level      | 'all'      |
| showFuzzySearch | 是否启用模糊搜索功能                                         | boolean       | ——             | true       |
| treeData        | 树节点数据                                                   | array         | ——             | []         |
| valueType       | 返回值的类型,默认为string (仅限chkStyle值为checkbox时有效),可选值：string(将会返回用**逗号拼接的已选节点的id**的字符串)、array(将会返回**已选节点的id数组**集合) | string        | string/array   | string     |



### Events

| name          | 描述                                                         | 参数                |
| ------------- | ------------------------------------------------------------ | ------------------- |
| changeOnCheck | 获取选中的节点集合(过滤出已选择的且**nocheck**属性值为**false**的节点) | **selectedNodeArr** |

