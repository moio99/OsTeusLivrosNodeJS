var detalhesAbertos = 0;        // Para amosar o botom que fecha todos os detalhes abertos

// public/js/estadisticas.js
function borrarContido(idDiv) {
  document.getElementById(idDiv).innerHTML = '';
}

async function getLivros() {
  const loadingElement = document.getElementById('carregando');

  try {
    loadingElement.style.display = 'block';
    document.getElementById('aEstadisticas').style.display = 'none';
    const response = await fetch(`/api/paginas/taboa/DadosLivros?idUsuario=${idUsuario}&tipo=${idTipo}&chave=${idChave}`);
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.success || !data.livros?.length) {
      console.error('Nom se atoparom livros:', error);
      return;
    }
    console.log(data.origemDados, 'origemDados elementos obtidos');
    renderTitulo(data.nomeFiltro, data.origemDados);

    const idiomas = [...new Set(data.livros.map(livro => livro.nomeIdioma))];
    const autores = [...new Set(data.livros.flatMap(livro => 
      livro.autores?.map(autor => autor.nome) || []
    ))];
    
    livros = data.livros;
    console.log(data.nomeFiltro, idTipo)
    renderCombo(idiomas, '#languageFilter', idTipo === '1' ? data.nomeFiltro : undefined);
    renderCombo(autores, '#authorComboFilter');
    renderTaboa(data.livros);
    applyFilters();     // Para que ordene o listado cos filtros marcados.
    amosarOcultarBotomDetalhesGeral();
  } catch (error) {
    console.error('Erro ao obter os livros:', error);
  } finally {
    loadingElement.style.display = 'none';
  }
}

function renderTitulo(nomeFiltro, origemDados) {
  const titulo = document.getElementById('titulo');
  switch (idTipo) {
    case '1':
      titulo.innerHTML = `<h3>Livros polo idioma ${nomeFiltro}</h3>`;
      break;
    case '2':
      titulo.innerHTML = `<h3>Livros polo género ${nomeFiltro}</h3>`;
      break;
    case '3':
      titulo.innerHTML = `<h3>Livros polo ano ${nomeFiltro}</h3>`;
      break;
    default:
      titulo.innerHTML = `<h1>Listado de Livros</h1>`;
      document.getElementById('aEstadisticas').style.display = 'block';
      document.getElementById('origemDados').innerText = origemDados;
      if (origemDados !== 'BD') {
        document.getElementById('origemDados').style.color = "red";
        document.getElementById('origemDados').style.fontSize = "large";
        document.getElementById('origemDados').style.fontWeight = "bold";
      }
      break;
  }
}

function renderCombo(data, idCombo, valorPorDefecto = undefined) {
  const combo = document.querySelector(idCombo);
  combo.innerHTML = '<option value="">Todos</option>';

  const elementosFiltrados = data.filter(elemento => 
    elemento !== null && elemento !== undefined && elemento.toString().trim() !== ''
  );
  const elementosOrdenados = [...elementosFiltrados].sort((a, b) => {
    const elementoA = a.toLowerCase();
    const elementoB = b.toLowerCase();
    return elementoA.localeCompare(elementoB);
  });

  elementosOrdenados.forEach(elemento => {
    const option = new Option(elemento, elemento);
    combo.appendChild(option);
  });

  // Selecciona a opçom por defecto
  if (valorPorDefecto !== undefined) {
    console.log('valorPorDefecto', valorPorDefecto)
    combo.value = valorPorDefecto;
  }
}

function renderTaboa(data) {
  const tbody = document.querySelector('tbody');
  tbody.innerHTML = '';

  data.forEach(livro => {
    const dataForma = new Date(livro.dataFimLeitura).toLocaleDateString();
    
    // Fila principal
    const mainRow = document.createElement('tr');
    mainRow.className = 'book-row';
    mainRow.idDoLivr = livro.id;
    mainRow.onclick = () => getDetalhesDoLivro(livro.id);
    
    mainRow.innerHTML = `
      <td id='titulo${livro.id}'>${livro.titulo}</td>
      <td>${livro.paginasLidas}</td>
      <td>${livro.Pontuacom}</td>
      <td class="coluna4">${dataForma}</td>
      <td class="coluna5">${livro.nomeIdioma}</td>
      <td class="coluna6">${livro.nomeAutor}</td>
    `;
    
    tbody.appendChild(mainRow);
    
    // Fila expandible con detalles
    const detailRow = document.createElement('tr');
    detailRow.id = `detalhesId${livro.id}`;
    detailRow.className = 'expanded-row';
                    
    tbody.appendChild(detailRow);
  });

  // Actualizar contador
  document.getElementById('sumario').innerHTML = `
    ${data.length} livro${data.length === 1 ? ' amosado' : 's amosados'} de ${livros.length}
  `;
}

