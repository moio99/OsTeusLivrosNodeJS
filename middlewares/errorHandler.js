const errorHandler = (error, request, response, next) => {

  console.error('errorHandler, nome do erro:', error.name)
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  } else if (error.name ===  'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid' })
  } else {
    console.error('Tipo de erro nom manejado')
    console.error('Mensagem do erro: ', error.message)
  }

  next(error)
}

export default {
  errorHandler
}