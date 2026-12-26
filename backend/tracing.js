// OTEL_EXPORTER_OTLP_ENDPOINT set ho tabhi tracing chalu hoti hai
if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
  const { NodeSDK } = require("@opentelemetry/sdk-node");
  const { getNodeAutoInstrumentations } = require("@opentelemetry/auto-instrumentations-node");
  new NodeSDK({ serviceName: "salon-api", instrumentations: [getNodeAutoInstrumentations()] }).start();
}
