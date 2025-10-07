import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.status(200).send("Dev ops wworking");
});

export default app;
