<script>
const CameraStatus = {
  2: 'camera_online',
  3: 'camera_offline'
};

export default {
  name: 'MonitoringPlanScene',
  props: {
    imageURL: String,
    editable: {
      type: Boolean,
      default: false
    },
    cameras: {
      type: Array,
      default: () => ([])
    }
  },
  data () {
    this.imageOriginSize = {
      width: 0,
      height: 0,
      ratio: 1,
      loaded: false
    };

    return {
      cameraElements: []
    };
  },
  watch: {
    imageURL: {
      handler (val) {
        this.getImageSize(val);
      },
      immediate: true
    },
    cameras (val) {
      this.initCameras(val);
    }
  },
  mounted () {
    window.addEventListener('resize', this.resize, false);
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.resize, false);
  },
  methods: {
    initCameras (cameras) {
      if (!this.imageOriginSize.loaded) {
        return;
      }

      this.cameraElements = cameras.map(item => {
        return this.setCameraSize(item, {
          x: item.x,
          y: item.y
        }, this.imageOriginSize);
      });
    },

    getImageSize (url) {
      this.imageOriginSize.loaded = false;

      if (!url) {
        return;
      }

      const image = new Image();

      image.src = url;

      image.onload = data => {
        const imgEl = data.path ? data.path[0] : data.target;

        if (imgEl.naturalWidth) {
          this.imageOriginSize = {
            width: imgEl.naturalWidth,
            height: imgEl.naturalHeight,
            ratio: imgEl.naturalWidth / imgEl.naturalHeight,
            loaded: true
          };
          this.initCameras(this.cameras);
          this.resize();
        }
      };
    },
    onDrag (data, evt) {
      if (!this.editable || !this.imageOriginSize.loaded) {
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
        this.cameraElements.splice(this.cameraElements.indexOf(data), 1);
        this.$emit('remove', data);
      }).catch((e) => {});
    },

    resize () {
      const image = this.$refs.image;

      if (!image) {
        return;
      }
      const rect = image.getBoundingClientRect();

      this.cameraElements.forEach(item => {
        this.adjustCamera(item, rect);
      });
    },

    onDragOver (evt) {
      evt.preventDefault();
      evt.stopPropagation();
    },

    onDrop (evt) {
      if (!this.editable || !this.imageOriginSize.loaded) {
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
        id: cameraInfo.id,
        name: cameraInfo.name,
        x: 0,
        y: 0,
        cameraIcon: CameraStatus[cameraInfo.status]
      };

      this.cameraElements.push(camera);

      this.setCameraSize(camera, {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
      }, rect);

      this.$emit('drop');
    }
  },

  render (h) {
    const { editable, imageURL } = this;
    const cameraRenderer = this.cameraElements.map(item => {
      return (
        <span
          key={item.id}
          class="camera-element"
          style={{
            transform: `translate(${item.x}px, ${item.y}px)`
          }}
        >
          <svg-icon size={40} icon-class={CameraStatus[item.status] || 'camera_default'} onMousedown={evt => this.onDrag(item, evt)}/>
          {editable && <i class="camera-element__remove el-icon-circle-close" title="删除" onClick={evt => this.remove(item, evt)}></i>}
          <span class="camera-element__title" title={item.name}>{item.name}</span>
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
        <img ref="image" src={imageURL} alt="平面图" draggable="false" />
      </div>
    );
  }
};
</script>

<style lang="scss" scoped>
.plan-scene {
  position: relative;
  width: 100%;
  box-shadow: 0 0 1px 1px #000000;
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
