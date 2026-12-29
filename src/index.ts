import "dotenv/config";
import express from "express";
import swaggerUi from "swagger-ui-express";
import seedAdmin from "./infrastructure/database/seedAdmin";
import { openApiDocument, swaggerOptions } from "./routes/docs/swaggerDocs";
import { cors } from "./routes/middlewares/cors";
import v1Router from "./routes/v1/v1Router";

const app = express();
const port = process?.env?.["PORT"] || 5173;

app.use(cors);

app.get("/", (_, response) => {
  response.json({ message: "ok" });
});

app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, swaggerOptions),
);

app.use(express.json());
app.use("/v1", v1Router);

async function startServer() {
  const createdAdmin = await seedAdmin();
  if (createdAdmin) {
    console.log(`Initial administrator "${createdAdmin.login}" created.`);
  }

  app.listen(port, () => {
    console.log(`Running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
