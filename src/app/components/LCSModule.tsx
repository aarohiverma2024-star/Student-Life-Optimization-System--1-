import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Play, Pause, RotateCcw, SkipForward, ArrowDown, ArrowRight, ArrowDownRight } from 'lucide-react';

interface Cell {
  value: number;
  direction: 'diagonal' | 'top' | 'left' | null;
  isComputing?: boolean;
  isMatch?: boolean;
  isInPath?: boolean;
}

export function LCSModule() {
  const [string1, setString1] = useState('ALGORITHM');
  const [string2, setString2] = useState('ALTRUISTIC');
  const [dpGrid, setDpGrid] = useState<Cell[][]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [result, setResult] = useState<{ lcs: string; similarity: number } | null>(null);
  const [steps, setSteps] = useState<{ i: number; j: number }[]>([]);

  // Initialize DP grid
  const initializeDP = () => {
    const m = string1.length;
    const n = string2.length;
    const grid: Cell[][] = Array(m + 1)
      .fill(null)
      .map(() =>
        Array(n + 1)
          .fill(null)
          .map(() => ({ value: 0, direction: null }))
      );

    setDpGrid(grid);
    setCurrentStep(0);
    setResult(null);
    generateSteps();
  };

  // Generate all computation steps
  const generateSteps = () => {
    const m = string1.length;
    const n = string2.length;
    const allSteps: { i: number; j: number }[] = [];

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        allSteps.push({ i, j });
      }
    }
    setSteps(allSteps);
  };

  // Execute one step of the algorithm
  const executeStep = (stepIndex: number) => {
    if (stepIndex >= steps.length) {
      finishComputation();
      return;
    }

    const { i, j } = steps[stepIndex];
    const newGrid = dpGrid.map(row => row.map(cell => ({ ...cell, isComputing: false })));

    // Mark current cell as computing
    newGrid[i][j].isComputing = true;

    // Calculate LCS value
    if (string1[i - 1] === string2[j - 1]) {
      newGrid[i][j].value = newGrid[i - 1][j - 1].value + 1;
      newGrid[i][j].direction = 'diagonal';
      newGrid[i][j].isMatch = true;
    } else {
      if (newGrid[i - 1][j].value >= newGrid[i][j - 1].value) {
        newGrid[i][j].value = newGrid[i - 1][j].value;
        newGrid[i][j].direction = 'top';
      } else {
        newGrid[i][j].value = newGrid[i][j - 1].value;
        newGrid[i][j].direction = 'left';
      }
      newGrid[i][j].isMatch = false;
    }

    setDpGrid(newGrid);
  };

  // Backtrack to find LCS
  const finishComputation = () => {
    let i = string1.length;
    let j = string2.length;
    let lcs = '';

    const newGrid = dpGrid.map(row => row.map(cell => ({ ...cell, isComputing: false, isInPath: false })));

    while (i > 0 && j > 0) {
      newGrid[i][j].isInPath = true;

      if (string1[i - 1] === string2[j - 1]) {
        lcs = string1[i - 1] + lcs;
        i--;
        j--;
      } else if (newGrid[i - 1][j].value >= newGrid[i][j - 1].value) {
        i--;
      } else {
        j--;
      }
    }

    const maxLength = Math.max(string1.length, string2.length);
    const similarity = maxLength > 0 ? (lcs.length / maxLength) * 100 : 0;

    setDpGrid(newGrid);
    setResult({
      lcs,
      similarity: Math.round(similarity),
    });
    setIsAnimating(false);
  };

  // Auto-animate
  useEffect(() => {
    if (!isAnimating || currentStep >= steps.length) {
      if (isAnimating && currentStep >= steps.length) {
        setIsAnimating(false);
      }
      return;
    }

    const timer = setTimeout(() => {
      executeStep(currentStep);
      setCurrentStep(currentStep + 1);
    }, 200);

    return () => clearTimeout(timer);
  }, [isAnimating, currentStep]);

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      executeStep(currentStep);
      setCurrentStep(currentStep + 1);
    }
  };

  const toggleAnimation = () => {
    if (currentStep >= steps.length) {
      initializeDP();
    }
    setIsAnimating(!isAnimating);
  };

  const getDirectionIcon = (direction: 'diagonal' | 'top' | 'left' | null) => {
    if (direction === 'diagonal') return <ArrowDownRight className="h-3 w-3" />;
    if (direction === 'top') return <ArrowDown className="h-3 w-3" />;
    if (direction === 'left') return <ArrowRight className="h-3 w-3" />;
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Label>String 1</Label>
          <Input
            value={string1}
            onChange={(e) => setString1(e.target.value.toUpperCase())}
            placeholder="Enter first string"
            className="max-w-md font-mono"
          />
        </div>

        <div>
          <Label>String 2</Label>
          <Input
            value={string2}
            onChange={(e) => setString2(e.target.value.toUpperCase())}
            placeholder="Enter second string"
            className="max-w-md font-mono"
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={initializeDP} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button onClick={handleNextStep} disabled={isAnimating || currentStep >= steps.length}>
            <SkipForward className="mr-2 h-4 w-4" />
            Next Step
          </Button>
          <Button onClick={toggleAnimation}>
            {isAnimating ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
            {isAnimating ? 'Pause' : currentStep >= steps.length ? 'Restart' : 'Auto Run'}
          </Button>
        </div>
      </div>

      {/* DP Grid */}
      {dpGrid.length > 0 && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="border-collapse">
              <thead>
                <tr>
                  <th className="border border-pink-200 p-2 bg-gradient-to-br from-pink-100 to-rose-100 min-w-[60px] text-pink-900"></th>
                  <th className="border border-pink-200 p-2 bg-gradient-to-br from-pink-100 to-rose-100 min-w-[60px] text-pink-900">∅</th>
                  {string2.split('').map((char, i) => (
                    <th key={i} className="border border-pink-200 p-2 bg-gradient-to-br from-pink-100 to-rose-100 min-w-[60px] font-mono text-pink-900">
                      {char}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dpGrid.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-pink-200 p-2 bg-gradient-to-r from-pink-50 to-rose-50 font-medium font-mono text-pink-900">
                      {i === 0 ? '∅' : string1[i - 1]}
                    </td>
                    {row.map((cell, j) => (
                      <TooltipProvider key={j}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <td
                              className={`border border-pink-200 p-2 text-center transition-all duration-200 relative ${
                                cell.isComputing
                                  ? 'bg-gradient-to-br from-pink-400 to-rose-500 text-white scale-110 shadow-lg'
                                  : cell.isInPath
                                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md'
                                  : cell.isMatch && i > 0 && j > 0
                                  ? 'bg-green-100'
                                  : 'bg-white'
                              }`}
                            >
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-medium">{cell.value}</span>
                                {cell.direction && (
                                  <span className={cell.isInPath || cell.isComputing ? 'text-white' : 'text-neutral-400'}>
                                    {getDirectionIcon(cell.direction)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              LCS length for "{string1.substring(0, i)}" and "{string2.substring(0, j)}"
                            </p>
                            {i > 0 && j > 0 && (
                              <p className="text-xs mt-1">
                                {string1[i - 1] === string2[j - 1]
                                  ? `Match: ${string1[i - 1]} = ${string2[j - 1]}`
                                  : `No match: ${string1[i - 1]} ≠ ${string2[j - 1]}`}
                              </p>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Current Step Explanation */}
          {currentStep > 0 && currentStep <= steps.length && (
            <div className="p-4 bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-300 rounded-lg shadow-md">
              <p className="font-medium text-pink-900">Current Step ({currentStep}/{steps.length}):</p>
              <p className="text-sm mt-1 text-pink-800">
                Comparing: <span className="font-mono">{string1[steps[currentStep - 1].i - 1]}</span> vs{' '}
                <span className="font-mono">{string2[steps[currentStep - 1].j - 1]}</span>
              </p>
              {string1[steps[currentStep - 1].i - 1] === string2[steps[currentStep - 1].j - 1] ? (
                <p className="text-sm mt-1 text-pink-700">
                  ✓ Characters match! LCS[{steps[currentStep - 1].i}][{steps[currentStep - 1].j}] = LCS[
                  {steps[currentStep - 1].i - 1}][{steps[currentStep - 1].j - 1}] + 1
                </p>
              ) : (
                <p className="text-sm mt-1 text-pink-700">
                  ✗ No match. Take max from top or left cell
                </p>
              )}
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-300 rounded-lg shadow-md">
              <p className="font-medium text-lg text-green-900">Results:</p>
              <p className="mt-2 text-green-800">
                Longest Common Subsequence: <strong className="text-xl font-mono">{result.lcs}</strong>
              </p>
              <p className="mt-1 text-green-800">
                Length: <strong>{result.lcs.length}</strong> characters
              </p>
              <p className="mt-1 text-green-800">
                Similarity: <strong>{result.similarity}%</strong>
              </p>
              <p className="text-sm mt-2 text-green-700">
                Time Complexity: O(m × n) where m = {string1.length}, n = {string2.length}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-4 text-sm bg-white/50 backdrop-blur-sm p-3 rounded-lg border border-pink-200">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-pink-400 to-rose-500 border border-pink-300 rounded"></div>
          <span className="text-pink-900">Computing</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-green-100 border border-green-300 rounded"></div>
          <span className="text-pink-900">Character Match</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-green-400 to-emerald-500 border border-green-300 rounded"></div>
          <span className="text-pink-900">LCS Path</span>
        </div>
      </div>
    </div>
  );
}
