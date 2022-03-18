export const uploadStatus = { // 上传状态
  calcMd5: '计算md5-',
  wait: '等待上传',
  pause: '暂停',
  uploading: '上传中...',
  success: '上传成功',
  damage: '上传失败' // 通常是由于分片md5校验失败的问题导致文件损坏因而导致文件上传失败
};
export const requestCode = { // 上传状态码
  upload_faild: 600, // 上传失败
  upload_merge: 601, // 文件合并
  rapid_upload: 602, // 秒传
  chunk_upload_success: 603, // 分片上传成功
  chunk_damage: 604 // 分片损坏
};
