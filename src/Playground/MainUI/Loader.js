export const Loader = {
  getElement() {
    let el = document.querySelector(".loader");
    if (!el) {
      el = document.createElement("div");
      el.className = "loader";
      document.body.prepend(el);
    }
    return el;
  },

  setStatus(message) {
    const el = this.getElement();
    delete el.dataset.error;
    el.dataset.status = String(message);
  },

  showError(error) {
    const el = this.getElement();
    const message = error instanceof Error ? error.message : String(error);
    el.classList.remove("is-hidden");
    el.dataset.error = "true";
    el.dataset.status = `Startup failed: ${message}`;
  },

  hide() {
    const el = document.querySelector(".loader");
    if (!el) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let finished = false;
      const cleanup = () => {
        if (finished) {
          return;
        }
        finished = true;
        el.remove();
        resolve();
      };

      el.addEventListener("transitionend", cleanup, { once: true });
      requestAnimationFrame(() => {
        el.classList.add("is-hidden");
      });
      setTimeout(cleanup, 260);
    });
  }
};
