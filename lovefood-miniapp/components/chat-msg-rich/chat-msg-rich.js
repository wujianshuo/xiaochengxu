Component({
  properties: {
    message: {
      type: Object,
      value: {}
    },
    showActions: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    onCardTap(e) {
      const { type, id } = e.currentTarget.dataset;
      if (type === 'food') {
        wx.navigateTo({ url: '/pages/food/detail/detail?id=' + id });
      } else if (type === 'tea') {
        wx.navigateTo({ url: '/pages/milktea/detail/detail?id=' + id });
      }
    },
    onLike() {
      this.triggerEvent('like', { id: this.properties.message.id });
    },
    onDislike() {
      this.triggerEvent('dislike', { id: this.properties.message.id });
    },
    onWishlist() {
      this.triggerEvent('wishlist', { id: this.properties.message.id, cards: this.properties.message.cards });
    }
  }
});
