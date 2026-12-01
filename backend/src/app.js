import express from 'express';
import cors from 'cors';
import endpoints from './routes/endpoints.js';
import indexRoutes from './routes/index.routes.js';

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', data: endpoints });
});
app.use('/api', indexRoutes);

// Ruta inexistente: 404 en el mismo formato que el resto de la API.
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    data: { message: `No existe la ruta ${req.method} ${req.originalUrl}` }
  });
});

export default app;
