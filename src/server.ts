import { app } from "./app";

app.listen({ port: 3333 }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
