import app from "./src/app";

// Local development only: start the server on a port
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`BazaarHub API running on http://localhost:${port}`);
});
