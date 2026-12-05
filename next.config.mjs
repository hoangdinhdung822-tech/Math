export default {
  reactStrictMode: true,
  serverExternalPackages: ["nerdamer", "mathjs"],
  outputFileTracingExcludes: {
    "*": ["./node_modules/nerdamer/**/*"],
  },
  outputFileTracingIncludes: {
    "/api/ai-tutor": ["./node_modules/nerdamer/dist/bundle.js", "./node_modules/nerdamer/package.json"],
  },
};


