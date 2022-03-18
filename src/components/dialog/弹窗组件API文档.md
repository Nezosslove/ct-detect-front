# 弹窗组件API文档

## 参数

| 参数         | 说明                 | 类型           | 可选值 | 默认值 |
| ------------ | -------------------- | -------------- | ------ | ------ |
| visible      | 弹窗是否显示         | boolean        | ——     | true   |
| width        | 弹窗的宽度           | string, number | ——     | '50%'  |
| height       | 弹窗的高度           | string, number | ——     | '50%'  |
| minWidth     | 弹窗的最小宽度       | number         | ——     |        |
| minHeight    | 弹窗的最小高度       | number         | ——     |        |
| maxWidth     | 弹窗的最大宽度       | number         | ——     |        |
| maxHeight    | 弹窗的最大高度       | number         | ——     |        |
| title        | 弹窗标题             | string         | ——     | ''     |
| resizable    | 是否可拉伸收缩       | boolean        | ——     | true   |
| draggable    | 是否可拖拽           | boolean        | ——     | true   |
| appendToBody | 是否挂载至body元素下 | boolean        | ——     | true   |
| showFooter   | 是否显示弹窗页脚     | boolean        | ——     | true   |



## slot插槽

| name   | 描述         |
| ------ | ------------ |
| —      | 默认插槽     |
| footer | 弹窗页脚插槽 |

