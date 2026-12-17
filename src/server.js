import { config } from './common/config.js';
import { app } from './app.js';

app.listen(config.port, () => {
  console.log(`DeCA API escuchando en el puerto ${config.port}`);
});
