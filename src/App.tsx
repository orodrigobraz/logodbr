import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import LogoGame from './components/LogoGame';
import { Logo, LogosData } from './types/Logo';
import './App.css';

const LogoPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [logos, setLogos] = useState<Logo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);

  useEffect(() => {
    const loadLogos = async () => {
      try {
        const response = await fetch(process.env.PUBLIC_URL + '/logos.json');
        if (!response.ok) {
          throw new Error('Erro ao carregar logomarcas');
        }
        const data: LogosData = await response.json();
        setLogos(data.logomarcas);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro desconhecido');
        setLoading(false);
      }
    };

    loadLogos();
  }, []);

  const handleNext = () => {
    if (isNavigating) return; // Evitar duplo clique
    
    if (id) {
      setIsNavigating(true);
      const currentId = parseInt(id);
      const currentIndex = logos.findIndex(l => l.marca_id === currentId);
      if (currentIndex < logos.length - 1) {
        const nextLogo = logos[currentIndex + 1];
        navigate(`/${nextLogo.marca_id}`);
      }
      setTimeout(() => setIsNavigating(false), 300);
    }
  };

  const handlePrevious = () => {
    if (isNavigating) return; // Evitar duplo clique
    
    if (id) {
      setIsNavigating(true);
      const currentId = parseInt(id);
      const currentIndex = logos.findIndex(l => l.marca_id === currentId);
      if (currentIndex > 0) {
        const prevLogo = logos[currentIndex - 1];
        navigate(`/${prevLogo.marca_id}`);
      }
      setTimeout(() => setIsNavigating(false), 300);
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <h2>Carregando logomarcas...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">
          <h2>Erro: {error}</h2>
          <p>Verifique se o arquivo logos.json está na pasta public.</p>
        </div>
      </div>
    );
  }

  if (logos.length === 0) {
    return (
      <div className="app">
        <div className="no-movies">
          <h2>Nenhuma logomarca encontrada</h2>
          <p>Adicione logomarcas ao arquivo logos.json</p>
        </div>
      </div>
    );
  }

  // Verificar se o ID é válido (número) ou se deve redirecionar
  const isValidId = id && !isNaN(parseInt(id));
  
  // Em desenvolvimento, se o ID for "logodbr", tratar como se não houvesse ID
  const shouldRedirect = !id || !isValidId || (process.env.NODE_ENV !== 'production' && id === 'logodbr');
  
  // Redirecionar para o último logo se não houver ID válido na URL
  if (shouldRedirect && logos.length > 0) {
    const lastLogo = logos[logos.length - 1];
    navigate(`/${lastLogo.marca_id}`, { replace: true });
    return null;
  }

  const currentLogo = logos.find(l => l.marca_id === parseInt(id || '0'));
  
  if (!currentLogo && isValidId) {
    return (
      <div className="app">
        <div className="error">
          <h2>Logomarca não encontrada</h2>
          <p>A logomarca com ID {id} não existe.</p>
        </div>
      </div>
    );
  }

  const currentIndex = logos.findIndex(l => l.marca_id === parseInt(id || '0'));

  const goToLastLogo = () => {
    const lastLogo = logos[logos.length - 1];
    navigate(`/${lastLogo.marca_id}`);
  };

  // Se não há logo atual (caso de redirecionamento), não renderizar nada ainda
  if (!currentLogo) {
    return null;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <button 
            onClick={goToLastLogo}
            className="title-link"
          >
            Logodbr
          </button>
        </h1>
      </header>

      <main className="app-main">
        <LogoGame
          logo={currentLogo}
          logos={logos}
          onNext={handleNext}
          onPrevious={handlePrevious}
          isFirst={currentIndex === 0}
          isLast={currentIndex === logos.length - 1}
        />
      </main>
    </div>
  );
};

function App() {
  // Detectar se está em produção (GitHub Pages) ou desenvolvimento
  const isProduction = process.env.NODE_ENV === 'production';
  const basename = isProduction ? '/logodbr' : '/';

  return (
    <Router basename={basename}>
      <Routes>
        <Route path="/" element={<LogoPage />} />
        <Route path="/:id" element={<LogoPage />} />
      </Routes>
    </Router>
  );
}

export default App;
