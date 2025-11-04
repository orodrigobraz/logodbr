export interface Logo {
  marca_id: number;
  nome: string;
  pais_origem: string;
  ano_fundacao: number;
  fundador: string;
  sede: string;
  site_oficial: string;
  logomarca_imagem: string;
}

export interface LogosData {
  logomarcas: Logo[];
}

export interface GameState {
  attempts: number;
  guess: string;
  isCorrect: boolean;
  showLogo: boolean;
  guesses: string[];
}

