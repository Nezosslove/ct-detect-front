import uploadAPI from '@/api/upload';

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
      this.getPreviewURL(record);
    },
    async getPreviewURL (record) {
      try {
        const { data } = await uploadAPI.getPreviewUrl({ attachmentId: record.id });
        const fileType = record.fileType.toLowerCase();

        if (data.code === 200) {
          const { url } = data.data;

          if (['pdf'].includes(fileType)) {
            this.previewPDFURL = '/static/plugin/pdfjs/web/viewer.html' + '?file=' + url;
          } else if (['png', 'jpeg', 'jpg', 'tiff', 'bmp', 'svg'].includes(fileType)) {
            this.previewImageURL = url;
          }
          this.downloadURL = url;
        }
      } catch (e) {}
    },
    doDownload () {
      window.open(this.downloadURL);
    }
  }
};
