// public/js/estadisticas.js
function borrarContido(tipo, idDiv) {
  console.log(tipo)
  const tituloTD = document.getElementById('titulo' + tipo);
  tituloTD.classList.remove('titulo-italic');
  document.getElementById(idDiv).innerHTML = '';
}

async function getEstadisticas(tipo, idDiv) {
  const divCarregarDados = document.getElementById(idDiv);
  const tituloTD = document.getElementById('titulo' + tipo);
  if (divCarregarDados.innerHTML !== '') {
    borrarContido(tipo, idDiv);
  }
  else {
    try {
      document.getElementById('carregando').style.display = 'block';
      const response = await fetch(`/api/paginas/estadisticas/DadosEstadisticas?idUsuario=${idUsuario}&tipo=${tipo}&idDiv=${idDiv}`)
        .finally(() => {
          document.getElementById('carregando').style.display = 'none';
        });                
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      if (divCarregarDados) {
        tituloTD.classList.add('titulo-italic');
        divCarregarDados.innerHTML = await response.text();
      } else {
        console.error('Nom se atopou o div com o id detalhesId' + idLivro); 
        alert('Nom se encontró el div com o id detalhesId' + idLivro);
      }
      
    } catch (error) {
      console.error('Erro ao obter os detalhes:', error);
      alert('Erro ao obter os detalhes do livro');
    }
  }
}
                        
// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  getEstadisticas('1', 'livrosPorIdioma');
});