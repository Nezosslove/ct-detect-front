import uploadApi from '@/api/upload';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      showPreview: true,
      previewPDFURL: '',
      previewImageURL: '',
      downloadURL: ''
    };
  },
  created () {
    this.previewPDFURL = '';
    this.previewImageURL = '';
    this.downloadURL = '';
    this.init(this.params);
  },
  methods: {
    init ({ record } = {}) {
      this.getPreviewURL(record.sessionId);
    },
    async getPreviewURL (sessionId) {
      try {
        const { data: d } = await uploadApi.findBySessionId({ sessionId });

        if (d.code === 200) {
          const [file] = d.data;
          const attachmentId = file.id;

          const { data } = await uploadApi.getPreviewUrl({ attachmentId });

          if (data.code === 200) {
            const { url } = data.data;

            if (['pdf'].includes(file.fileType.toLowerCase())) {
              this.previewPDFURL = '/static/plugin/pdfjs/web/viewer.html' + '?file=' + url;
            } else if (['png', 'jpeg', 'jpg', 'tiff', 'bmp', 'svg'].includes(file.fileType.toLowerCase())) {
              this.previewImageURL = url;
            }
            this.downloadURL = url;
          }
        }
      } catch (e) {}
    },
    doDownload () {
      window.open(this.downloadURL);
    }
  }
};
