# 分片上传组件API文档

## 参数

| 参数            | 说明                                                         | 类型    | 可选值 | 默认值     |
| --------------- | ------------------------------------------------------------ | ------- | ------ | ---------- |
| value / v-model | 绑定的sessionId                                              | string  | ——     | ''         |
| bucket          | 后台minio文件服务器存储的桶名                                | string  | ——     | 注释1      |
| multiple        | 是否开启多文件上传（如果是单文件上传下将会覆盖原来上传的文件） | boolean | ——     | true       |
| listShow        | 以列表形式展示上传的文件(默认为卡片形式)                     | boolean | ——     | false      |
| accept          | 上传文件的格式限制，多个以英文逗号隔开(.jpg,.png)            | string  | ——     | *&nbsp;. * |
| sizeLimit       | 限制上传文件的大小 必须以数字开头,以GiB MiB KiB结尾          | string  | ——     | none       |
| numberLimit     | 上传文件的数量限制                                           | number  | ——     | 0          |
| needToConfirm   | 是否需要确认,默认为true,表明上传的文件需要经过业务层保存确认后才会生效，如果为false，则不需要确认直接生效 | boolean | ——     | true       |

注：

1.每个项目开发时，都应该在minio中建立一个专属的桶名用于存放项目上唇的附件，如项目管理系统**ct-project**，则默认桶名应设置为**project**，也可以询问后台开发人员，由他们建立好默认桶名后，在上传组件参数项中设置新的默认桶名。

## 方法

| 方法名            | 说明                                             | 参数 |
| ----------------- | ------------------------------------------------ | ---- |
| getFileListLength | 获取上传文件的数量                               | ——   |
| handleConfirm     | 向后台发起请求删除之前删除的附件或保存新增的文件 | ——   |

## 回调事件

| 事件名称            | 说明                                                         | 回调参数 |
| ------------------- | ------------------------------------------------------------ | -------- |
| item-upload-success | 文件上传成功后的回调，返回文件的基础信息(包括后台对应的id)   | fileItem |
| item-removed        | 文件删除后的回调，返回被删除文件的attachmentId，在配置了**needToComfirm**属性为true时，附件的删除并不是直接删除，而是记录删除的attachmentId，当用户点击了业务层的保存或其他操作后调用**remove()**方法进行删除。 |          |

## 回调参数属性

### fileItem

| 属性                 | 描述                                     |
| -------------------- | ---------------------------------------- |
| id                   | 上传成功后的附件id(存于后台数据库中)     |
| uniqueId             | 前端上传的唯一id(用于标识前端的文件上传) |
| fileName             | 原始文件名                               |
| serverFilename       | 上传成功后的文件服务器中的文件名         |
| fileSize             | 文件大小                                 |
| fileType             | 文件类型                                 |
| identifier           | 文件md5值                                |
| file                 | 文件htmlFile                             |
| status               | 文件上传状态                             |
| chunks               | 分块列表                                 |
| uploadSpeed          | 上传速度                                 |
| speedUnit            | 上传速度单位                             |
| uploadedChunks       | 已上传的分块数                           |
| uploadedChunkNumbers | 已上传的分片索引列表                     |
| computedMd5Result    | 计算文件md5的结果1.计算中;2.计算完毕     |
| calcMd5Progress      | 文件md5的计算进度                        |
| uploadedProgress     | 文件的上传进度                           |
| showPause            | 是否显示暂停按钮                         |
| hasUploaded          | 是否从后台查询的数据，此处为false        |

