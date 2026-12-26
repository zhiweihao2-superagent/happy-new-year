/* GitHub Pages only. The mini tool uses xhs.miniTool storage. */
window.previewStore = {
  read() {
    try {
      return localStorage.getItem("newyear-v3");
    } catch (e) {
      return null;
    }
  },
  write(data) {
    try {
      localStorage.setItem("newyear-v3", data);
    } catch (e) {
      return false;
    }
    return true;
  },
};
