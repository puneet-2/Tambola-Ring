
import { Ticket, TicketNumber, WinningPatternType } from '../types';

function shuffle<T,>(array: T[]): T[] {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

export function generateTicket(): Ticket {
  const ticket: Ticket = Array.from({ length: 3 }, () => 
    Array.from({ length: 9 }, () => ({ value: null, marked: false, isBogey: false }))
  );

  const numbersByCol: number[][] = [];
  for (let i = 0; i < 9; i++) {
    const start = i * 10 + 1;
    const end = (i === 8) ? 90 : (i + 1) * 10;
    const colNumbers: number[] = [];
    for (let j = start; j <= end; j++) {
      colNumbers.push(j);
    }
    numbersByCol.push(shuffle(colNumbers));
  }

  // Ensure each row has 5 numbers
  for (let row = 0; row < 3; row++) {
    let count = 0;
    while (count < 5) {
      const col = Math.floor(Math.random() * 9);
      if (ticket[row][col].value === null && numbersByCol[col].length > 0) {
        ticket[row][col].value = numbersByCol[col].pop() as number;
        count++;
      }
    }
  }

  // Ensure each column has at least one number
  for (let col = 0; col < 9; col++) {
    const colValues = ticket.map(row => row[col].value);
    if (colValues.every(v => v === null)) {
      // Find a row to move a number from
      let moved = false;
      for (let row = 0; row < 3 && !moved; row++) {
        const rowNumbers = ticket[row].filter(cell => cell.value !== null);
        if (rowNumbers.length > 1) { // Can't move from a row with only one number
           for(let sourceCol=0; sourceCol < 9 && !moved; sourceCol++){
               if(ticket[row][sourceCol].value !== null && ticket.map(r => r[sourceCol].value).filter(v => v !== null).length > 1){
                   if (numbersByCol[col].length > 0) {
                        ticket[row][col].value = numbersByCol[col].pop() as number;
                        ticket[row][sourceCol].value = null;
                        moved = true;
                   }
               }
           }
        }
      }
    }
  }

  // Sort numbers within each column
   for (let col = 0; col < 9; col++) {
        const colNumbers = ticket.map(row => row[col].value).filter(v => v !== null) as number[];
        colNumbers.sort((a, b) => a - b);
        let currentNumIndex = 0;
        for (let row = 0; row < 3; row++) {
            if (ticket[row][col].value !== null) {
                ticket[row][col].value = colNumbers[currentNumIndex++];
            }
        }
    }

  return ticket;
}


export function checkWin(ticket: Ticket, calledNumbers: Set<number>, pattern: WinningPatternType): boolean {
  const getNumbers = (cells: TicketNumber[]): number[] => 
    cells.filter(cell => cell.value !== null && cell.marked).map(cell => cell.value as number);

  const allMarkedNumbersAreCalled = (numbers: number[]): boolean => 
    numbers.every(num => calledNumbers.has(num));
    
  switch (pattern) {
    case WinningPatternType.EarlyFive: {
      const markedNumbers = getNumbers(ticket.flat());
      return markedNumbers.length >= 5 && allMarkedNumbersAreCalled(markedNumbers);
    }
    case WinningPatternType.TopLine: {
      const lineNumbers = getNumbers(ticket[0]);
      return lineNumbers.length === 5 && allMarkedNumbersAreCalled(lineNumbers);
    }
    case WinningPatternType.MiddleLine: {
      const lineNumbers = getNumbers(ticket[1]);
      return lineNumbers.length === 5 && allMarkedNumbersAreCalled(lineNumbers);
    }
    case WinningPatternType.BottomLine: {
      const lineNumbers = getNumbers(ticket[2]);
      return lineNumbers.length === 5 && allMarkedNumbersAreCalled(lineNumbers);
    }
    case WinningPatternType.FourCorners: {
      const corners: TicketNumber[] = [];
      corners.push(ticket[0].find(c => c.value !== null)!); // first of top
      corners.push([...ticket[0]].reverse().find(c => c.value !== null)!); // last of top
      corners.push(ticket[2].find(c => c.value !== null)!); // first of bottom
      corners.push([...ticket[2]].reverse().find(c => c.value !== null)!); // last of bottom
      const cornerNumbers = getNumbers(corners);
      return cornerNumbers.length === 4 && allMarkedNumbersAreCalled(cornerNumbers);
    }
    case WinningPatternType.FullHouse: {
      const allTicketNumbers = getNumbers(ticket.flat());
      return allTicketNumbers.length === 15 && allMarkedNumbersAreCalled(allTicketNumbers);
    }
    default:
      return false;
  }
}