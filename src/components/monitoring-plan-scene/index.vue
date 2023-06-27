<script>
import UploadAPI from '@/api/upload';

const CameraStatus = {
  0: 'camera_offline',
  1: 'camera_online'
};

export default {
  name: 'MonitoringPlanScene',
  props: {
    sessionId: String,
    editable: {
      type: Boolean,
      default: false
    },
    defaultCameras: {
      type: Array,
      default: () => ([])
    }
  },
  data () {
    this.imageOriginInfo = {
      width: 0,
      height: 0,
      loaded: false
    };

    this.rendererCount = 1;

    return {
      planURL: '',
      localCameras: []
    };
  },
  watch: {
    sessionId: {
      handler (val) {
        this.getPlanURL(val);
      },
      immediate: true
    },
    defaultCameras (val) {
      this.rendererCount = 1;
      this.initDefaultCameras(val);
    }
  },
  mounted () {
    window.addEventListener('resize', this.resize, false);
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.resize, false);
  },
  methods: {
    initDefaultCameras (cameras) {
      if (!this.imageOriginInfo.loaded) {
        return;
      }

      this.$nextTick(() => {
        const { imageOriginInfo } = this;
        const rect = this.$refs.image.getBoundingClientRect();

        this.localCameras = cameras.map(item => {
          const ratioX = item.x / imageOriginInfo.width;
          const ratioY = item.y / imageOriginInfo.height;

          return {
            ...item,
            ratioX,
            ratioY,
            x: ratioX * rect.width,
            y: ratioY * rect.height
          };
        });
      });
    },

    getPlanURL (sessionId) {
      sessionId && UploadAPI.findBySessionId({ sessionId }).then(({ data }) => {
        if (data.code === 200) {
          const item = (data.data || [])[0];

          if (item) {
            UploadAPI.getPreviewUrl({ attachmentId: item.id }).then(({ data }) => {
              if (data.code === this.$constant.responseCode.OK) {
                this.planURL = data.data.url;
                this.getImageSize(this.planURL);
              }
            }).finally(() => {
              if (!this.planURL) {
                this.$message.info('平面图不存在');
              }
            });
          }
        }
      });
    },

    getImageSize (url) {
      this.imageOriginInfo.loaded = false;

      if (!url) {
        return;
      }

      const image = new Image();

      image.src = url;

      image.onload = data => {
        const imgEl = data.path ? data.path[0] : data.target;

        if (imgEl.naturalWidth) {
          this.imageOriginInfo = {
            width: imgEl.naturalWidth,
            height: imgEl.naturalHeight,
            loaded: true
          };
          this.initDefaultCameras(this.defaultCameras);
          this.resize();
        }
      };
    },

    onDrag (data, evt) {
      if (!this.editable || !this.imageOriginInfo.loaded) {
        return;
      }

      const body = document.body;
      const rect = this.$refs.image.getBoundingClientRect();
      const startX = evt.clientX;
      const startY = evt.clientY;
      const oldX = data.x;
      const oldY = data.y;
      let flag = true;

      const mousemove = evt => {
        requestAnimationFrame(() => {
          if (flag) {
            this.setCameraSize(data, {
              x: oldX + (evt.clientX - startX),
              y: oldY + (evt.clientY - startY)
            }, rect);
          }
        });
        evt.preventDefault();
      };
      const mouseup = () => {
        body.removeEventListener('mousemove', mousemove, false);
        body.removeEventListener('mouseup', mouseup, false);
        flag = false;

        this.$emit('move', {
          ...data,
          x: data.ratioX * this.imageOriginInfo.width,
          y: data.ratioY * this.imageOriginInfo.height
        });
      };

      body.addEventListener('mousemove', mousemove, false);
      body.addEventListener('mouseup', mouseup, false);
      evt.preventDefault();
    },

    adjustCamera (camera, rect) {
      camera.x = (camera.ratioX || 0) * rect.width;
      camera.y = (camera.ratioY || 0) * rect.height;
    },

    setCameraSize (camera, { x, y }, { width, height }) {
      if (x < 30) {
        x = 30;
      }

      if (x + 70 > width) {
        x = width - 70;
      }

      if (y < 0) {
        y = 0;
      }

      if (y + 80 > height) {
        y = height - 80;
      }

      camera.x = x;
      camera.y = y;
      camera.ratioX = x / width;
      camera.ratioY = y / height;

      return camera;
    },

    remove (data, evt) {
      evt.stopPropagation();

      this.$confirm('确定删除该监控?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.localCameras.splice(this.localCameras.indexOf(data), 1);
        this.$emit('remove', data);
      }).catch((e) => {});
    },

    resize () {
      const image = this.$refs.image;

      if (!this.imageOriginInfo.loaded || !image) {
        return;
      }
      const rect = image.getBoundingClientRect();

      this.localCameras.forEach(item => {
        this.adjustCamera(item, rect);
      });
    },

    onDragOver (evt) {
      evt.preventDefault();
      evt.stopPropagation();
    },

    onDrop (evt) {
      if (!this.editable || !this.imageOriginInfo.loaded) {
        return;
      }

      evt.stopPropagation();

      const cameraInfo = JSON.parse(evt.dataTransfer.getData('camera-info'));
      const image = this.$refs.image;

      if (!image) {
        return;
      }

      const rect = image.getBoundingClientRect();
      const camera = {
        ...cameraInfo,
        x: 0,
        y: 0,
        cameraIcon: CameraStatus[cameraInfo.status]
      };

      this.localCameras.push(camera);

      this.setCameraSize(camera, {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
      }, rect);

      this.$emit('drop', {
        ...cameraInfo,
        x: camera.ratioX * this.imageOriginInfo.width,
        y: camera.ratioY * this.imageOriginInfo.height
      });
    },

    onClick (evt, item) {
      this.$emit('camera-click', evt, item);
    }
  },

  render (h) {
    const { editable, planURL } = this;
    const cameraRenderer = this.localCameras.map(item => {
      return (
        <span
          key={item.id}
          class="camera-element"
          style={{
            transform: `translate(${item.x}px, ${item.y}px)`
          }}
          onClick={evt => this.onClick(evt, item)}
        >
          <svg-icon size={40} icon-class={editable ? 'camera_default' : CameraStatus[item.isOnline] || 'camera_default'} onMousedown={evt => this.onDrag(item, evt)}/>
          {editable && <i class="camera-element__remove el-icon-circle-close" title="删除" onClick={evt => this.remove(item, evt)}></i>}
          <span class="camera-element__title" title={`${item.videoRecorderManagerName} ${item.channelName}`}>
            {item.videoRecorderManagerName} <br/>
            {item.channelName}
          </span>
        </span>
      );
    });

    return (
      <div
        class="plan-scene"
        onDragover={this.onDragOver}
        onDrop={this.onDrop}
      >
        <div class="plan-scene__cameras">{cameraRenderer}</div>
        {planURL && <img ref="image" src={planURL} alt="平面图" draggable="false" />}
      </div>
    );
  }
};
</script>

<style lang="scss" scoped>
.plan-scene {
  position: relative;
  width: 100%;
  min-width: 600px;
  overflow: hidden;

  &__cameras {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 10;
  }

  img {
    display: block;
    border: 0;
    width: 100%;
    background-color: hsl(0, 0%, 90%);
    user-select: none;
    pointer-events: none;
  }

  .camera-element {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 40px;
    height: 40px;

    .svg-icon {
      cursor: pointer;
    }

    &__remove {
      position: absolute;
      top: -4px;
      right: -10px;
      font-size: 14px;
      color: red;
      z-index: 2;
      cursor: pointer;
    }

    &__title {
      display: block;
      position: absolute;
      top: 100%;
      left: 0;
      width: 100px;
      line-height: 1.4;
      font-size: 12px;
      text-align: center;
      display: -webkit-box;
      overflow: hidden;
      text-overflow: ellipsis;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      border: 1px solid #000;
      background-color: #fff;
      margin-top: 4px;
      margin-left: -30px;
      border-radius: 4px;
      box-sizing: border-box;
      user-select: none;
    }
  }
}
</style>
