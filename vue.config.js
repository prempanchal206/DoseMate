module.exports = {
  pages: {
    index: {
      entry: "src/main.js",
      title: "DoseMate",
    },
  },

  chainWebpack: (config) => {
    config.module
      .rule("vue")
      .use("vue-loader")
      .loader("vue-loader")
      .tap((options) => {
        options.compilerOptions = {
          isCustomElement: (tag) => tag === "emoji-picker",
        };
        return options;
      });
  },
};
