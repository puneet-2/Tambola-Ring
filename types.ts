export type TicketNumber = {
  value: number | null;
  marked: boolean;
  isBogey: boolean;
};

export type Ticket = TicketNumber[][];

export interface Player {
  name: string;
  avatar: string;
  coins: number;
}

export enum Screen {
  Lobby = 'Lobby',
  Game = 'Game',
  FriendLobby = 'FriendLobby',
  Ad = 'Ad'
}

export enum WinningPatternType {
  EarlyFive = 'earlyFive',
  TopLine = 'topLine',
  MiddleLine = 'middleLine',
  BottomLine = 'bottomLine',
  FourCorners = 'fourCorners',
  FullHouse = 'fullHouse',
}

export interface Claim {
  claimed: boolean;
  winner: string | null;
}

export interface GameState {
  tickets: Ticket[];
  calledNumbers: Set<number>;
  lastCalledNumber: number | null;
  isGameRunning: boolean;
  winningPatterns: Record<WinningPatternType, Claim>;
  prizePool: number;
  player: Player;
}

export interface GameHistoryEntry {
    date: string;
    winnings: number;
    netResult: number;
}