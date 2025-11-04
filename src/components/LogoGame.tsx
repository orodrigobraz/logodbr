import React, { useState, useEffect } from 'react';
import { Logo, GameState } from '../types/Logo';
import './LogoGame.css';

interface LogoGameProps {
  logo: Logo;
  logos: Logo[];
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
}

const LogoGame: React.FC<LogoGameProps> = ({ 
  logo, 
  logos,
  onNext, 
  onPrevious, 
  isFirst, 
  isLast 
}) => {
  const [gameState, setGameState] = useState<GameState>({
    attempts: 0,
    guess: '',
    isCorrect: false,
    showLogo: false,
    guesses: []
  });

  const [feedback, setFeedback] = useState<string>('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Calcular o blur baseado nas tentativas
  const calculateBlur = (): number => {
    if (gameState.isCorrect || gameState.showLogo) {
      return 0;
    }
    // Blur começa em 50px e diminui ~8.33px a cada tentativa
    // Máximo de 50px de blur (100% oculto) e mínimo de 0px (0% oculto)
    const blurPixels = Math.max(0, 50 - (gameState.attempts * (50 / 6)));
    return blurPixels;
  };

  // Calcular porcentagem de blur para exibição
  const calculateBlurPercentage = (): number => {
    if (gameState.isCorrect || gameState.showLogo) {
      return 0;
    }
    // Percentual começa em 100% e diminui ~16.67% a cada tentativa
    const blurPercentage = Math.max(0, 100 - (gameState.attempts * (100 / 6)));
    return blurPercentage;
  };

  const generateSuggestions = (input: string) => {
    if (input.length < 1) {
      setSuggestions([]);
      return;
    }

    const inputLower = input.toLowerCase();

    // Criar lista de sugestões
    const filteredLogos = logos
      .filter((l: Logo) => 
        l.nome.toLowerCase().includes(inputLower)
      )
      .map((l: Logo) => l.nome);

    // Ordenar alfabeticamente e limitar a 10
    const sortedSuggestions = filteredLogos
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .slice(0, 10);

    setSuggestions(sortedSuggestions);
  };

  const handleGuess = () => {
    if (isProcessing) return; // Evitar duplo clique
    
    setIsProcessing(true);

    const rawGuess = gameState.guess.trim();
    const displayGuess = rawGuess.length === 0 ? 'Passou' : gameState.guess;
    const normalizedGuess = rawGuess.toLowerCase();
    const normalizedName = logo.nome.toLowerCase();

    const isCorrectGuess = normalizedGuess === normalizedName;
    
    // Limpar o input após qualquer chute
    setGameState(prev => ({ ...prev, guess: '' }));
    setSuggestions([]);
    
    if (isCorrectGuess) {
      setGameState(prev => ({
        ...prev,
        isCorrect: true,
        showLogo: true,
        attempts: prev.attempts + 1,
        guesses: [...prev.guesses, '✅ ' + displayGuess]
      }));
      setFeedback('🎉 Parabéns! Você acertou!');
    } else {
      const newAttempts = gameState.attempts + 1;
      setGameState(prev => ({
        ...prev,
        attempts: newAttempts,
        guesses: [...prev.guesses, '❌ ' + displayGuess]
      }));
      
      if (newAttempts >= 6) {
        setFeedback(`❌ Que pena! A marca era: ${logo.nome}`);
        setGameState(prev => ({ ...prev, showLogo: true }));
      } else {
        setFeedback('❌ Tente novamente!');
      }
    }
    
    // Liberar o processamento após um pequeno delay
    setTimeout(() => setIsProcessing(false), 300);
  };

  const resetGame = () => {
    setGameState({
      attempts: 0,
      guess: '',
      isCorrect: false,
      showLogo: false,
      guesses: []
    });
    setFeedback('');
    setSuggestions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      // Se há sugestões disponíveis, inserir a primeira
      if (suggestions.length > 0) {
        setGameState(prev => ({ ...prev, guess: suggestions[0] }));
        setSuggestions([]);
      } else {
        // Se não há sugestões, fazer o chute
        handleGuess();
      }
    }
  };

  useEffect(() => {
    resetGame();
  }, [logo.marca_id]);

  return (
    <div className="logo-game">
      {/* LADO ESQUERDO — IMAGEM */}
      <div className="main-frame">
        <div className="current-logo">
          <div 
            className="logo-container"
            style={{
              filter: `blur(${calculateBlur()}px)`,
              transition: 'filter 0.3s ease'
            }}
          >
            <img
              src={process.env.PUBLIC_URL + logo.logomarca_imagem}
              alt="Logomarca"
              className="logo-image"
            />
          </div>
          {!gameState.showLogo && (
            <div className="blur-indicator">
              <p>Tentativa {Math.min(gameState.attempts + 1, 6)} de 6</p>
            </div>
          )}
        </div>
      </div>

      {/* LADO DIREITO — INFO E CONTROLES */}
      <div className="side-panel">
        {/* CABEÇALHO DA MARCA - NO TOPO */}
        <div className="logo-header">
          <h2>Marca #{logo.marca_id}</h2>
        </div>

        {/* SEÇÃO CENTRAL - INPUT E BOTÃO CHUTAR */}
        <div className="center-section">
          {!gameState.showLogo && (
            <div className="guess-section">
              <div className="input-container">
                <input
                  type="text"
                  value={gameState.guess}
                  onChange={(e) => {
                    const value = e.target.value;
                    setGameState((prev) => ({ ...prev, guess: value }));
                    generateSuggestions(value);
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Digite o nome da marca..."
                  className="guess-input"
                />
                {suggestions.length > 0 && (
                  <div className="suggestions">
                    {suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="suggestion-item"
                        onClick={() => {
                          setGameState((prev) => ({
                            ...prev,
                            guess: suggestion,
                          }));
                          setSuggestions([]);
                        }}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={handleGuess} className="guess-button">
                Chutar
              </button>
            </div>
          )}

          <div className="feedback-container">
            {feedback && (
              <div
                className={`feedback ${gameState.isCorrect ? "correct" : "incorrect"}`}
              >
                {feedback}
              </div>
            )}
          </div>

          {gameState.showLogo && (
            <div className="logo-details">
              <h3>{logo.nome}</h3>
              <p>
                <strong>País de Origem:</strong> {logo.pais_origem}
              </p>
              <p>
                <strong>Ano de Fundação:</strong> {logo.ano_fundacao}
              </p>
              <p>
                <strong>Fundador(es):</strong> {logo.fundador}
              </p>
              <p>
                <strong>Sede:</strong> {logo.sede}
              </p>
              <p>
                <strong>Site Oficial:</strong>{' '}
                <a 
                  href={logo.site_oficial} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="site-link"
                >
                  {logo.site_oficial}
                </a>
              </p>
              <p>
                <strong>Tentativas:</strong> {gameState.attempts}
              </p>
            </div>
          )}
        </div>

        {/* NAVEGAÇÃO - NO FINAL */}
        <div className="navigation">
          <button
            onClick={onPrevious}
            disabled={isFirst}
            className="nav-button prev"
          >
            ←
          </button>
          <button
            onClick={onNext}
            disabled={isLast}
            className="nav-button next"
          >
            →
          </button>
        </div>
        {
          gameState.guesses.length === 0 ? '' :
          <div className="guessesContainer">
            <h3>Tentativas Anteriores:</h3>
            {gameState.guesses.map((x, index) => 
              <div key={index} className="previousGuesses">
                <p>
                  {x.slice(0, 1)}
                </p>
                <p>
                  {x.slice(2, x.length)}
                </p>
                <p></p>
              </div>
            )}
          </div>
        }
      </div>
    </div>
  );
};

export default LogoGame;

