Component({
  properties: {
    groups: {
      type: Array,
      value: []
    }
  },
  methods: {
    onTagTap(e) {
      const { key, text } = e.currentTarget.dataset;
      this.triggerEvent('tagtap', { key, text });
    }
  }
});
