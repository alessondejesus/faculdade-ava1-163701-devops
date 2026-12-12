import express from "express";
import type {NextFunction, Request, Response} from "express";
import {log} from "./logger";
import {metricsHandler, metricsMiddleware} from "./metrics";

type Product = {
  id: number;
  name: string;
  price: number;
};

const app = express();
app.use(express.json());
app.use(metricsMiddleware);

const products: Product[] = [];

app.get("/metrics", metricsHandler);

app.get("/products", (_, res) => {
  res.json(products);
});

app.post("/products", (req, res) => {
  const {name, price} = req.body;

  const lastId = products.length > 0 ? products[products.length - 1].id : 0;

  const product: Product = {
    id: lastId + 1,
    name,
    price,
  };

  products.push(product);
  res.status(201).json(product);
});

app.put("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({message: "Produto não encontrado"});
  }

  product.name = req.body.name;
  product.price = req.body.price;

  res.json(product);
});

app.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({message: "Produto não encontrado"});
  }

  products.splice(index, 1);
  res.status(204).send();
});

app.get("/throw-exception", () => {
  throw new Error("Exceção de teste lançada em /throw-exception");
});

app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  log({
    level: "ERROR",
    action: `${req.method} ${req.path}`,
    error_code: "INTERNAL_ERROR",
    message: err.message,
    stack: err.stack,
  });

  res.status(500).json({message: "Erro interno"});
});

if (process.env.NODE_ENV !== "test") {
  app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
  });
}

export default app;
