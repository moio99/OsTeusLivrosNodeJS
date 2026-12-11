const errorHandler = (error, request, response, next) => {

  console.error('errorHandler, nome do erro:', error.name);

  // Erros específicos conhecidos
  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' });
  } 
  
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message });
  } 
  
  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid' });
  }

  console.error('Tipo de erro nom manejado')
  console.error('Mensagem do erro: ', error.message)

  // Qualquer outro erro (personalizados con statusCode ou faios inesperados)
  const statusCode = error.statusCode || 500

  if (statusCode === 500) {
    console.error(error.stack) // Escrevo a traza completa
    return response.status(500).json({ error: 'Internal server error' });
  }

  // Erros personalizados com statusCode proprio (ej: 403, 404, 409...)
  return response.status(statusCode).json({ error: error.message });

  // next(error); já nom vai isto porque a gestom do erro remata aquí.
}

export default {
  errorHandler
}