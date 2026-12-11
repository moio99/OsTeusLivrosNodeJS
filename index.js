/* de commonJS (com require) o passo a ESModules (com imports)
*/
import express from "express";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import variosMiddleware from './middlewares/variosMiddleware.js';
import errorHandler from './middlewares/errorHandler.js';
import usuariosRouter from "./routes/angular/usuarios.js";
import estadisticasRouter from "./routes/angular/estadisticas.js";
import graficosRouter from "./routes/angular/graficos.js";
import livrosRouter from "./routes/angular/livros.js";
import autoresRouter from "./routes/angular/autores.js";
import editoriaisRouter from "./routes/angular/editoriais.js";
import generosRouter from "./routes/angular/generos.js";
import bibliotecasRouter from "./routes/angular/bibliotecas.js";
import coleconsRouter from "./routes/angular/colecons.js";
import outrosRouter from "./routes/angular/outros.js";
import relecturasRouter from "./routes/angular/relecturas.js";
import estilosLiterariosRouter from "./routes/angular/estilosLiterarios.js";
import paginasRouter from "./routes/paginasHTML/routerHtml.js";
import construconsBD from "./routes/construconsBD.js";
import corsMiddleware from "./middlewares/cors.js"
import swaggerUi from 'swagger-ui-express';
import configuracomOpenApi from "./utils/openapi.js"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
dotenv.config(); // para usar o .env
const port = 5002;

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Para que Express entenda a petiçom de login do Swagger
/* app.use(
  express.urlencoded({
    extended: true,
  })
); */
app.use(express.static('public'));    // para poder carregar no html o estadisticas.js
// __dirname  variavel global especial em Node.js que contem a rota absoluta do directorio onde se atopa o arquivo atual
app.use(express.static(path.join(__dirname, 'public')));

app.use(corsMiddleware());
// antes do de enriba ussa isto:  app.use(cors({
//   origin: function (origin, callback) {

if (process.env.NODE_ENTORNO === 'local') {
  const { swaggerDocs, uiOptions }= configuracomOpenApi.setConfiguracom(port);

  // Ruta para servir a especificación en JSON puro
  app.get('/api-docs.json', (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerDocs);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs, uiOptions));

  console.log(`📝 Documentación de OpenAPI / Swagger disponhivel em http://localhost:${port}/api-docs/`);
}

app.use(variosMiddleware.requestLogger);
app.use('/api/Usuarios', usuariosRouter);
app.use("/api/Estadisticas", variosMiddleware.controlUsuario, estadisticasRouter);
app.use("/api/Graficos", variosMiddleware.controlUsuario, graficosRouter);
app.use("/api/Livros", variosMiddleware.controlUsuario, livrosRouter);
app.use("/api/Autores", variosMiddleware.controlUsuario, autoresRouter);
app.use("/api/Editoriais", variosMiddleware.controlUsuario, editoriaisRouter);
app.use("/api/Generos", variosMiddleware.controlUsuario, generosRouter);
app.use("/api/Bibliotecas", variosMiddleware.controlUsuario, bibliotecasRouter);
app.use("/api/Colecons", variosMiddleware.controlUsuario, coleconsRouter);
app.use("/api/Outros", variosMiddleware.controlUsuario, outrosRouter);
app.use("/api/Relecturas", variosMiddleware.controlUsuario, relecturasRouter);
app.use("/api/EstilosLiterarios", variosMiddleware.controlUsuario, estilosLiterariosRouter);
app.use("/api/paginas", paginasRouter);
app.use("/api/ConstruconsBD", construconsBD);
app.use(variosMiddleware.unknownEndpoint);  // debe ir despois das rotas válidas
app.use(errorHandler.errorHandler);         // manejador de erros sempre ao final

/* Error handler middleware */
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.error(err.message, err.stack);
  res.status(statusCode).json({ message: err.message });

  return;
});

app.listen(port, () => {
  console.log(`🐣🤖 Podes chamar à API na direiçom http://localhost:${port}`);
});