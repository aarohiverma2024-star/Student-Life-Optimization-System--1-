import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

interface Subject {
  name: string;
  marks: number;
  hours: number;
}

interface Cell {
  value: number;
  isComputing?: boolean;
  isSelected?: boolean;
  wasConsidered?: boolean;
}

export function KnapsackModule() {
  const [subjects, setSubjects] = useState<Subject[]>([
    { name: 'Math', marks: 90, hours: 5 },
    { name: 'Physics', marks: 80, hours: 4 },
    { name: 'Chemistry', marks: 70, hours: 3 },
    { name: 'Biology', marks: 60, hours: 2 },
  ]);
  const [totalHours, setTotalHours] = useState(8);
  const [dpTable, setDpTable] = useState<Cell[][]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [result, setResult] = useState<{ maxMarks: number; selected: string[] } | null>(null);
  const [steps, setSteps] = useState<{ i: number; w: number; include: number; exclude: number }[]>([]);

  // Initialize DP table
  const initializeDP = () => {
    const n = subjects.length;
    const W = totalHours;
    const table: Cell[][] = Array(n + 1)
      .fill(null)
      .map(() => Array(W + 1).fill(null).map(() => ({ value: 0 })));

    setDpTable(table);
    setCurrentStep(0);
    setResult(null);
    generateSteps();
  };

  // Generate all computation steps
  const generateSteps = () => {
    const n = subjects.length;
    const W = totalHours;
    const allSteps: { i: number; w: number; include: number; exclude: number }[] = [];

    for (let i = 1; i <= n; i++) {
      for (let w = 1; w <= W; w++) {
        const currentSubject = subjects[i - 1];
        const exclude = 0; // Will be calculated from table
        const include = currentSubject.hours <= w ? currentSubject.marks : 0;
        allSteps.push({ i, w, include, exclude });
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

    const { i, w } = steps[stepIndex];
    const currentSubject = subjects[i - 1];

    const newTable = dpTable.map(row => row.map(cell => ({ ...cell, isComputing: false, wasConsidered: false })));

    // Mark current cell as computing
    newTable[i][w].isComputing = true;

    // Calculate value
    const exclude = newTable[i - 1][w].value;
    const include = currentSubject.hours <= w
      ? newTable[i - 1][w - currentSubject.hours].value + currentSubject.marks
      : 0;

    // Mark considered cells
    newTable[i - 1][w].wasConsidered = true;
    if (currentSubject.hours <= w) {
      newTable[i - 1][w - currentSubject.hours].wasConsidered = true;
    }

    newTable[i][w].value = Math.max(include, exclude);

    // Update steps with actual values
    steps[stepIndex].exclude = exclude;
    steps[stepIndex].include = include;

    setDpTable(newTable);
  };

  // Backtrack to find selected subjects
  const finishComputation = () => {
    const n = subjects.length;
    let w = totalHours;
    const selected: string[] = [];

    const newTable = dpTable.map(row => row.map(cell => ({ ...cell, isComputing: false, wasConsidered: false, isSelected: false })));

    for (let i = n; i > 0 && w > 0; i--) {
      if (newTable[i][w].value !== newTable[i - 1][w].value) {
        selected.push(subjects[i - 1].name);
        newTable[i][w].isSelected = true;
        w -= subjects[i - 1].hours;
      }
    }

    setDpTable(newTable);
    setResult({
      maxMarks: dpTable[n][totalHours].value,
      selected: selected.reverse(),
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
    }, 300);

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

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Label>Total Available Study Hours</Label>
          <Input
            type="number"
            value={totalHours}
            onChange={(e) => setTotalHours(Number(e.target.value))}
            className="max-w-xs"
          />
        </div>

        <div className="space-y-2">
          <Label>Subjects</Label>
          {subjects.map((subject, index) => (
            <div key={index} className="flex gap-2 items-center">
              <Input
                placeholder="Subject"
                value={subject.name}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].name = e.target.value;
                  setSubjects(newSubjects);
                }}
                className="max-w-[150px]"
              />
              <Input
                type="number"
                placeholder="Marks"
                value={subject.marks}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].marks = Number(e.target.value);
                  setSubjects(newSubjects);
                }}
                className="max-w-[100px]"
              />
              <Input
                type="number"
                placeholder="Hours"
                value={subject.hours}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].hours = Number(e.target.value);
                  setSubjects(newSubjects);
                }}
                className="max-w-[100px]"
              />
            </div>
          ))}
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

      {/* DP Table */}
      {dpTable.length > 0 && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="border-collapse">
              <thead>
                <tr>
                  <th className="border border-blue-200 p-2 bg-gradient-to-br from-blue-100 to-indigo-100 min-w-[80px] text-blue-900">Item/Hours</th>
                  {Array.from({ length: totalHours + 1 }, (_, i) => (
                    <th key={i} className="border border-blue-200 p-2 bg-gradient-to-br from-blue-100 to-indigo-100 min-w-[60px] text-blue-900">
                      {i}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dpTable.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-blue-200 p-2 bg-gradient-to-r from-blue-50 to-indigo-50 font-medium text-blue-900">
                      {i === 0 ? '∅' : subjects[i - 1].name}
                    </td>
                    {row.map((cell, w) => (
                      <TooltipProvider key={w}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <td
                              className={`border border-blue-200 p-2 text-center transition-all duration-200 ${
                                cell.isComputing
                                  ? 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white scale-110 shadow-lg'
                                  : cell.isSelected
                                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md'
                                  : cell.wasConsidered
                                  ? 'bg-blue-100'
                                  : 'bg-white'
                              }`}
                            >
                              {cell.value}
                            </td>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Max marks with {w} hours using first {i} subjects</p>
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
            <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-300 rounded-lg shadow-md">
              <p className="font-medium text-blue-900">Current Step ({currentStep}/{steps.length}):</p>
              <p className="text-sm mt-1 text-blue-800">
                Computing cell [{steps[currentStep - 1].i}][{steps[currentStep - 1].w}] - Subject:{' '}
                {subjects[steps[currentStep - 1].i - 1].name}
              </p>
              <p className="text-sm mt-1 text-blue-700">
                • Include: {steps[currentStep - 1].include} marks
              </p>
              <p className="text-sm text-blue-700">
                • Exclude: {steps[currentStep - 1].exclude} marks
              </p>
              <p className="text-sm text-blue-700">
                • Decision: Take <strong>max({steps[currentStep - 1].include}, {steps[currentStep - 1].exclude})</strong> ={' '}
                {Math.max(steps[currentStep - 1].include, steps[currentStep - 1].exclude)}
              </p>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-300 rounded-lg shadow-md">
              <p className="font-medium text-lg text-green-900">Results:</p>
              <p className="mt-2 text-green-800">Maximum Marks: <strong className="text-xl">{result.maxMarks}</strong></p>
              <p className="mt-1 text-green-800">Selected Subjects: <strong>{result.selected.join(', ')}</strong></p>
              <p className="text-sm mt-2 text-green-700">
                Time Complexity: O(n × W) where n = {subjects.length}, W = {totalHours}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