function applyFilters() {
  const titleFilter = normalizeText(document.getElementById('titleFilter').value);
  const authorFilter = normalizeText(document.getElementById('authorFilter').value);
  const languageFilter = document.getElementById('languageFilter').value;
  const authorComboFilter = document.getElementById('authorComboFilter').value;
  const sortField = document.querySelector('input[name="sort"]:checked')?.value || 'titulo';
  const sortDirection = document.querySelector('input[name="sortDirection"]:checked')?.value || 'asc';
  const radioLidoValor = document.querySelector('input[name="lido"]:checked')?.value || 2;

  // Filtrar
  let filtered = livros.filter(livro => {
    const titleMatch = normalizeText(livro.titulo).includes(titleFilter);
    const authorMatch = normalizeText(livro.nomeAutor).includes(authorFilter);
    const languageMatch = languageFilter === '' || livro.nomeIdioma === languageFilter;
    const authorComboMatch = authorComboFilter === '' || livro.autores.some(autor => autor.nome === authorComboFilter);
    const lidos = radioLidoValor == 2 ? true : livro.lido == radioLidoValor;
    
    return titleMatch && authorMatch && languageMatch && authorComboMatch && lidos;
  });

  // Ordenar
  filtered.sort((a, b) => {
    let valA, valB;
    
    if (sortField === 'dataFimLeitura') {
      valA = new Date(a.dataFimLeitura).getTime();
      valB = new Date(b.dataFimLeitura).getTime();
    } else if (sortField === 'paginas') {
      valA = a.paginasLidas;
      valB = b.paginasLidas;
    } else if (sortField === 'Pontuacom') {
      valA = a.Pontuacom;
      valB = b.Pontuacom;
    } else {
      valA = a[sortField].toLowerCase();
      valB = b[sortField].toLowerCase();
    }
  
    return sortDirection === 'asc' ? 
      (valA > valB ? 1 : -1) : 
      (valA < valB ? 1 : -1);
    }
  );

  // Oculta o botom de fechar todos os detalhes abertos
  detalhesAbertos = 0;
  amosarOcultarBotomDetalhesGeral();

  // Actualizar taboa
  renderTaboa(filtered);
}

function normalizeText(text) {
  if (!text) return '';
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

async function getDetalhesDoLivro(idLivro) {
  const detalhesDiv = document.getElementById('detalhesId' + idLivro);
  const tituloTD = document.getElementById('titulo' + idLivro);
  if (detalhesDiv.innerHTML !== '') {
    borrarDetalhes(idLivro);
  }
  else {
    try {
      document.getElementById('carregando').style.display = 'block';

      const response = await fetch(`/api/Paginas/taboa/DetalhesDoLivro?idLivro=${idLivro}`)
        .finally(() => {
          document.getElementById('carregando').style.display = 'none';
        });                
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const htmlContent = await response.text();
      if (detalhesDiv) {
        detalhesAbertos++;
        tituloTD.classList.add('titulo-italic');
        detalhesDiv.innerHTML = htmlContent;
      } else {
        console.error('Nom se atopou o div com o id detalhesId' + idLivro); 
        alert('Nom se encontró el div com o id detalhesId' + idLivro);
      }
      
    } catch (error) {
      console.error('Erro ao obter os detalhes:', error);
      alert('Erro ao obter os detalhes do livro');
    }
    amosarOcultarBotomDetalhesGeral();
  }
}

function borrarDetalhes(idLivro) {      // Passo o id e nom o objeto porque também se chama dende o código devolto pola api
  const detalhesDiv = document.getElementById('detalhesId' + idLivro);
  const tituloTD = document.getElementById('titulo' + idLivro);
  tituloTD.classList.remove('titulo-italic');
  detalhesDiv.innerHTML = '';
  detalhesAbertos--;
  amosarOcultarBotomDetalhesGeral();
}

// Quando há descriçons abertas amosa o botom de ocultalas todas, quando nom há nengumha o oculta
function amosarOcultarBotomDetalhesGeral() {
  const amosar = detalhesAbertos > 0;
  document.getElementById('descriconsAbertas').style.visibility = amosar ? 'visible' : 'hidden';
}

function fecharDetalhes() {
  // Também poderia fazer que numeroDetalhesAbertos seja umha matriz e ir metendo os ids dos detalhes abertos
  // para logo recorela e fechar só os realmente abertos.

  const elementos = document.querySelectorAll('[id^="detalhesId"]');    // selector de css que procura qualquer elemento cujo atributo id comece polo texto exacto "detalhesId"
  // [...elementos]: Converte a lista de nodos (NodeList) que devolve querySelectorAll nunha matriz estándar de JavaScript.
  const listaIds = [...elementos].map(ele => ele.id.replace('detalhesId', ''));
  listaIds.forEach(id => {
    borrarDetalhes(id);
  });
  detalhesAbertos = 0;
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  getLivros();
});
