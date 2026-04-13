import { createApp } from "./app.js";

const port = Number.parseInt(process.env.PORT ?? "4000", 10);
const server = createApp();

server.listen(port, () => {
  console.log(`MMDB server listening on http://localhost:${port}`);
});
