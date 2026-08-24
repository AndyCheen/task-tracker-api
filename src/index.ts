import app = require('./app');

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Task tracker API listening on port ${PORT}`);
});
